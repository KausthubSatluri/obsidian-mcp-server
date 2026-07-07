import { z } from 'zod';
import path from 'path';
import { searchInFiles, listMarkdownFiles, readFile } from '../utils/file-system.js';
import { extractAllTags, hasTag, parseMarkdown } from '../utils/markdown-parser.js';

// Schemas
export const SearchNotesSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  query: z.string().describe('Search query string'),
  folder: z.string().optional().describe('Optional folder to search within'),
  caseSensitive: z.boolean().optional().describe('Whether search should be case-sensitive'),
});

export const FindNotesByTagSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  tag: z.string().describe('Tag to search for (with or without # prefix)'),
});

export const SearchFrontmatterSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  property: z.string().describe('Frontmatter property key to search for'),
  value: z.any().optional().describe('Optional value to match (if not provided, checks existence)'),
});

export const ListAllTagsSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
});

// Tool implementations
export async function searchNotes(
  vaultPath: string,
  query: string,
  folder?: string,
  caseSensitive: boolean = false
) {
  const results = await searchInFiles(vaultPath, query, folder);

  return {
    query,
    results: results.map(r => ({
      path: r.path,
      matchCount: r.matches.length,
      matches: r.matches.slice(0, 10).map(m => ({
        line: m.line,
        content: m.content,
      })),
    })),
    totalMatches: results.reduce((sum, r) => sum + r.matches.length, 0),
    filesWithMatches: results.length,
  };
}

export async function findNotesByTag(vaultPath: string, tag: string) {
  const notes = await listMarkdownFiles(vaultPath);
  const matchingNotes: Array<{ path: string; tags: string[] }> = [];

  const normalizedTag = tag.replace(/^#/, '');

  for (const note of notes) {
    const fullPath = path.join(vaultPath, note.path);
    const content = await readFile(fullPath);

    if (hasTag(content, normalizedTag)) {
      const allTags = extractAllTags(content);
      matchingNotes.push({
        path: note.path,
        tags: allTags,
      });
    }
  }

  return {
    tag: normalizedTag,
    matchingNotes,
    count: matchingNotes.length,
  };
}

export async function searchFrontmatter(
  vaultPath: string,
  property: string,
  value?: any
) {
  const notes = await listMarkdownFiles(vaultPath);
  const matchingNotes: Array<{ path: string; frontmatter: Record<string, any> }> = [];

  for (const note of notes) {
    const fullPath = path.join(vaultPath, note.path);
    const content = await readFile(fullPath);
    const { frontmatter } = parseMarkdown(content);

    if (!frontmatter) continue;

    // Check if property exists
    if (property in frontmatter) {
      // If value is provided, check if it matches
      if (value !== undefined) {
        if (frontmatter[property] === value) {
          matchingNotes.push({
            path: note.path,
            frontmatter,
          });
        }
      } else {
        // Just checking existence
        matchingNotes.push({
          path: note.path,
          frontmatter,
        });
      }
    }
  }

  return {
    property,
    value,
    matchingNotes,
    count: matchingNotes.length,
  };
}

export async function listAllTags(vaultPath: string) {
  const notes = await listMarkdownFiles(vaultPath);
  const tagMap = new Map<string, number>();

  for (const note of notes) {
    const fullPath = path.join(vaultPath, note.path);
    const content = await readFile(fullPath);
    const tags = extractAllTags(content);

    for (const tag of tags) {
      tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
    }
  }

  const tags = Array.from(tagMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);

  return {
    tags,
    totalUniqueTags: tags.length,
  };
}
