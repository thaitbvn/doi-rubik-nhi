import { useState } from 'react';
import { useProgress } from '../app/ProgressContext';
import { clearTicket } from '../app/rescueTicket';
import { navigate } from '../app/router';
import { hasVietnameseVoice, isMuted, setMuted } from '../app/speech';
import { IconBack } from '../ui/icons';
import ParentGate from '../ui/ParentGate';
import './parent.css';

export default function ParentScreen({ gateNumbers }: { gateNumbers?: [number, number] }) {
  const { reset } = useProgress();
  const [open, setOpen] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [confirming, setConfirming] = useState(false);
  const [erased, setErased] = useState(false);

  const header = (
    <header className="player-head">
      <div className="player-head__left">
        <button type="button" className="round-btn" aria-label="Về màn hình của bé" onClick={() => navigate({ name: 'home' })}>
          <IconBack />
        </button>
        <h1 className="player-head__title">Góc bố mẹ</h1>
      </div>
    </header>
  );

  if (!open) {
    return (
      <div className="parent parent--gate">
        {header}
        <ParentGate numbers={gateNumbers} onPass={() => setOpen(true)} />
      </div>
    );
  }

  const toggleVoice = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };
  const erase = () => {
    if (!confirming) return setConfirming(true);
    reset();
    setConfirming(false);
    setErased(true);
  };

  return (
    <div className="parent">
      {header}
      <main className="parent__main">
        <section className="parent__card">
          <h2 className="parent__title">Cứu bóng</h2>
          <p>Khi khối của bé bị rối, tô màu khối thật lên màn hình, Tròn sẽ chỉ cách đưa về như mới.</p>
          <button type="button" className="parent__btn parent__btn--go" onClick={() => { clearTicket(); navigate({ name: 'rescue' }); }}>
            Cứu bóng
          </button>
        </section>
        <section className="parent__card">
          <h2 className="parent__title">Giọng đọc</h2>
          <div className="parent__row">
            <span id="voice-label">Giọng đọc của Tròn</span>
            <button type="button" role="switch" aria-checked={!muted} aria-labelledby="voice-label" className={`parent__switch${muted ? '' : ' parent__switch--on'}`} onClick={toggleVoice}>
              <span aria-hidden="true" />
            </button>
          </div>
          {!hasVietnameseVoice() && (
            <p className="parent__tip">
              Không nghe giọng tiếng Việt? Trên iPad vào Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Việt và tải giọng Linh.
            </p>
          )}
        </section>
        <section className="parent__card">
          <h2 className="parent__title">Tiến độ</h2>
          <p>{erased ? 'Đã xoá tiến độ. Bé sẽ học lại từ Trận 1.' : 'Xoá toàn bộ sao, cúp và bài đã học trên iPad này.'}</p>
          <button type="button" className="parent__btn parent__btn--danger" onClick={erase}>
            {confirming ? 'Bấm lần nữa để xoá' : 'Xoá tiến độ'}
          </button>
          <p className="parent__note">Các phần khác của Góc bố mẹ sẽ có ở bản sau.</p>
        </section>
      </main>
    </div>
  );
}
