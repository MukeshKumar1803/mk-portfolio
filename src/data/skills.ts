/**
 * Skills inventory — evidence only (DIRECTION.md, Skills section).
 *
 * Every name below is sourced from this repository's own material:
 * - Frontend/Backend/Data platform names: Song's `stack` frontmatter
 *   (`src/content/projects/song.mdx`) and the tech lists that lived in the
 *   pre-restyle About section (React/Tailwind/Zustand/Vite; Node.js/
 *   Express/REST/JWT; PostgreSQL/Supabase/RLS/MySQL; Cloudflare Pages/
 *   Render/Git).
 * - AI & ML / Tools names: Codebase Assistant's `stack` frontmatter
 *   (`src/content/projects/codebase-assistant.mdx`).
 *
 * Nothing is copied from the reference portfolio and no proficiency
 * percentages or rankings are claimed. Version suffixes from the project
 * stacks are dropped, matching the old About lists' unversioned names.
 */
export type SkillIcon =
  | 'bot'
  | 'box'
  | 'cloud'
  | 'code'
  | 'compass'
  | 'cpu'
  | 'database'
  | 'file'
  | 'git'
  | 'globe'
  | 'key'
  | 'layers'
  | 'layout'
  | 'message'
  | 'palette'
  | 'refresh'
  | 'search'
  | 'server'
  | 'shield'
  | 'smartphone'
  | 'sparkles'
  | 'terminal'
  | 'zap';

export interface Skill {
  name: string;
  icon: SkillIcon;
}

export interface SkillGroup {
  title: string;
  /** Subheading accent within the rose/gray token system (icons stay rose). */
  headingClass: string;
  skills: readonly Skill[];
}

const roseHeading = 'text-rose-600 dark:text-rose-400';
const inkHeading = 'text-gray-900 dark:text-white';

export const skillGroups: readonly SkillGroup[] = [
  {
    title: 'Frontend',
    headingClass: roseHeading,
    skills: [
      { name: 'React', icon: 'code' },
      { name: 'TypeScript', icon: 'file' },
      { name: 'Tailwind CSS', icon: 'palette' },
      { name: 'Vite', icon: 'zap' },
      { name: 'Zustand', icon: 'refresh' },
      { name: 'React Router', icon: 'compass' },
      { name: 'PWA', icon: 'smartphone' },
    ],
  },
  {
    title: 'Backend',
    headingClass: inkHeading,
    skills: [
      { name: 'Node.js', icon: 'server' },
      { name: 'Express', icon: 'layers' },
      { name: 'Python', icon: 'terminal' },
      { name: 'FastAPI', icon: 'zap' },
      { name: 'REST', icon: 'globe' },
      { name: 'JWT', icon: 'key' },
    ],
  },
  {
    title: 'Data',
    headingClass: roseHeading,
    skills: [
      { name: 'PostgreSQL', icon: 'database' },
      { name: 'Supabase', icon: 'cloud' },
      { name: 'MySQL', icon: 'database' },
      { name: 'ChromaDB', icon: 'box' },
      { name: 'RLS', icon: 'shield' },
    ],
  },
  {
    title: 'AI & ML',
    headingClass: inkHeading,
    skills: [
      { name: 'LlamaIndex', icon: 'search' },
      { name: 'Ollama', icon: 'bot' },
      { name: 'llama.cpp', icon: 'cpu' },
      { name: 'BM25', icon: 'search' },
      { name: 'jina-embeddings-v2-base-code', icon: 'sparkles' },
      { name: 'Qwen2.5-Coder', icon: 'message' },
    ],
  },
  {
    title: 'Tools',
    headingClass: roseHeading,
    skills: [
      { name: 'Git', icon: 'git' },
      { name: 'Cloudflare Pages', icon: 'cloud' },
      { name: 'Render', icon: 'server' },
      { name: 'VS Code extension API', icon: 'box' },
    ],
  },
] as const;
