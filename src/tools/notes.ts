import { z } from 'zod';
import path from 'path';
import {
  listMarkdownFiles,
  readFile,
  writeFile,
  deleteFile,
  fileExists,
  ensureDirectory,
} from '../utils/file-system.js';
import { parseMarkdown, updateFrontmatter } from '../utils/markdown-parser.js';
import { validateVaultPath } from '../utils/vault-discovery.js';
import matter from 'gray-matter';

// Schemas
export const ListNotesSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  folder: z.string().optional().describe('Optional folder to filter notes'),
  limit: z.number().optional().describe('Maximum number of notes to return'),
});

export const ReadNoteSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path to the note within the vault'),
});

export const CreateNoteSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path for the new note (e.g., "folder/note.md")'),
  content: z.string().describe('Content of the note'),
  frontmatter: z.record(z.string(), z.any()).optional().describe('Optional frontmatter metadata'),
});

export const UpdateNoteSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path to the note within the vault'),
  content: z.string().describe('New content for the note'),
  append: z.boolean().optional().describe('If true, append content instead of replacing'),
});

export const DeleteNoteSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  notePath: z.string().describe('Relative path to the note within the vault'),
});

// Tool implementations
export async function listNotes(
  vaultPath: string,
  folder?: string,
  limit?: number
) {
  const notes = await listMarkdownFiles(vaultPath, folder);

  const limitedNotes = limit ? notes.slice(0, limit) : notes;

  return {
    notes: limitedNotes.map(n => ({
      path: n.path,
      name: n.name,
      basename: n.basename,
      created: n.created.toISOString(),
      modified: n.modified.toISOString(),
      size: n.size,
    })),
    total: limitedNotes.length,
    hasMore: limit ? notes.length > limit : false,
  };
}

export async function readNote(vaultPath: string, notePath: string) {
  validateVaultPath(vaultPath, notePath);

  const fullPath = path.join(vaultPath, notePath);

  if (!(await fileExists(fullPath))) {
    throw new Error(`Note not found: ${notePath}`);
  }

  const rawContent = await readFile(fullPath);
  const { frontmatter, content } = parseMarkdown(rawContent);

  return {
    path: notePath,
    frontmatter,
    content,
    rawContent,
  };
}

export async function createNote(
  vaultPath: string,
  notePath: string,
  content: string,
  frontmatter?: Record<string, any>
) {
  validateVaultPath(vaultPath, notePath);

  // Ensure .md extension
  if (!notePath.endsWith('.md')) {
    notePath = `${notePath}.md`;
  }

  const fullPath = path.join(vaultPath, notePath);

  // Check if file already exists
  if (await fileExists(fullPath)) {
    throw new Error(`Note already exists: ${notePath}`);
  }

  // Ensure parent directory exists
  const parentDir = path.dirname(fullPath);
  await ensureDirectory(parentDir);

  // Build content with frontmatter if provided
  let finalContent = content;
  if (frontmatter && Object.keys(frontmatter).length > 0) {
    finalContent = matter.stringify(content, frontmatter);
  }

  await writeFile(fullPath, finalContent);

  return {
    success: true,
    path: notePath,
    message: 'Note created successfully',
  };
}

export async function updateNote(
  vaultPath: string,
  notePath: string,
  content: string,
  append: boolean = false
) {
  validateVaultPath(vaultPath, notePath);

  const fullPath = path.join(vaultPath, notePath);

  if (!(await fileExists(fullPath))) {
    throw new Error(`Note not found: ${notePath}`);
  }

  if (append) {
    const existingContent = await readFile(fullPath);
    content = `${existingContent}\n\n${content}`;
  }

  await writeFile(fullPath, content);

  return {
    success: true,
    path: notePath,
    message: append ? 'Content appended successfully' : 'Note updated successfully',
  };
}

export async function deleteNote(vaultPath: string, notePath: string) {
  validateVaultPath(vaultPath, notePath);

  const fullPath = path.join(vaultPath, notePath);

  if (!(await fileExists(fullPath))) {
    throw new Error(`Note not found: ${notePath}`);
  }

  await deleteFile(fullPath);

  return {
    success: true,
    path: notePath,
    message: 'Note deleted successfully',
  };
}
