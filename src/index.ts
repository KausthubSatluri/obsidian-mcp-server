#!/usr/bin/env node

import { ObsidianMCPServer } from './server.js';

async function main() {
  try {
    const server = new ObsidianMCPServer();
    await server.start();
  } catch (error) {
    console.error('Failed to start Obsidian MCP Server:', error);
    process.exit(1);
  }
}

main();
