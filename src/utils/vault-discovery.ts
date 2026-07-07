import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';
import { VaultInfo } from '../types/index.js';

/**
 * Discovers Obsidian vaults on the system
 */
export async function discoverVaults(): Promise<VaultInfo[]> {
  const vaults: VaultInfo[] = [];
  const commonLocations = getCommonVaultLocations();

  for (const location of commonLocations) {
    try {
      const foundVaults = await searchForVaults(location);
      vaults.push(...foundVaults);
    } catch (error) {
      // Skip locations that don't exist or can't be accessed
      continue;
    }
  }

  return vaults;
}

/**
 * Returns common locations where Obsidian vaults might be stored
 */
function getCommonVaultLocations(): string[] {
  const homeDir = os.homedir();
  const platform = os.platform();

  const locations = [
    path.join(homeDir, 'Documents'),
    path.join(homeDir, 'Obsidian'),
    path.join(homeDir, 'vaults'),
    homeDir,
  ];

  if (platform === 'darwin') {
    locations.push(
      path.join(homeDir, 'Library', 'Mobile Documents', 'iCloud~md~obsidian', 'Documents')
    );
  }

  return locations;
}

/**
 * Recursively searches for Obsidian vaults in a directory
 */
async function searchForVaults(directory: string, depth: number = 2): Promise<VaultInfo[]> {
  const vaults: VaultInfo[] = [];

  if (depth <= 0) {
    return vaults;
  }

  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;

      const fullPath = path.join(directory, entry.name);

      // Check if this directory is a vault (contains .obsidian folder)
      if (await isObsidianVault(fullPath)) {
        vaults.push({
          name: entry.name,
          path: fullPath,
        });
      } else {
        // Recurse into subdirectories
        const subVaults = await searchForVaults(fullPath, depth - 1);
        vaults.push(...subVaults);
      }
    }
  } catch (error) {
    // Skip directories we can't read
  }

  return vaults;
}

/**
 * Checks if a directory is an Obsidian vault
 */
export async function isObsidianVault(directory: string): Promise<boolean> {
  const obsidianConfigPath = path.join(directory, '.obsidian');

  try {
    const stat = await fs.stat(obsidianConfigPath);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Validates that a path is within a vault
 */
export function validateVaultPath(vaultPath: string, targetPath: string): void {
  const normalizedTarget = path.normalize(targetPath);
  const resolvedTarget = path.resolve(vaultPath, normalizedTarget);
  const normalizedVault = path.normalize(vaultPath);

  if (!resolvedTarget.startsWith(normalizedVault)) {
    throw new Error('Path traversal detected - target path must be within vault');
  }
}

/**
 * Gets vault statistics
 */
export async function getVaultStats(vaultPath: string): Promise<VaultInfo> {
  const notesCount = await countMarkdownFiles(vaultPath);
  const foldersCount = await countFolders(vaultPath);
  const size = await calculateDirectorySize(vaultPath);

  return {
    name: path.basename(vaultPath),
    path: vaultPath,
    notesCount,
    foldersCount,
    size,
  };
}

/**
 * Counts markdown files in a directory
 */
async function countMarkdownFiles(directory: string): Promise<number> {
  let count = 0;

  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);

      // Skip .obsidian folder
      if (entry.name === '.obsidian') continue;

      if (entry.isDirectory()) {
        count += await countMarkdownFiles(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        count++;
      }
    }
  } catch (error) {
    // Skip directories we can't read
  }

  return count;
}

/**
 * Counts folders in a directory
 */
async function countFolders(directory: string): Promise<number> {
  let count = 0;

  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.name === '.obsidian') continue;

      if (entry.isDirectory()) {
        count++;
        const fullPath = path.join(directory, entry.name);
        count += await countFolders(fullPath);
      }
    }
  } catch (error) {
    // Skip directories we can't read
  }

  return count;
}

/**
 * Calculates total size of a directory
 */
async function calculateDirectorySize(directory: string): Promise<number> {
  let size = 0;

  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        size += await calculateDirectorySize(fullPath);
      } else if (entry.isFile()) {
        const stat = await fs.stat(fullPath);
        size += stat.size;
      }
    }
  } catch (error) {
    // Skip directories we can't read
  }

  return size;
}
