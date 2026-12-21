import { ChapterData } from '../types/crypto';
import { CHAPTERS_PART_1 } from './courseChaptersPart1';
import { CHAPTERS_PART_2 } from './courseChaptersPart2';

export const COURSE_CHAPTERS: ChapterData[] = [...CHAPTERS_PART_1, ...CHAPTERS_PART_2];

export const COURSE_METADATA = {
  title: 'Cryptographie et Algorithmes Cryptographiques',
  professor: '-------Karim Madani',
  institution: '------',
  academicYear: '2026 – 2027',
  sourceFile: '-------',
  totalSlides: 272,
  totalChapters: COURSE_CHAPTERS.length,
};

export function getChapterById(id: string): ChapterData | undefined {
  return COURSE_CHAPTERS.find((c) => c.id === id);
}
