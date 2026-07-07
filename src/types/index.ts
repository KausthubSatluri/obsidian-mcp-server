export interface VaultInfo {
  name: string;
  path: string;
  notesCount?: number;
  foldersCount?: number;
  size?: number;
}

export interface NoteMetadata {
  path: string;
  name: string;
  basename: string;
  extension: string;
  created: Date;
  modified: Date;
  size: number;
}

export interface NoteFrontmatter {
  [key: string]: any;
}

export interface NoteContent {
  path: string;
  frontmatter: NoteFrontmatter | null;
  content: string;
  rawContent: string;
}

export interface SearchResult {
  path: string;
  matches: Array<{
    line: number;
    content: string;
    context: string;
  }>;
}

export interface WikiLink {
  target: string;
  display: string | null;
  isEmbed: boolean;
  raw: string;
}

export interface BacklinkResult {
  sourcePath: string;
  links: WikiLink[];
}
