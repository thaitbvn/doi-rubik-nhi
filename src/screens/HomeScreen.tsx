import { navigate } from '../app/router';
import { useProgress } from '../app/ProgressContext';
import { unlockSpeech } from '../app/speech';
import BigButton from '../ui/BigButton';
import { IconCup, IconGear, IconPlay } from '../ui/icons';
import Tron from '../ui/Tron';
import './home.css';

export default function HomeScreen() {
  const { progress } = useProgress();
  const won = progress.matchesWon.length;
  const go = () => {
    unlockSpeech();
    navigate({ name: 'map' });
  };
  return (
    <main className="home pitch">
      <div className="home__chalk home__circle" aria-hidden="true" />
      <div className="home__chalk home__box" aria-hidden="true" />
      <div className="home__top">
        <div className="pill home__score">
          {Array.from({ length: Math.max(1, won) }, (_, i) => (
            <IconCup key={i} size={30} fill={won ? '#FFC531' : 'none'} stroke="#FFC531" />
          ))}
          <span>{`Đã thắng ${won}/7 trận`}</span>
        </div>
        <button type="button" className="pill home__parent" onClick={() => navigate({ name: 'parent' })}>
          <IconGear size={26} />
          Góc bố mẹ
        </button>
      </div>
      <div className="home__main">
        <div className="home__tron">
          <p className="bubble home__bubble">Chào con! Tròn sẽ dẫn con giải Rubik từng bước.</p>
          <Tron size={300} />
        </div>
        <div className="home__copy">
          <h1 className="home__title">Đội Rubik Nhí</h1>
          <p className="home__sub">7 trận đấu · 5 điệu nhảy · 1 khối Rubik</p>
          <BigButton className="home__go" onClick={go}>
            <IconPlay size={56} />
            Vào sân
          </BigButton>
          <p className="home__hint">Bấm Vào sân để nghe giọng Tròn.</p>
        </div>
      </div>
    </main>
  );
}
