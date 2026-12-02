import { describe, it, expect } from 'vitest';
import { emptyProgress, isUnlocked, loadProgress, recordLesson, saveProgress, totalStars } from './progress';

function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() { return m.size; },
    clear: () => m.clear(),
    getItem: k => m.get(k) ?? null,
    key: i => [...m.keys()][i] ?? null,
    removeItem: k => void m.delete(k),
    setItem: (k, v) => void m.set(k, v),
  };
}
const throwing = (): Storage => ({
  ...memoryStorage(),
  getItem: () => { throw new Error('blocked'); },
  setItem: () => { throw new Error('blocked'); },
});
const lessonsIn = (m: number) => (m === 1 ? 5 : m === 2 ? 4 : 0);

describe('progress persistence', () => {
  it('saves and loads', () => {
    const st = memoryStorage();
    const p = recordLesson(emptyProgress(), 1, 0, 3, false);
    saveProgress(p, st);
    expect(loadProgress(st)).toEqual(p);
  });
  it('falls back to empty progress on missing, corrupt, wrong-version or blocked storage', () => {
    const st = memoryStorage();
    expect(loadProgress(st)).toEqual(emptyProgress());
    st.setItem('drn.progress.v1', '{not json');
    expect(loadProgress(st)).toEqual(emptyProgress());
    st.setItem('drn.progress.v1', JSON.stringify({ v: 2, lessons: {}, matchesWon: [] }));
    expect(loadProgress(st)).toEqual(emptyProgress());
    expect(loadProgress(throwing())).toEqual(emptyProgress());
    expect(loadProgress(null)).toEqual(emptyProgress());
  });
  it('never throws when saving fails', () => {
    expect(() => saveProgress(emptyProgress(), throwing())).not.toThrow();
  });
});

describe('progress rules', () => {
  it('keeps the best stars and counts plays', () => {
    let p = recordLesson(emptyProgress(), 1, 2, 3, false);
    p = recordLesson(p, 1, 2, 1, false);
    expect(p.lessons['1-2']).toEqual({ stars: 3, plays: 2 });
    expect(totalStars(p)).toBe(3);
  });
  it('wins a match through its final lesson', () => {
    const p = recordLesson(emptyProgress(), 1, 4, 2, true);
    expect(p.matchesWon).toEqual([1]);
    expect(recordLesson(p, 1, 4, 3, true).matchesWon).toEqual([1]);
  });
  it('unlocks lessons in order and matches after a win', () => {
    let p = emptyProgress();
    expect(isUnlocked(p, 1, 0, lessonsIn)).toBe(true);
    expect(isUnlocked(p, 1, 1, lessonsIn)).toBe(false);
    p = recordLesson(p, 1, 0, 1, false);
    expect(isUnlocked(p, 1, 1, lessonsIn)).toBe(true);
    expect(isUnlocked(p, 2, 0, lessonsIn)).toBe(false);
    p = recordLesson(p, 1, 4, 1, true);
    expect(isUnlocked(p, 2, 0, lessonsIn)).toBe(true);
    p = recordLesson(p, 2, 3, 1, true);
    expect(isUnlocked(p, 3, 0, lessonsIn)).toBe(false);
  });
});
