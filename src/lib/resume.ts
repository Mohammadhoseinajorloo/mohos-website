import { readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

export type ResumeLanguage = 'en' | 'fa';

export interface ResumeEducation {
  degree?: string;
  status?: string;
  coursework?: string[];
  focus?: string;
}

export interface ResumeFrontmatter {
  name?: string;
  nickname?: string;
  role?: string;
  bio?: string;
  education?: ResumeEducation[] | string;
  email?: string;
  phone?: string;
  github?: string;
  linkedin?: string;
  location?: string;
  languages?: string[];
  tags?: string[];
}

export interface ResumeData {
  frontmatter: ResumeFrontmatter;
  content: string;
  highlights: {
    bioParagraphs: string[];
    skillGroups: { category: 'backend' | 'frontend' | 'tools'; items: string[] }[];
    learningGoals: string[];
  };
}

const RESUME_FILES: Record<ResumeLanguage, string> = {
  en: 'RESUME.md',
  fa: 'RESUME.fa.md',
};

const projectRoot = process.cwd();

const SKILL_HEADINGS = ['Technical Skills', 'مهارت‌های فنی'];
const GOAL_HEADINGS = ['Goals and Vision', 'اهداف و چشم‌انداز'];
const TOOL_SKILL = /\b(?:git|github|docker|linux)\b/i;
const FRONTEND_SKILL = /html|css|responsive|ui\/ux|react|طراحی رابط|ری‌اکت|فرانت/i;

function resumeBullets(markdown: string, headings: string[]): string[] {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) =>
    headings.some((heading) => line.trim().toLowerCase() === `## ${heading}`.toLowerCase()),
  );
  if (start === -1) return [];
  const end = lines.findIndex((line, index) => index > start && /^##\s+/.test(line));
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2).trim());
}

export function groupSkills(items: string[]): ResumeData['highlights']['skillGroups'] {
  const groups: ResumeData['highlights']['skillGroups'] = [
    { category: 'backend', items: [] },
    { category: 'frontend', items: [] },
    { category: 'tools', items: [] },
  ];
  for (const item of items) {
    groups[TOOL_SKILL.test(item) ? 2 : FRONTEND_SKILL.test(item) ? 1 : 0].items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}

export function parseResume(source: string): ResumeData {
  const { data, content } = matter(source);
  const frontmatter = data as ResumeFrontmatter;
  const bio = typeof frontmatter.bio === 'string' ? frontmatter.bio : '';
  return {
    frontmatter,
    content: marked.parse(content, { async: false }) as string,
    highlights: {
      bioParagraphs: bio.split(/(?<=[.!?])\s+/).map((part) => part.trim()).filter(Boolean),
      skillGroups: groupSkills(resumeBullets(content, SKILL_HEADINGS)),
      learningGoals: resumeBullets(content, GOAL_HEADINGS),
    },
  };
}

export function readResume(filePath: string): ResumeData {
  let source: string;

  try {
    source = readFileSync(filePath, 'utf8');
  } catch (error) {
    if ((error as { code?: string }).code === 'ENOENT') {
      throw new Error(`Resume file not found: ${filePath}`, { cause: error });
    }

    throw error;
  }

  return parseResume(source);
}

export function getResume(lang: ResumeLanguage = 'en'): ResumeData {
  const fileName = RESUME_FILES[lang];

  if (!fileName) {
    throw new Error(`Unsupported resume language: ${String(lang)}`);
  }

  return readResume(path.join(projectRoot, fileName));
}
