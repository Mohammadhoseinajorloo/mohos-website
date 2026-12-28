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
}

const RESUME_FILES: Record<ResumeLanguage, string> = {
  en: 'RESUME.md',
  fa: 'RESUME.fa.md',
};

const projectRoot = process.cwd();

export function parseResume(source: string): ResumeData {
  const { data, content } = matter(source);

  return {
    frontmatter: data as ResumeFrontmatter,
    content: marked.parse(content, { async: false }) as string,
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
