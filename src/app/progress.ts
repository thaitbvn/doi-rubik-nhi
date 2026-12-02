export interface LessonRecord {
  stars: 0 | 1 | 2 | 3;
  plays: number;
}

export interface Progress {
  v: 1;
  lessons: Record<string, LessonRecord>;
  matchesWon: number[];
}

const KEY = 'drn.progress.v1';

export const lessonKey = (match: number, lesson: number) => `${match}-${lesson}`;

export function emptyProgress(): Progress {
  return { v: 1, lessons: {}, matchesWon: [] };
}

function defaultStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function isProgress(x: unknown): x is Progress {
  if (!x || typeof x !== 'object') return false;
  const p = x as Progress;
  return p.v === 1 && typeof p.lessons === 'object' && p.lessons !== null && Array.isArray(p.matchesWon);
}

export function loadProgress(storage: Storage | null = defaultStorage()): Progress {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return emptyProgress();
    const parsed: unknown = JSON.parse(raw);
    return isProgress(parsed) ? parsed : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress, storage: Storage | null = defaultStorage()): void {
  try {
    storage?.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage full or blocked: progress stays in memory for this visit.
  }
}

export function recordLesson(p: Progress, match: number, lesson: number, stars: 1 | 2 | 3, isFinal: boolean): Progress {
  const key = lessonKey(match, lesson);
  const old = p.lessons[key] ?? { stars: 0, plays: 0 };
  const best = Math.max(old.stars, stars) as LessonRecord['stars'];
  return {
    ...p,
    lessons: { ...p.lessons, [key]: { stars: best, plays: old.plays + 1 } },
    matchesWon: isFinal && !p.matchesWon.includes(match) ? [...p.matchesWon, match].sort((a, b) => a - b) : p.matchesWon,
  };
}

export function isUnlocked(p: Progress, match: number, lesson: number, lessonsInMatch: (m: number) => number): boolean {
  if (lesson < 0 || lesson >= lessonsInMatch(match)) return false;
  if (lesson > 0) return (p.lessons[lessonKey(match, lesson - 1)]?.stars ?? 0) > 0;
  return match === 1 || p.matchesWon.includes(match - 1);
}

export function totalStars(p: Progress): number {
  return Object.values(p.lessons).reduce((sum, r) => sum + r.stars, 0);
}

export function playsOf(p: Progress, match: number, lesson: number): number {
  return p.lessons[lessonKey(match, lesson)]?.plays ?? 0;
}
