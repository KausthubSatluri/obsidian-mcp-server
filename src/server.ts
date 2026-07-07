import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Import tool schemas and implementations
import {
  ListVaultsSchema,
  GetVaultInfoSchema,
  listVaults,
  getVaultInfo,
} from './tools/vault.js';

import {
  ListNotesSchema,
  ReadNoteSchema,
  CreateNoteSchema,
  UpdateNoteSchema,
  DeleteNoteSchema,
  listNotes,
  readNote,
  createNote,
  updateNote,
  deleteNote,
} from './tools/notes.js';

import {
  SearchNotesSchema,
  FindNotesByTagSchema,
  SearchFrontmatterSchema,
  ListAllTagsSchema,
  searchNotes,
  findNotesByTag,
  searchFrontmatter,
  listAllTags,
} from './tools/search.js';

import {
  GetFrontmatterSchema,
  UpdateFrontmatterSchema,
  GetBacklinksSchema,
  GetOutlinksSchema,
  AddTagSchema,
  RemoveTagSchema,
  getFrontmatter,
  updateNoteFrontmatter,
  getBacklinks,
  getOutlinks,
  addTag,
  removeTag,
} from './tools/metadata.js';

import {
  ListFoldersSchema,
  CreateFolderSchema,
  DeleteFolderSchema,
  listVaultFolders,
  createVaultFolder,
  deleteVaultFolder,
} from './tools/folders.js';

export class ObsidianMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: 'obsidian-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          // Vault tools
          {
            name: 'list_vaults',
            description: 'Discover and list all Obsidian vaults on the system',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
          {
            name: 'get_vault_info',
            description: 'Get detailed information about a specific vault',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
              },
              required: ['vaultPath'],
            },
          },
          // Note CRUD tools
          {
            name: 'list_notes',
            description: 'List all notes in a vault, optionally filtered by folder',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                folder: {
                  type: 'string',
                  description: 'Optional folder to filter notes',
                },
                limit: {
                  type: 'number',
                  description: 'Maximum number of notes to return',
                },
              },
              required: ['vaultPath'],
            },
          },
          {
            name: 'read_note',
            description: 'Read the contents of a specific note',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path to the note within the vault',
                },
              },
              required: ['vaultPath', 'notePath'],
            },
          },
          {
            name: 'create_note',
            description: 'Create a new note in the vault',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path for the new note (e.g., "folder/note.md")',
                },
                content: {
                  type: 'string',
                  description: 'Content of the note',
                },
                frontmatter: {
                  type: 'object',
                  description: 'Optional frontmatter metadata',
                },
              },
              required: ['vaultPath', 'notePath', 'content'],
            },
          },
          {
            name: 'update_note',
            description: 'Update an existing note',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path to the note within the vault',
                },
                content: {
                  type: 'string',
                  description: 'New content for the note',
                },
                append: {
                  type: 'boolean',
                  description: 'If true, append content instead of replacing',
                },
              },
              required: ['vaultPath', 'notePath', 'content'],
            },
          },
          {
            name: 'delete_note',
            description: 'Delete a note from the vault',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path to the note within the vault',
                },
              },
              required: ['vaultPath', 'notePath'],
            },
          },
          // Search tools
          {
            name: 'search_notes',
            description: 'Search for text across all notes in the vault',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                query: {
                  type: 'string',
                  description: 'Search query string',
                },
                folder: {
                  type: 'string',
                  description: 'Optional folder to search within',
                },
                caseSensitive: {
                  type: 'boolean',
                  description: 'Whether search should be case-sensitive',
                },
              },
              required: ['vaultPath', 'query'],
            },
          },
          {
            name: 'find_notes_by_tag',
            description: 'Find all notes containing a specific tag',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                tag: {
                  type: 'string',
                  description: 'Tag to search for (with or without # prefix)',
                },
              },
              required: ['vaultPath', 'tag'],
            },
          },
          {
            name: 'search_frontmatter',
            description: 'Search notes by frontmatter properties',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                property: {
                  type: 'string',
                  description: 'Frontmatter property key to search for',
                },
                value: {
                  description: 'Optional value to match (if not provided, checks existence)',
                },
              },
              required: ['vaultPath', 'property'],
            },
          },
          {
            name: 'list_all_tags',
            description: 'List all unique tags used in the vault with their counts',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
              },
              required: ['vaultPath'],
            },
          },
          // Metadata tools
          {
            name: 'get_frontmatter',
            description: 'Extract frontmatter from a note',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path to the note within the vault',
                },
              },
              required: ['vaultPath', 'notePath'],
            },
          },
          {
            name: 'update_frontmatter',
            description: 'Update the frontmatter of a note',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path to the note within the vault',
                },
                frontmatter: {
                  type: 'object',
                  description: 'Frontmatter fields to update',
                },
                merge: {
                  type: 'boolean',
                  description: 'If true, merge with existing frontmatter (default: true)',
                },
              },
              required: ['vaultPath', 'notePath', 'frontmatter'],
            },
          },
          {
            name: 'get_backlinks',
            description: 'Find all notes that link to a specific note',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path to the note within the vault',
                },
              },
              required: ['vaultPath', 'notePath'],
            },
          },
          {
            name: 'get_outlinks',
            description: 'Extract all links from a note',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path to the note within the vault',
                },
              },
              required: ['vaultPath', 'notePath'],
            },
          },
          {
            name: 'add_tag',
            description: 'Add a tag to a note (in frontmatter)',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path to the note within the vault',
                },
                tag: {
                  type: 'string',
                  description: 'Tag to add (without # prefix)',
                },
              },
              required: ['vaultPath', 'notePath', 'tag'],
            },
          },
          {
            name: 'remove_tag',
            description: 'Remove a tag from a note (from frontmatter)',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                notePath: {
                  type: 'string',
                  description: 'Relative path to the note within the vault',
                },
                tag: {
                  type: 'string',
                  description: 'Tag to remove (without # prefix)',
                },
              },
              required: ['vaultPath', 'notePath', 'tag'],
            },
          },
          // Folder tools
          {
            name: 'list_folders',
            description: 'List all folders in the vault',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
              },
              required: ['vaultPath'],
            },
          },
          {
            name: 'create_folder',
            description: 'Create a new folder in the vault',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                folderPath: {
                  type: 'string',
                  description: 'Relative path for the new folder',
                },
              },
              required: ['vaultPath', 'folderPath'],
            },
          },
          {
            name: 'delete_folder',
            description: 'Delete a folder from the vault',
            inputSchema: {
              type: 'object',
              properties: {
                vaultPath: {
                  type: 'string',
                  description: 'Path to the Obsidian vault',
                },
                folderPath: {
                  type: 'string',
                  description: 'Relative path of the folder to delete',
                },
                recursive: {
                  type: 'boolean',
                  description: 'If true, delete folder and all its contents (default: false)',
                },
              },
              required: ['vaultPath', 'folderPath'],
            },
          },
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        const { name, arguments: args } = request.params;

        if (!args) {
          throw new Error('Arguments are required');
        }

        let result: any;

        switch (name) {
          // Vault tools
          case 'list_vaults':
            result = await listVaults();
            break;
          case 'get_vault_info':
            result = await getVaultInfo(args.vaultPath as string);
            break;

          // Note CRUD tools
          case 'list_notes':
            result = await listNotes(args.vaultPath as string, args.folder as string | undefined, args.limit as number | undefined);
            break;
          case 'read_note':
            result = await readNote(args.vaultPath as string, args.notePath as string);
            break;
          case 'create_note':
            result = await createNote(
              args.vaultPath as string,
              args.notePath as string,
              args.content as string,
              args.frontmatter as Record<string, any> | undefined
            );
            break;
          case 'update_note':
            result = await updateNote(
              args.vaultPath as string,
              args.notePath as string,
              args.content as string,
              args.append as boolean | undefined
            );
            break;
          case 'delete_note':
            result = await deleteNote(args.vaultPath as string, args.notePath as string);
            break;

          // Search tools
          case 'search_notes':
            result = await searchNotes(
              args.vaultPath as string,
              args.query as string,
              args.folder as string | undefined,
              args.caseSensitive as boolean | undefined
            );
            break;
          case 'find_notes_by_tag':
            result = await findNotesByTag(args.vaultPath as string, args.tag as string);
            break;
          case 'search_frontmatter':
            result = await searchFrontmatter(
              args.vaultPath as string,
              args.property as string,
              args.value
            );
            break;
          case 'list_all_tags':
            result = await listAllTags(args.vaultPath as string);
            break;

          // Metadata tools
          case 'get_frontmatter':
            result = await getFrontmatter(args.vaultPath as string, args.notePath as string);
            break;
          case 'update_frontmatter':
            result = await updateNoteFrontmatter(
              args.vaultPath as string,
              args.notePath as string,
              args.frontmatter as Record<string, any>,
              args.merge as boolean | undefined
            );
            break;
          case 'get_backlinks':
            result = await getBacklinks(args.vaultPath as string, args.notePath as string);
            break;
          case 'get_outlinks':
            result = await getOutlinks(args.vaultPath as string, args.notePath as string);
            break;
          case 'add_tag':
            result = await addTag(args.vaultPath as string, args.notePath as string, args.tag as string);
            break;
          case 'remove_tag':
            result = await removeTag(args.vaultPath as string, args.notePath as string, args.tag as string);
            break;

          // Folder tools
          case 'list_folders':
            result = await listVaultFolders(args.vaultPath as string);
            break;
          case 'create_folder':
            result = await createVaultFolder(args.vaultPath as string, args.folderPath as string);
            break;
          case 'delete_folder':
            result = await deleteVaultFolder(
              args.vaultPath as string,
              args.folderPath as string,
              args.recursive as boolean | undefined
            );
            break;

          default:
            throw new Error(`Unknown tool: ${name}`);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  error: error instanceof Error ? error.message : String(error),
                },
                null,
                2
              ),
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    console.error('Obsidian MCP Server started');
  }
}
