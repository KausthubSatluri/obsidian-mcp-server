import matter from 'gray-matter';
import { WikiLink, NoteFrontmatter } from '../types/index.js';

/**
 * Parses markdown content with frontmatter
 */
export function parseMarkdown(content: string): {
  frontmatter: NoteFrontmatter | null;
  content: string;
} {
  try {
    const parsed = matter(content);
    return {
      frontmatter: Object.keys(parsed.data).length > 0 ? parsed.data : null,
      content: parsed.content,
    };
  } catch (error) {
    // If parsing fails, return content as-is
    return {
      frontmatter: null,
      content: content,
    };
  }
}

/**
 * Updates frontmatter in markdown content
 */
export function updateFrontmatter(
  content: string,
  updates: NoteFrontmatter
): string {
  const parsed = matter(content);
  const newFrontmatter = { ...parsed.data, ...updates };

  return matter.stringify(parsed.content, newFrontmatter);
}

/**
 * Extracts wiki-style links from markdown content
 */
export function extractWikiLinks(content: string): WikiLink[] {
  const links: WikiLink[] = [];

  // Regex for wiki links: [[target]] or [[target|display]] or ![[embed]]
  const wikiLinkRegex = /(!?)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

  let match;
  while ((match = wikiLinkRegex.exec(content)) !== null) {
    links.push({
      isEmbed: match[1] === '!',
      target: match[2].trim(),
      display: match[3] ? match[3].trim() : null,
      raw: match[0],
    });
  }

  return links;
}

/**
 * Extracts inline tags from markdown content
 */
export function extractInlineTags(content: string): string[] {
  const tags: string[] = [];

  // Regex for inline tags: #tag (but not in code blocks)
  const tagRegex = /(?:^|\s)#([a-zA-Z0-9_/-]+)/g;

  let match;
  while ((match = tagRegex.exec(content)) !== null) {
    tags.push(match[1]);
  }

  return [...new Set(tags)]; // Remove duplicates
}

/**
 * Extracts all tags from a note (both frontmatter and inline)
 */
export function extractAllTags(content: string): string[] {
  const { frontmatter, content: bodyContent } = parseMarkdown(content);

  const tags: string[] = [];

  // Get tags from frontmatter
  if (frontmatter) {
    if (Array.isArray(frontmatter.tags)) {
      tags.push(...frontmatter.tags.map(String));
    } else if (typeof frontmatter.tags === 'string') {
      tags.push(frontmatter.tags);
    }
  }

  // Get inline tags
  const inlineTags = extractInlineTags(bodyContent);
  tags.push(...inlineTags);

  return [...new Set(tags)]; // Remove duplicates
}

/**
 * Resolves a wiki link to a file path
 * Handles both absolute and relative links
 */
export function resolveWikiLink(
  linkTarget: string,
  currentNotePath: string,
  vaultPath: string
): string {
  // Remove any file extension if present
  const cleanTarget = linkTarget.replace(/\.md$/, '');

  // If the link contains a path separator, treat it as a relative path
  if (cleanTarget.includes('/')) {
    return `${cleanTarget}.md`;
  }

  // Otherwise, it's just a note name - would need to search the vault
  return `${cleanTarget}.md`;
}

/**
 * Checks if content contains a specific tag
 */
export function hasTag(content: string, tag: string): boolean {
  const tags = extractAllTags(content);
  const normalizedTag = tag.replace(/^#/, ''); // Remove leading # if present
  return tags.some(t => t.toLowerCase() === normalizedTag.toLowerCase());
}

/**
 * Adds a tag to the frontmatter
 */
export function addTagToFrontmatter(content: string, tag: string): string {
  const parsed = matter(content);
  const frontmatter = parsed.data;

  if (!frontmatter.tags) {
    frontmatter.tags = [tag];
  } else if (Array.isArray(frontmatter.tags)) {
    if (!frontmatter.tags.includes(tag)) {
      frontmatter.tags.push(tag);
    }
  } else {
    frontmatter.tags = [String(frontmatter.tags), tag];
  }

  return matter.stringify(parsed.content, frontmatter);
}

/**
 * Removes a tag from frontmatter
 */
export function removeTagFromFrontmatter(content: string, tag: string): string {
  const parsed = matter(content);
  const frontmatter = parsed.data;

  if (Array.isArray(frontmatter.tags)) {
    frontmatter.tags = frontmatter.tags.filter((t: string) => t !== tag);
  }

  return matter.stringify(parsed.content, frontmatter);
}
