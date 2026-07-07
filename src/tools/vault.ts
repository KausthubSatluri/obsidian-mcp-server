import { z } from 'zod';
import { discoverVaults, getVaultStats, isObsidianVault } from '../utils/vault-discovery.js';

// Schemas
export const ListVaultsSchema = z.object({});

export const GetVaultInfoSchema = z.object({
  vaultPath: z.string().describe('Path to the Obsidian vault'),
});

// Tool implementations
export async function listVaults() {
  const vaults = await discoverVaults();

  return {
    vaults: vaults.map(v => ({
      name: v.name,
      path: v.path,
    })),
    count: vaults.length,
  };
}

export async function getVaultInfo(vaultPath: string) {
  // Validate that it's an Obsidian vault
  const isVault = await isObsidianVault(vaultPath);

  if (!isVault) {
    throw new Error(`Not a valid Obsidian vault: ${vaultPath}`);
  }

  const stats = await getVaultStats(vaultPath);

  return {
    name: stats.name,
    path: stats.path,
    notesCount: stats.notesCount,
    foldersCount: stats.foldersCount,
    sizeBytes: stats.size,
    sizeMB: stats.size ? (stats.size / (1024 * 1024)).toFixed(2) : '0',
  };
}
