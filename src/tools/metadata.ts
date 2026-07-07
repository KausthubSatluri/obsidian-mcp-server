import { z } from 'zod';
import path from 'path';
import matter from 'gray-matter';
import { readFile, writeFile, listMarkdownFiles } from '../utils/file-system.js';
import {
  parseMarkdown,
  updateFrontmatter,
  extractWikiLinks,
  addTagToFrontmatter,
  removeTagFromFrontmatter,
} from '../utils/markdown-parser.js';
import { validateVaultPath } from '../utils/vault-discovery.js';

// Schemas
export const GetFrontmatterSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path to the note within the vault'),
});

export const UpdateFrontmatterSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path to the note within the vault'),
  frontmatter: z.record(z.string(), z.any()).describe('Frontmatter fields to update'),
  merge: z.boolean().optional().describe('If true, merge with existing frontmatter (default: true)'),
});

export const GetBacklinksSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path to the note within the vault'),
});

export const GetOutlinksSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path to the note within the vault'),
});

export const AddTagSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path to the note within the vault'),
  tag: z.string().describe('Tag to add (without # prefix)'),
});

export const RemoveTagSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path to the note within the vault'),
  tag: z.string().describe('Tag to remove (without # prefix)'),
});

// Tool implementations
export async function getFrontmatter(vaultPath: string, notePath: string) {
  validateVaultPath(vaultPath, notePath);

  const fullPath = path.join(vaultPath, notePath);
  const content = await readFile(fullPath);
  const { frontmatter } = parseMarkdown(content);

  return {
    path: notePath,
    frontmatter: frontmatter || {},
    hasFrontmatter: frontmatter !== null,
  };
}

export async function updateNoteFrontmatter(
  vaultPath: string,
  notePath: string,
  frontmatterUpdates: Record<string, any>,
  merge: boolean = true
) {
  validateVaultPath(vaultPath, notePath);

  const fullPath = path.join(vaultPath, notePath);
  const content = await readFile(fullPath);

  let updatedContent: string;

  if (merge) {
    updatedContent = updateFrontmatter(content, frontmatterUpdates);
  } else {
    // Replace entirely
    const { content: bodyContent } = parseMarkdown(content);
    updatedContent = matter.stringify(bodyContent, frontmatterUpdates);
  }

  await writeFile(fullPath, updatedContent);

  return {
    success: true,
    path: notePath,
    message: 'Frontmatter updated successfully',
  };
}

export async function getBacklinks(vaultPath: string, notePath: string) {
  validateVaultPath(vaultPath, notePath);

  const targetNoteName = path.basename(notePath, '.md');
  const notes = await listMarkdownFiles(vaultPath);
  const backlinks: Array<{ sourcePath: string; linkCount: number }> = [];

  for (const note of notes) {
    if (note.path === notePath) continue; // Skip the note itself

    const fullPath = path.join(vaultPath, note.path);
    const content = await readFile(fullPath);
    const links = extractWikiLinks(content);

    const matchingLinks = links.filter(link => {
      const linkTarget = link.target.replace(/\.md$/, '');
      return linkTarget === targetNoteName || linkTarget.endsWith(`/${targetNoteName}`);
    });

    if (matchingLinks.length > 0) {
      backlinks.push({
        sourcePath: note.path,
        linkCount: matchingLinks.length,
      });
    }
  }

  return {
    targetNote: notePath,
    backlinks,
    count: backlinks.length,
  };
}

export async function getOutlinks(vaultPath: string, notePath: string) {
  validateVaultPath(vaultPath, notePath);

  const fullPath = path.join(vaultPath, notePath);
  const content = await readFile(fullPath);
  const links = extractWikiLinks(content);

  return {
    sourcePath: notePath,
    outlinks: links.map(link => ({
      target: link.target,
      display: link.display,
      isEmbed: link.isEmbed,
    })),
    count: links.length,
  };
}

export async function addTag(
  vaultPath: string,
  notePath: string,
  tag: string
) {
  validateVaultPath(vaultPath, notePath);

  const fullPath = path.join(vaultPath, notePath);
  const content = await readFile(fullPath);

  const normalizedTag = tag.replace(/^#/, '');
  const updatedContent = addTagToFrontmatter(content, normalizedTag);

  await writeFile(fullPath, updatedContent);

  return {
    success: true,
    path: notePath,
    tag: normalizedTag,
    message: 'Tag added successfully',
  };
}

export async function removeTag(
  vaultPath: string,
  notePath: string,
  tag: string
) {
  validateVaultPath(vaultPath, notePath);

  const fullPath = path.join(vaultPath, notePath);
  const content = await readFile(fullPath);

  const normalizedTag = tag.replace(/^#/, '');
  const updatedContent = removeTagFromFrontmatter(content, normalizedTag);

  await writeFile(fullPath, updatedContent);

  return {
    success: true,
    path: notePath,
    tag: normalizedTag,
    message: 'Tag removed successfully',
  };
}
