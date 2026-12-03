import { useState } from 'react';
import { useProgress } from '../app/ProgressContext';
import { playsOf } from '../app/progress';
import { loadTicket } from '../app/rescueTicket';
import { MATCHES } from '../content/matches';
import PlayerHead from '../ui/PlayerHead';
import LessonScreen from './LessonScreen';
import OrderGame from './OrderGame';
import PenaltyGame from './PenaltyGame';
import './games.css';

interface Props {
  match: number;
  lesson: number;
}

/** "Tập điệu": one Xếp đội hình per dance, Sút penalty, then the dance on the real cube (which gives the stars). */
export default function DanceScreen({ match, lesson }: Props) {
  const { progress } = useProgress();
  const m = MATCHES.find(x => x.id === match)!;
  const { dances } = m;
  const [part, setPart] = useState(() => {
    const t = loadTicket();
    // Back from Cứu bóng: the child was already on the real cube.
    return t?.rescued && t.match === match && t.lesson === lesson ? dances.length + 1 : 0;
  });
  if (part > dances.length) return <LessonScreen match={match} lesson={lesson} />;

  const shared = {
    seed: match * 100 + part + playsOf(progress, match, lesson) * 1000,
    header: (
      <PlayerHead
        title={`Trận ${m.id} · ${m.name}`}
        sub={`Bài ${lesson + 1} · ${m.lessons[lesson].title}`}
        chip={part < dances.length ? 'Xếp đội hình' : 'Sút penalty'}
      />
    ),
    onDone: () => setPart(part + 1),
  };
  return part < dances.length ? <OrderGame key={part} dance={dances[part]} {...shared} /> : <PenaltyGame dances={dances} {...shared} />;
}
