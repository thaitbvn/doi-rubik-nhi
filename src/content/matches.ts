// Lesson catalogue. Text here is what Tròn says: parents may edit it (keep each line ≤ 12 words).
import { buildLesson, STAGE_NAMES, type Lesson, type LessonVariant, type StageId } from '../engine';

/** 'dance' is a practice lesson: mini games, then the dance on the real cube. */
export type LessonKind = 'watch' | 'self' | 'final' | 'dance';

export interface LessonSpec {
  title: string;
  kind: LessonKind;
  intro: string;
  rounds: { variant: LessonVariant; seed: number }[];
}

export interface MatchSpec {
  id: number;
  name: string;
  goal: string;
  lessons: LessonSpec[];
}

const FINAL_INTRO = 'Ba đề liên tiếp, thắng là có cúp!';

export const MATCHES: MatchSpec[] = [
  {
    id: 1,
    name: STAGE_NAMES[1],
    goal: 'Con đã có bông hoa trắng chưa?',
    lessons: [
      { title: 'Làm quen', kind: 'watch', intro: 'Mình làm quen năm kiểu xoay nhé!', rounds: [{ variant: 'tour', seed: 1 }] },
      { title: 'Bông hoa đầu tiên', kind: 'watch', intro: 'Mình đưa bốn cạnh trắng lên làm bông hoa!', rounds: [{ variant: 'daisy-first', seed: 1 }] },
      { title: 'Cánh hoa ở tầng giữa', kind: 'watch', intro: 'Cạnh trắng trốn ở tầng giữa, mình đưa nó lên!', rounds: [{ variant: 'daisy-middle', seed: 1 }] },
      { title: 'Tự sút', kind: 'self', intro: 'Con tự làm bông hoa, quên thì bấm Gợi ý.', rounds: [{ variant: 'daisy-bottom', seed: 2 }] },
      {
        title: 'Trận chung kết',
        kind: 'final',
        intro: FINAL_INTRO,
        rounds: [
          { variant: 'daisy-top-flipped', seed: 3 },
          { variant: 'daisy-middle', seed: 4 },
          { variant: 'daisy-bottom', seed: 5 },
        ],
      },
    ],
  },
  {
    id: 2,
    name: STAGE_NAMES[2],
    goal: 'Con đã có dấu cộng trắng chưa?',
    lessons: [
      { title: 'Một cánh hoa', kind: 'watch', intro: 'Đưa một cánh hoa xuống làm dấu cộng trắng!', rounds: [{ variant: 'cross-1', seed: 1 }] },
      { title: 'Hai cánh hoa', kind: 'watch', intro: 'Lần này có hai cánh hoa cần đưa xuống.', rounds: [{ variant: 'cross-2', seed: 1 }] },
      { title: 'Tự sút', kind: 'self', intro: 'Con tự làm dấu cộng, quên thì bấm Gợi ý.', rounds: [{ variant: 'cross-2', seed: 2 }] },
      {
        title: 'Trận chung kết',
        kind: 'final',
        intro: FINAL_INTRO,
        rounds: [
          { variant: 'cross-4', seed: 1 },
          { variant: 'cross-2', seed: 3 },
          { variant: 'cross-2', seed: 4 },
        ],
      },
    ],
  },
  { id: 3, name: STAGE_NAMES[3], goal: 'Con đã xong tầng một chưa?', lessons: [] },
  { id: 4, name: STAGE_NAMES[4], goal: 'Con đã xong hai tầng chưa?', lessons: [] },
  { id: 5, name: STAGE_NAMES[5], goal: 'Con đã có dấu cộng vàng chưa?', lessons: [] },
  { id: 6, name: STAGE_NAMES[6], goal: 'Các cạnh vàng đã khớp màu chưa?', lessons: [] },
  { id: 7, name: STAGE_NAMES[7 as StageId], goal: 'Khối của con đã như mới chưa?', lessons: [] },
];

export function lessonsInMatch(m: number): number {
  return MATCHES.find(x => x.id === m)?.lessons.length ?? 0;
}

/** Engine lessons for one play; later plays use other seeds so finals change. */
export function buildRounds(spec: LessonSpec, plays: number): Lesson[] {
  return spec.rounds.map(r => buildLesson(r.variant, r.seed + plays * 1000));
}
