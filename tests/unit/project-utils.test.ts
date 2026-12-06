import { describe, expect, it } from 'vitest';
import {
  collectTags,
  filterByTag,
  getFeatured,
  getPublishedProjects,
  sortProjects,
} from '../../src/lib/project-utils';

type Project = {
  id: string;
  data: {
    title: string;
    order: number;
    featured: boolean;
    draft: boolean;
    stack: string[];
  };
};

const project = (
  id: string,
  overrides: Partial<Project['data']> = {},
): Project => ({
  id,
  data: {
    title: id,
    order: 10,
    featured: false,
    draft: false,
    stack: [],
    ...overrides,
  },
});

describe('sortProjects', () => {
  it('puts featured projects first, then sorts by order and title', () => {
    const input = [
      project('b', { order: 2 }),
      project('a', { order: 2 }),
      project('z', { order: 1, featured: true }),
      project('c', { order: 1 }),
    ];

    expect(sortProjects(input).map((item) => item.id)).toEqual([
      'z',
      'c',
      'a',
      'b',
    ]);
  });

  it('is stable for equal order and title', () => {
    const a = project('first', { order: 1, title: 'Same' });
    const b = project('second', { order: 1, title: 'Same' });

    expect(sortProjects([a, b]).map((item) => item.id)).toEqual([
      'first',
      'second',
    ]);
    expect(sortProjects([b, a]).map((item) => item.id)).toEqual([
      'second',
      'first',
    ]);
  });

  it('does not mutate the input array', () => {
    const input = [project('b', { order: 2 }), project('a', { order: 1 })];
    const snapshot = [...input];

    sortProjects(input);

    expect(input).toEqual(snapshot);
  });

  it('sorts titles with a stable locale', () => {
    const input = [
      project('b', { order: 1, title: 'banana' }),
      project('a', { order: 1, title: 'Apple' }),
      project('c', { order: 1, title: 'apple pie' }),
    ];

    expect(sortProjects(input).map((item) => item.data.title)).toEqual([
      'Apple',
      'apple pie',
      'banana',
    ]);
  });
});

describe('getPublishedProjects', () => {
  it('removes drafts', () => {
    const input = [
      project('a'),
      project('b', { draft: true }),
      project('c'),
    ];

    expect(getPublishedProjects(input).map((item) => item.id)).toEqual([
      'a',
      'c',
    ]);
  });
});

describe('collectTags', () => {
  it('deduplicates case-insensitively, trims, and sorts alphabetically', () => {
    const input = [
      project('a', { stack: ['React', 'Node.js', ' React '] }),
      project('b', { stack: ['react', 'Supabase', ''] }),
    ];

    expect(collectTags(input)).toEqual(['Node.js', 'React', 'Supabase']);
  });

  it('normalizes display casing independent of content order', () => {
    const lower = collectTags([
      project('a', { stack: ['react'] }),
      project('b', { stack: ['React'] }),
    ]);
    const upper = collectTags([
      project('a', { stack: ['React'] }),
      project('b', { stack: ['react'] }),
    ]);

    expect(lower).toEqual(['React']);
    expect(upper).toEqual(['React']);
  });
});

describe('filterByTag', () => {
  it('returns all projects for "all" and an empty tag', () => {
    const input = [project('a', { stack: ['React'] })];
    expect(filterByTag(input, 'all')).toEqual(input);
    expect(filterByTag(input, '')).toEqual(input);
    expect(filterByTag(input, '   ')).toEqual(input);
  });

  it('matches a tag case-insensitively', () => {
    const input = [
      project('a', { stack: ['React'] }),
      project('b', { stack: ['Node.js'] }),
    ];

    expect(filterByTag(input, 'react').map((item) => item.id)).toEqual(['a']);
    expect(filterByTag(input, 'REACT').map((item) => item.id)).toEqual(['a']);
  });

  it('trims whitespace on stack entries and the query', () => {
    const input = [project('a', { stack: [' React '] })];

    expect(filterByTag(input, 'react').map((item) => item.id)).toEqual(['a']);
    expect(filterByTag(input, ' react ').map((item) => item.id)).toEqual(['a']);
  });

  it('returns an empty array when no project matches', () => {
    const input = [project('a', { stack: ['React'] })];
    expect(filterByTag(input, 'Svelte')).toEqual([]);
  });
});

describe('getFeatured', () => {
  it('returns the first sorted featured project', () => {
    const input = [
      project('b', { order: 2, featured: true }),
      project('a', { order: 1 }),
      project('c', { order: 3, featured: true }),
    ];
    expect(getFeatured(input)?.id).toBe('b');
  });

  it('returns undefined when no project is featured', () => {
    const input = [project('b', { order: 2 }), project('a', { order: 1 })];
    expect(getFeatured(input)).toBeUndefined();
  });

  it('returns undefined for an empty list', () => {
    expect(getFeatured([])).toBeUndefined();
  });
});
