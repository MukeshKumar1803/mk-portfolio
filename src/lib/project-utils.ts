export interface ProjectDataShape {
  title: string;
  order: number;
  featured: boolean;
  draft: boolean;
  stack: string[];
}

export interface ProjectLike {
  id: string;
  data: ProjectDataShape;
}

export function sortProjects<T extends ProjectLike>(projects: T[]): T[] {
  return [...projects].sort((a, b) => {
    if (a.data.featured !== b.data.featured) {
      return a.data.featured ? -1 : 1;
    }
    return (
      a.data.order - b.data.order ||
      a.data.title.localeCompare(b.data.title)
    );
  });
}

export function collectTags<T extends ProjectLike>(projects: T[]): string[] {
  const tags = new Map<string, string>();
  for (const project of projects) {
    for (const tag of project.data.stack) {
      const key = tag.toLowerCase();
      if (!tags.has(key)) tags.set(key, tag);
    }
  }
  return [...tags.values()].sort((a, b) => a.localeCompare(b));
}

export function filterByTag<T extends ProjectLike>(
  projects: T[],
  tag: string,
): T[] {
  const normalized = tag.trim().toLowerCase();
  if (!normalized || normalized === 'all') return [...projects];
  return projects.filter((project) =>
    project.data.stack.some((item) => item.toLowerCase() === normalized),
  );
}

export function getFeatured<T extends ProjectLike>(
  projects: T[],
): T | undefined {
  return sortProjects(projects)[0];
}
