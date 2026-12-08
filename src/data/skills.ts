/**
 * Skills inventory — mirrors the current resume.
 *
 * Six groups covering languages, the stacks behind Song and Codebase
 * Assistant, the tools used day to day, and the CS fundamentals behind the
 * work. No reference-project technologies and no proficiency percentages or
 * rankings are claimed.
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
    title: 'Languages',
    headingClass: roseHeading,
    skills: [
      { name: 'Python', icon: 'terminal' },
      { name: 'Java', icon: 'code' },
      { name: 'C', icon: 'cpu' },
      { name: 'JavaScript', icon: 'code' },
      { name: 'TypeScript', icon: 'file' },
      { name: 'SQL', icon: 'database' },
    ],
  },
  {
    title: 'Frontend',
    headingClass: inkHeading,
    skills: [
      { name: 'HTML', icon: 'globe' },
      { name: 'CSS', icon: 'palette' },
      { name: 'React', icon: 'code' },
    ],
  },
  {
    title: 'Backend',
    headingClass: roseHeading,
    skills: [
      { name: 'Node.js', icon: 'server' },
      { name: 'Express.js', icon: 'layers' },
      { name: 'FastAPI', icon: 'zap' },
      { name: 'REST APIs', icon: 'globe' },
    ],
  },
  {
    title: 'Database',
    headingClass: inkHeading,
    skills: [
      { name: 'MySQL', icon: 'database' },
      { name: 'PostgreSQL (Supabase)', icon: 'cloud' },
      { name: 'ChromaDB', icon: 'box' },
    ],
  },
  {
    title: 'Tools',
    headingClass: roseHeading,
    skills: [
      { name: 'Git', icon: 'git' },
      { name: 'GitHub', icon: 'git' },
      { name: 'VS Code', icon: 'box' },
      { name: 'Ollama', icon: 'bot' },
    ],
  },
  {
    title: 'Concepts',
    headingClass: inkHeading,
    skills: [
      { name: 'OOP', icon: 'layout' },
      { name: 'Data Structures', icon: 'layers' },
      { name: 'DBMS', icon: 'database' },
      { name: 'RAG', icon: 'search' },
      { name: 'Vector Search', icon: 'search' },
    ],
  },
] as const;
