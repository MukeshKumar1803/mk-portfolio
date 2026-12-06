/**
 * Structural subset of a project entry. Only the fields needed here are
 * required, so unit tests can pass plain objects and real
 * `CollectionEntry<'projects'>` values both work.
 */
export interface ProjectMeta {
  title: string;
  order: number;
  featured: boolean;
  draft: boolean;
  stack: string[];
}

export interface ProjectLike {
  id: string;
  data: ProjectMeta;
}

const LOCALE = 'en';

function compareStrings(a: string, b: string): number {
  return a.localeCompare(b, LOCALE);
}

/** Trim a stack tag; return empty string for non-tag entries. */
function normalizeTag(value: string): string {
  return value.trim();
}

/**
 * Prefer a display variant with uppercase letters over an all-lowercase one
 * when two tags differ only by case, so output does not depend on content
 * order. Ties keep the first seen value.
 */
function preferDisplay(candidate: string, current: string): boolean {
  const candidateHasUpper = /[A-Z]/.test(candidate);
  const currentHasUpper = /[A-Z]/.test(current);
  return candidateHasUpper && !currentHasUpper;
}

/**
 * Featured first, then ascending `order`, then title. Stable for equal
 * order+title. Returns a new array; input is not mutated. Drafts are not
 * removed here — use {@link getPublishedProjects} first.
 */
export function sortProjects<T extends ProjectLike>(projects: T[]): T[] {
  return [...projects].sort((a, b) => {
    if (a.data.featured !== b.data.featured) {
      return a.data.featured ? -1 : 1;
    }
    return (
      a.data.order - b.data.order ||
      compareStrings(a.data.title, b.data.title)
    );
  });
}

/** Projects that are not drafts. */
export function getPublishedProjects<T extends ProjectLike>(projects: T[]): T[] {
  return projects.filter((project) => !project.data.draft);
}

/** Unique, trimmed, case-insensitive stack tags, sorted with `en` collation. */
export function collectTags<T extends ProjectLike>(projects: T[]): string[] {
  const tags = new Map<string, string>();
  for (const project of projects) {
    for (const rawTag of project.data.stack) {
      const tag = normalizeTag(rawTag);
      if (!tag) continue;
      const key = tag.toLowerCase();
      const existing = tags.get(key);
      if (existing === undefined || preferDisplay(tag, existing)) {
        tags.set(key, tag);
      }
    }
  }
  return [...tags.values()].sort(compareStrings);
}

/**
 * Filter by tag. `all`, empty, or whitespace returns a copy of the input.
 * Matching trims stack entries and ignores case.
 */
export function filterByTag<T extends ProjectLike>(
  projects: T[],
  tag: string,
): T[] {
  const normalized = normalizeTag(tag).toLowerCase();
  if (!normalized || normalized === 'all') return [...projects];
  return projects.filter((project) =>
    project.data.stack.some(
      (item) => normalizeTag(item).toLowerCase() === normalized,
    ),
  );
}

/**
 * The first sorted project whose `featured` flag is true. Returns `undefined`
 * when no published featured project exists (callers decide a fallback).
 */
export function getFeatured<T extends ProjectLike>(
  projects: T[],
): T | undefined {
  return sortProjects(projects).find((project) => project.data.featured);
}
