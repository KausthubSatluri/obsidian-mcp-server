import { z } from 'zod';
import path from 'path';
import { listFolders, createFolder, deleteDirectory } from '../utils/file-system.js';
import { validateVaultPath } from '../utils/vault-discovery.js';

// Schemas
export const ListFoldersSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
});

export const CreateFolderSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  folderPath: z.string().describe('Relative path for the new folder'),
});

export const DeleteFolderSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
  folderPath: z.string().describe('Relative path of the folder to delete'),
  recursive: z.boolean().optional().describe('If true, delete folder and all its contents'),
});

// Tool implementations
export async function listVaultFolders(vaultPath: string) {
  const folders = await listFolders(vaultPath);

  return {
    folders,
    count: folders.length,
  };
}

export async function createVaultFolder(vaultPath: string, folderPath: string) {
  validateVaultPath(vaultPath, folderPath);

  await createFolder(vaultPath, folderPath);

  return {
    success: true,
    path: folderPath,
    message: 'Folder created successfully',
  };
}

export async function deleteVaultFolder(vaultPath: string, folderPath: string, recursive = false) {
  validateVaultPath(vaultPath, folderPath);

  const fullPath = path.join(vaultPath, folderPath);
  await deleteDirectory(fullPath, recursive);

  return {
    success: true,
    path: folderPath,
    message: recursive
      ? 'Folder and its contents deleted successfully'
      : 'Folder deleted successfully',
  };
}
