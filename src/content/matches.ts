// Lesson catalogue. Text here is what Tròn says: parents may edit it (keep each line ≤ 12 words).
import { buildLesson, STAGE_NAMES, type DanceId, type Lesson, type LessonVariant } from '../engine';

/** 'dance' is a practice lesson: mini games, then the dance on the real cube. */
export type LessonKind = 'watch' | 'self' | 'final' | 'dance';

export interface LessonSpec {
  title: string;
  kind: LessonKind;
  intro: string;
  /** `align`: the child first turns the cube or its top, as in a real solve. */
  rounds: { variant: LessonVariant; seed: number; align?: boolean }[];
}

export interface MatchSpec {
  id: number;
  name: string;
  goal: string;
  /** Dances this match teaches. */
  dances: DanceId[];
  lessons: LessonSpec[];
}

const FINAL_INTRO = 'Ba đề liên tiếp, thắng là có cúp!';

export const MATCHES: MatchSpec[] = [
  {
    id: 1,
    name: STAGE_NAMES[1],
    goal: 'Con đã có bông hoa trắng chưa?',
    dances: [],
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
    dances: [],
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
  {
    id: 3,
    name: STAGE_NAMES[3],
    goal: 'Con đã xong tầng một chưa?',
    dances: ['thangMay'],
    lessons: [
      { title: 'Góc trắng đầu tiên', kind: 'watch', intro: 'Góc trắng bị lạc, Thang máy đưa nó về!', rounds: [{ variant: 'corner-1', seed: 1 }] },
      { title: 'Tập điệu Thang máy', kind: 'dance', intro: 'Làm Thang máy sáu lần, khối tự về như mới!', rounds: [{ variant: 'cycle-thangMay', seed: 1 }] },
      { title: 'Góc trắng ngửa mặt', kind: 'watch', intro: 'Mặt trắng ngửa lên trời thì làm Thang máy ba lần.', rounds: [{ variant: 'corner-3', seed: 1 }] },
      { title: 'Tự sút', kind: 'self', intro: 'Con tự đưa góc trắng về, quên thì bấm Gợi ý.', rounds: [{ variant: 'corner-1', seed: 2, align: true }] },
      {
        title: 'Trận chung kết',
        kind: 'final',
        intro: FINAL_INTRO,
        rounds: [
          { variant: 'corner-two', seed: 3, align: true },
          { variant: 'corner-5', seed: 4, align: true },
          { variant: 'corner-stuck', seed: 5 },
        ],
      },
    ],
  },
  {
    id: 4,
    name: STAGE_NAMES[4],
    goal: 'Con đã xong hai tầng chưa?',
    dances: ['rePhai', 'reTrai'],
    lessons: [
      { title: 'Rẽ phải', kind: 'watch', intro: 'Cạnh này cần rẽ phải, mình đưa nó xuống!', rounds: [{ variant: 'edge-right', seed: 1 }] },
      { title: 'Rẽ trái', kind: 'watch', intro: 'Lần này rẽ trái, giống như soi gương.', rounds: [{ variant: 'edge-left', seed: 1 }] },
      {
        title: 'Tập điệu Rẽ',
        kind: 'dance',
        intro: 'Mình tập rẽ phải, rồi rẽ trái nhé!',
        rounds: [
          { variant: 'edge-right', seed: 2 },
          { variant: 'edge-left', seed: 2 },
        ],
      },
      { title: 'Tự sút', kind: 'self', intro: 'Con tự đưa cạnh xuống, quên thì bấm Gợi ý.', rounds: [{ variant: 'edge-any', seed: 2, align: true }] },
      {
        title: 'Trận chung kết',
        kind: 'final',
        intro: FINAL_INTRO,
        rounds: [
          { variant: 'edge-right', seed: 3, align: true },
          { variant: 'edge-left', seed: 4, align: true },
          { variant: 'edge-any', seed: 5, align: true },
        ],
      },
    ],
  },
  {
    id: 5,
    name: STAGE_NAMES[5],
    goal: 'Con đã có dấu cộng vàng chưa?',
    dances: ['thangMayKep'],
    lessons: [
      { title: 'Từ gạch ngang', kind: 'watch', intro: 'Có gạch vàng rồi, mình biến nó thành dấu cộng!', rounds: [{ variant: 'yellow-line', seed: 1 }] },
      {
        title: 'Tập điệu Thang máy kẹp',
        kind: 'dance',
        intro: 'Mặt trước kẹp hai đầu, Thang máy ở giữa.',
        rounds: [
          { variant: 'yellow-line', seed: 2 },
          { variant: 'yellow-line', seed: 3, align: true },
        ],
      },
      { title: 'Từ chữ L', kind: 'watch', intro: 'Có chữ L vàng, mình làm hai lần nhé!', rounds: [{ variant: 'yellow-l', seed: 1 }] },
      { title: 'Tự sút', kind: 'self', intro: 'Con tự làm dấu cộng vàng, quên thì bấm Gợi ý.', rounds: [{ variant: 'yellow-line', seed: 4, align: true }] },
      {
        title: 'Trận chung kết',
        kind: 'final',
        intro: FINAL_INTRO,
        rounds: [
          { variant: 'yellow-line', seed: 5, align: true },
          { variant: 'yellow-l', seed: 6, align: true },
          { variant: 'yellow-dot', seed: 7 },
        ],
      },
    ],
  },
  {
    id: 6,
    name: STAGE_NAMES[6],
    goal: 'Các cạnh vàng đã khớp màu chưa?',
    dances: ['xoayBong'],
    lessons: [
      { title: 'Cạnh vàng đầu tiên', kind: 'watch', intro: 'Cạnh vàng đứng nhầm chỗ, mình Xoáy bóng nhé!', rounds: [{ variant: 'sides-1', seed: 1 }] },
      {
        title: 'Tập điệu Xoáy bóng',
        kind: 'dance',
        intro: 'Mình tập Xoáy bóng hai lượt nhé!',
        rounds: [
          { variant: 'sides-1', seed: 2 },
          { variant: 'sides-1', seed: 3, align: true },
        ],
      },
      { title: 'Xoáy bóng hai lần', kind: 'watch', intro: 'Cạnh vàng này khó hơn, mình Xoáy bóng hai lần!', rounds: [{ variant: 'sides-2', seed: 1 }] },
      { title: 'Tự sút', kind: 'self', intro: 'Con tự xếp cạnh vàng, quên thì bấm Gợi ý.', rounds: [{ variant: 'sides-1', seed: 4, align: true }] },
      {
        title: 'Trận chung kết',
        kind: 'final',
        intro: FINAL_INTRO,
        rounds: [
          { variant: 'sides-1', seed: 5, align: true },
          { variant: 'sides-1', seed: 6, align: true },
          { variant: 'sides-2', seed: 7, align: true },
        ],
      },
    ],
  },
  {
    id: 7,
    name: STAGE_NAMES[7],
    goal: 'Khối của con đã như mới chưa?',
    dances: ['doiGoc'],
    lessons: [
      { title: 'Đổi góc', kind: 'watch', intro: 'Ba góc vàng đứng nhầm chỗ, mình Đổi góc nhé!', rounds: [{ variant: 'swap-1', seed: 1 }] },
      { title: 'Tập điệu Đổi góc', kind: 'dance', intro: 'Làm Đổi góc ba lần, khối tự về như mới!', rounds: [{ variant: 'cycle-doiGoc', seed: 1 }] },
      { title: 'Vặn góc vàng', kind: 'watch', intro: 'Góc đúng chỗ rồi, giờ vặn cho đúng màu!', rounds: [{ variant: 'twist', seed: 1 }] },
      { title: 'Tự sút', kind: 'self', intro: 'Con tự Đổi góc, quên thì bấm Gợi ý.', rounds: [{ variant: 'swap-1', seed: 2, align: true }] },
      {
        title: 'Trận chung kết',
        kind: 'final',
        intro: FINAL_INTRO,
        rounds: [
          { variant: 'swap-1', seed: 3, align: true },
          { variant: 'twist', seed: 4, align: true },
          { variant: 'swap-twist', seed: 5, align: true },
        ],
      },
    ],
  },
];

export function lessonsInMatch(m: number): number {
  return MATCHES.find(x => x.id === m)?.lessons.length ?? 0;
}

/** Engine lessons for one play; later plays use other seeds so finals change. */
export function buildRounds(spec: LessonSpec, plays: number): Lesson[] {
  return spec.rounds.map(r => buildLesson(r.variant, r.seed + plays * 1000, r.align));
}
