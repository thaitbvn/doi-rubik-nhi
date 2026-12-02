import { useState } from 'react';
import './gate.css';

interface Props {
  onPass(): void;
  numbers?: [number, number];
  title?: string;
}

const pick = () => 6 + Math.floor(Math.random() * 4);

/** A quick sum a 7-year-old is unlikely to solve, so only parents get through. */
export default function ParentGate({ onPass, numbers, title = 'Dành cho bố mẹ' }: Props) {
  const [[a, b]] = useState<[number, number]>(() => numbers ?? [pick(), pick()]);
  const [input, setInput] = useState('');
  const [wrong, setWrong] = useState(false);
  const submit = () => {
    if (Number(input) === a * b) onPass();
    else {
      setWrong(true);
      setInput('');
    }
  };
  return (
    <section className="gate" aria-label="Cổng bố mẹ">
      <h1 className="gate__title">{title}</h1>
      <p className="gate__q">{`${a} × ${b} = ?`}</p>
      <output className="gate__input" aria-live="polite">{input || ' '}</output>
      {wrong && <p className="gate__wrong">Chưa đúng, thử lại nhé.</p>}
      <div className="gate__pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
          <button key={d} type="button" className="gate__key" onClick={() => setInput(v => (v + d).slice(0, 3))}>{d}</button>
        ))}
        <button type="button" className="gate__key" aria-label="Xoá" onClick={() => setInput('')}>⌫</button>
        <button type="button" className="gate__key" onClick={() => setInput(v => (v + '0').slice(0, 3))}>0</button>
        <button type="button" className="gate__key gate__key--ok" onClick={submit}>Vào</button>
      </div>
    </section>
  );
}
