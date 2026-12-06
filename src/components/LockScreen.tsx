import React, { useEffect, useState } from 'react';
import { Delete, Heart, LockOpen } from 'lucide-react';

interface LockScreenProps {
  correctPin: string;
  hint: string;
  partner1: string;
  partner2: string;
  onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({
  correctPin,
  hint,
  partner1,
  partner2,
  onUnlock,
}) => {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);

  const handlePress = (d: string) => {
    if (digits.length >= correctPin.length) return;
    const next = digits + d;
    setDigits(next);
    setError('');

    if (next.length === correctPin.length) {
      if (next === correctPin) {
        window.setTimeout(() => onUnlock(), 220);
      } else {
        setShaking(true);
        setError('อุ๊ย รหัสยังไม่ถูกน้า ลองใหม่อีกทีนะคนเก่ง 🥺');
        window.setTimeout(() => {
          setShaking(false);
          setDigits('');
        }, 550);
      }
    }
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
    setError('');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handlePress(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="lock-screen">
      <div className={`lock-card ${shaking ? 'shake' : ''}`}>
        <div className="lock-badge">
          {digits === correctPin ? <LockOpen size={30} /> : <Heart size={30} fill="currentColor" />}
        </div>
        <h1 className="lock-title">
          {partner1} &amp; {partner2}
        </h1>
        <p className="lock-hint">{hint}</p>

        <div className="pin-dots" aria-label="PIN input">
          {Array.from({ length: correctPin.length }).map((_, i) => (
            <div key={i} className={`pin-dot ${i < digits.length ? 'filled' : ''}`}>
              {i < digits.length ? '💗' : ''}
            </div>
          ))}
        </div>

        <div className="pin-error">{error}</div>

        <div className="keypad">
          {keys.map((k) => (
            <button key={k} type="button" className="key-btn" onClick={() => handlePress(k)}>
              {k}
            </button>
          ))}
          <button type="button" className="key-btn action" onClick={() => setDigits('')}>
            ล้าง
          </button>
          <button type="button" className="key-btn" onClick={() => handlePress('0')}>
            0
          </button>
          <button
            type="button"
            className="key-btn action"
            onClick={handleBackspace}
            aria-label="Backspace"
          >
            <Delete size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
