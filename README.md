# Obsidian MCP Server

A Model Context Protocol (MCP) server that enables Claude Desktop to interact with Obsidian vaults. This server provides comprehensive tools for reading, writing, searching, and managing markdown notes in your Obsidian vaults.

## Features

- **Vault Discovery**: Automatically discover Obsidian vaults on your system
- **Note Management**: Create, read, update, and delete notes
- **Search**: Full-text search, tag-based search, and frontmatter queries
- **Metadata Operations**: Manage frontmatter, tags, and wiki-style links
- **Link Analysis**: Find backlinks and outlinks between notes
- **Folder Operations**: Create and list folders within vaults

## Installation

### Prerequisites

- Node.js 18+
- Claude Desktop app
- Obsidian (optional - the server works directly with vault files)

### Building from Source

```bash
# Clone or navigate to the repository
cd obsidian-mcp-server

# Install dependencies
npm install

### Configuration

### Claude Desktop Setup

1. Locate your Claude Desktop configuration file:
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
   - **Linux**: `~/.config/Claude/claude_desktop_config.json`

2. Add the Obsidian MCP server configuration:

```json
{
  "mcpServers": {
    "obsidian": {
      "command": "node",
      "args": ["/absolute/path/to/obsidian-mcp-server/dist/index.js"]
    }
  }
}
```

3. Restart Claude Desktop

### Verification

After restarting Claude Desktop, you can verify the server is working by asking Claude:

```
"List my Obsidian vaults"
```

Claude should be able to discover and list your Obsidian vaults.

## Available Tools

### Vault Management

#### `list_vaults`
Discovers and lists all Obsidian vaults on your system.

**Example:**
```
"Show me all my Obsidian vaults"
```

#### `get_vault_info`
Gets detailed information about a specific vault including note count, folder count, and size.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault

**Example:**
```
"Tell me about my vault at /Users/username/Documents/MyVault"
```

### Note Operations

#### `list_notes`
Lists all notes in a vault with optional filtering.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `folder` (string, optional): Filter notes by folder
- `limit` (number, optional): Maximum number of notes to return

**Example:**
```
"List all notes in my vault"
"Show me notes in the Projects folder"
```

#### `read_note`
Reads the complete contents of a specific note.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path to the note

**Example:**
```
"Read the note at Daily/2024-01-15.md"
```

#### `create_note`
Creates a new note in the vault.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path for the new note
- `content` (string): Content of the note
- `frontmatter` (object, optional): Frontmatter metadata

**Example:**
```
"Create a new note called 'Project Ideas.md' with the content..."
```

#### `update_note`
Updates an existing note.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path to the note
- `content` (string): New content
- `append` (boolean, optional): Whether to append instead of replace

**Example:**
```
"Update my daily note with today's tasks"
"Append this text to my note..."
```

#### `delete_note`
Deletes a note from the vault.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path to the note

**Example:**
```
"Delete the note at drafts/old-idea.md"
```

### Search Operations

#### `search_notes`
Performs full-text search across all notes in the vault.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `query` (string): Search query
- `folder` (string, optional): Search within specific folder
- `caseSensitive` (boolean, optional): Case-sensitive search

**Example:**
```
"Search my vault for 'machine learning'"
```

#### `find_notes_by_tag`
Finds all notes containing a specific tag.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `tag` (string): Tag to search for (with or without # prefix)

**Example:**
```
"Find all notes tagged with #project"
```

#### `search_frontmatter`
Searches notes by frontmatter properties.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `property` (string): Frontmatter property key
- `value` (any, optional): Value to match

**Example:**
```
"Find notes with status: completed"
"Find notes that have an 'author' field"
```

#### `list_all_tags`
Lists all unique tags used in the vault with usage counts.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault

**Example:**
```
"Show me all tags in my vault"
```

### Metadata Operations

#### `get_frontmatter`
Extracts frontmatter from a note.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path to the note

**Example:**
```
"Get the frontmatter from my project note"
```

#### `update_frontmatter`
Updates the frontmatter of a note.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path to the note
- `frontmatter` (object): Frontmatter fields to update
- `merge` (boolean, optional): Merge with existing frontmatter (default: true)

**Example:**
```
"Update the status field in the frontmatter to 'in-progress'"
```

#### `get_backlinks`
Finds all notes that link to a specific note.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path to the note

**Example:**
```
"Show me all notes that link to this note"
```

#### `get_outlinks`
Extracts all links from a note.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path to the note

**Example:**
```
"What notes does this note link to?"
```

#### `add_tag`
Adds a tag to a note's frontmatter.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path to the note
- `tag` (string): Tag to add (without # prefix)

**Example:**
```
"Add the tag 'important' to this note"
```

#### `remove_tag`
Removes a tag from a note's frontmatter.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `notePath` (string): Relative path to the note
- `tag` (string): Tag to remove (without # prefix)

**Example:**
```
"Remove the 'draft' tag from this note"
```

### Folder Operations

#### `list_folders`
Lists all folders in the vault.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault

**Example:**
```
"Show me the folder structure of my vault"
```

#### `create_folder`
Creates a new folder in the vault.

**Parameters:**
- `vaultPath` (string): Path to the Obsidian vault
- `folderPath` (string): Relative path for the new folder

**Example:**
```
"Create a folder called 'Archive/2024'"
```

## Usage Examples

### Creating a Daily Note

```
"Create a daily note for today in my vault at /Users/me/Documents/Notes with:
- Date in frontmatter
- A gratitude section
- A tasks section
- A notes section"
```

### Finding Related Notes

```
"In my vault at /Users/me/Documents/Notes:
1. Find all notes tagged with #research
2. For each note, show me what other notes link to it"
```

### Organizing Notes

```
"In my vault:
1. List all notes without tags
2. Search each note's content and suggest appropriate tags
3. Add the suggested tags to the frontmatter"
```

## Architecture

```
obsidian-mcp-server/
├── src/
│   ├── index.ts              # Entry point
│   ├── server.ts             # MCP server implementation
│   ├── tools/                # Tool implementations
│   │   ├── vault.ts          # Vault discovery and info
│   │   ├── notes.ts          # Note CRUD operations
│   │   ├── search.ts         # Search functionality
│   │   ├── metadata.ts       # Frontmatter and links
│   │   └── folders.ts        # Folder operations
│   ├── utils/                # Utility functions
│   │   ├── vault-discovery.ts   # Vault auto-detection
│   │   ├── markdown-parser.ts   # Markdown parsing
│   │   └── file-system.ts       # File operations
│   └── types/                # TypeScript type definitions
│       └── index.ts
├── dist/                     # Compiled JavaScript
├── package.json
├── tsconfig.json
└── README.md
```

## Security Considerations

- **Path Validation**: All file paths are validated to prevent directory traversal attacks
- **Vault Isolation**: Operations are restricted to specified vault directories
- **Safe Operations**: File system operations include proper error handling
- **No External Network**: Server only accesses local file system

## Troubleshooting

### Server Not Starting

1. Check that the path in `claude_desktop_config.json` is correct and absolute
2. Verify Node.js is installed: `node --version`
3. Ensure the build completed successfully: `npm run build`
4. Check Claude Desktop logs for error messages

### Vaults Not Found

The server automatically searches common locations:
- `~/Documents`
- `~/Obsidian`
- `~/vaults`
- `~/Library/Mobile Documents/iCloud~md~obsidian/Documents` (macOS iCloud)

You can always specify vault paths explicitly in commands to Claude.

### Permission Errors

Ensure Claude Desktop has permission to access your Documents folder and other locations where vaults are stored.

## Development

### Building

```bash
npm run build
```

### Development Mode

```bash
npm run dev
```

### Watch Mode

```bash
npm run watch
```

## Technical Details

- **Language**: TypeScript
- **Runtime**: Node.js 18+
- **MCP SDK**: @modelcontextprotocol/sdk
- **Transport**: stdio (standard input/output)
- **Dependencies**:
  - `gray-matter`: YAML frontmatter parsing
  - `fast-glob`: Efficient file system operations
  - `zod`: Schema validation

## Contributing

Contributions are welcome! Areas for improvement:

- Add support for Obsidian plugins (Dataview, Templater)
- Implement note graph analysis
- Add support for Canvas files
- Improve vault auto-discovery
- Add caching for better performance

## License

MIT

## Acknowledgments

- Built with the [Model Context Protocol](https://modelcontextprotocol.io/)
- Inspired by existing Obsidian MCP servers:
  - [MarkusPfundstein/mcp-obsidian](https://github.com/MarkusPfundstein/mcp-obsidian)
  - [cyanheads/obsidian-mcp-server](https://github.com/cyanheads/obsidian-mcp-server)
  - [StevenStavrakis/obsidian-mcp](https://github.com/StevenStavrakis/obsidian-mcp)

## Support

For issues and questions:
- Check the troubleshooting section above
- Review Claude Desktop MCP documentation
- Ensure your Obsidian vault structure is standard

---

**Note**: This server operates directly on your Obsidian vault files. Always keep backups of important notes. The server does not modify Obsidian's configuration or interfere with the Obsidian app itself.
