import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { emptyProgress, loadProgress, recordLesson, saveProgress, type Progress } from './progress';

interface ProgressApi {
  progress: Progress;
  finishLesson(match: number, lesson: number, stars: 1 | 2 | 3, isFinal: boolean): void;
  reset(): void;
}

const Ctx = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children, initial }: { children: ReactNode; initial?: Progress }) {
  const [progress, setProgress] = useState<Progress>(() => initial ?? loadProgress());
  useEffect(() => saveProgress(progress), [progress]);
  const finishLesson = useCallback(
    (match: number, lesson: number, stars: 1 | 2 | 3, isFinal: boolean) =>
      setProgress(p => recordLesson(p, match, lesson, stars, isFinal)),
    [],
  );
  const reset = useCallback(() => setProgress(emptyProgress()), []);
  const api = useMemo(() => ({ progress, finishLesson, reset }), [progress, finishLesson, reset]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressApi {
  const api = useContext(Ctx);
  if (!api) throw new Error('useProgress cần ProgressProvider');
  return api;
}
