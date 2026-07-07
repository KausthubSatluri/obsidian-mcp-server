import { promises as fs } from 'fs';
import path from 'path';
import fg from 'fast-glob';
import { NoteMetadata } from '../types/index.js';

/**
 * Checks if a file exists
 */
export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Ensures a directory exists, creating it if necessary
 */
export async function ensureDirectory(dirPath: string): Promise<void> {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') {
      throw error;
    }
  }
}

/**
 * Lists all markdown files in a vault
 */
export async function listMarkdownFiles(
  vaultPath: string,
  folder?: string
): Promise<NoteMetadata[]> {
  const searchPath = folder ? path.join(vaultPath, folder) : vaultPath;
  const pattern = '**/*.md';

  const files = await fg(pattern, {
    cwd: searchPath,
    ignore: ['**/.obsidian/**'],
    absolute: false,
  });

  const notes: NoteMetadata[] = [];

  for (const file of files) {
    const fullPath = path.join(searchPath, file);
    const stat = await fs.stat(fullPath);

    const relativePath = folder ? path.join(folder, file) : file;

    notes.push({
      path: relativePath,
      name: path.basename(file),
      basename: path.basename(file, '.md'),
      extension: '.md',
      created: stat.birthtime,
      modified: stat.mtime,
      size: stat.size,
    });
  }

  return notes.sort((a, b) => b.modified.getTime() - a.modified.getTime());
}

/**
 * Reads a file with error handling
 */
export async function readFile(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`File not found: ${filePath}`);
    }
    throw error;
  }
}

/**
 * Writes a file with error handling
 */
export async function writeFile(filePath: string, content: string): Promise<void> {
  try {
    await fs.writeFile(filePath, content, 'utf-8');
  } catch (error) {
    throw new Error(`Failed to write file: ${error}`);
  }
}

/**
 * Deletes a file
 */
export async function deleteFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`File not found: ${filePath}`);
    }
    throw error;
  }
}

/**
 * Searches files for a text pattern
 */
export async function searchInFiles(
  vaultPath: string,
  searchQuery: string,
  folder?: string
): Promise<Array<{ path: string; matches: Array<{ line: number; content: string }> }>> {
  const searchPath = folder ? path.join(vaultPath, folder) : vaultPath;
  const pattern = '**/*.md';

  const files = await fg(pattern, {
    cwd: searchPath,
    ignore: ['**/.obsidian/**'],
    absolute: false,
  });

  const results: Array<{ path: string; matches: Array<{ line: number; content: string }> }> = [];

  const searchLower = searchQuery.toLowerCase();

  for (const file of files) {
    const fullPath = path.join(searchPath, file);
    const content = await readFile(fullPath);
    const lines = content.split('\n');

    const matches: Array<{ line: number; content: string }> = [];

    lines.forEach((line, index) => {
      if (line.toLowerCase().includes(searchLower)) {
        matches.push({
          line: index + 1,
          content: line.trim(),
        });
      }
    });

    if (matches.length > 0) {
      const relativePath = folder ? path.join(folder, file) : file;
      results.push({
        path: relativePath,
        matches,
      });
    }
  }

  return results;
}

/**
 * Lists all folders in a vault
 */
export async function listFolders(vaultPath: string): Promise<string[]> {
  const folders: string[] = [];

  async function scanDirectory(dir: string, relativePath: string = ''): Promise<void> {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.name === '.obsidian') continue;

      if (entry.isDirectory()) {
        const folderPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;
        folders.push(folderPath);

        const fullPath = path.join(dir, entry.name);
        await scanDirectory(fullPath, folderPath);
      }
    }
  }

  await scanDirectory(vaultPath);

  return folders.sort();
}

/**
 * Creates a folder
 */
export async function createFolder(vaultPath: string, folderPath: string): Promise<void> {
  const fullPath = path.join(vaultPath, folderPath);
  await ensureDirectory(fullPath);
}

/**
 * Deletes a directory
 */
export async function deleteDirectory(fullPath: string, recursive: boolean): Promise<void> {
  try {
    if (recursive) {
      await fs.rm(fullPath, { recursive: true, force: true });
    } else {
      await fs.rmdir(fullPath);
    }
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === 'ENOENT') throw new Error(`Folder not found: ${fullPath}`);
    if (err.code === 'ENOTEMPTY') throw new Error(`Folder is not empty. Use recursive: true to delete non-empty folders.`);
    throw error;
  }
}

/**
 * Finds a note by name (case-insensitive)
 */
export async function findNoteByName(
  vaultPath: string,
  noteName: string
): Promise<string | null> {
  const cleanName = noteName.replace(/\.md$/, '');
  const pattern = '**/*.md';

  const files = await fg(pattern, {
    cwd: vaultPath,
    ignore: ['**/.obsidian/**'],
    absolute: false,
    caseSensitiveMatch: false,
  });

  for (const file of files) {
    const basename = path.basename(file, '.md');
    if (basename.toLowerCase() === cleanName.toLowerCase()) {
      return file;
    }
  }

  return null;
}
