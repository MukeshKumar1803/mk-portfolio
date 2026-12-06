import { describe, expect, it } from 'vitest';
import {
  collectTags,
  filterByTag,
  getFeatured,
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

  it('does not mutate the input array', () => {
    const input = [project('b', { order: 2 }), project('a', { order: 1 })];
    const snapshot = [...input];

    sortProjects(input);

    expect(input).toEqual(snapshot);
  });
});

describe('collectTags', () => {
  it('deduplicates case-insensitively and sorts alphabetically', () => {
    const input = [
      project('a', { stack: ['React', 'Node.js'] }),
      project('b', { stack: ['react', 'Supabase'] }),
    ];

    expect(collectTags(input)).toEqual(['Node.js', 'React', 'Supabase']);
  });
});

describe('filterByTag', () => {
  it('returns all projects for "all" and an empty tag', () => {
    const input = [project('a', { stack: ['React'] })];
    expect(filterByTag(input, 'all')).toEqual(input);
    expect(filterByTag(input, '')).toEqual(input);
  });

  it('matches a tag case-insensitively', () => {
    const input = [
      project('a', { stack: ['React'] }),
      project('b', { stack: ['Node.js'] }),
    ];

    expect(filterByTag(input, 'react').map((item) => item.id)).toEqual(['a']);
  });
});

describe('getFeatured', () => {
  it('returns the first project in sorted order', () => {
    const input = [project('b', { order: 2 }), project('a', { order: 1 })];
    expect(getFeatured(input)?.id).toBe('a');
  });

  it('returns undefined for an empty list', () => {
    expect(getFeatured([])).toBeUndefined();
  });
});
