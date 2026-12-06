import React, { useEffect, useState } from 'react';
import { ThemeMode } from '../types';

interface FloatingEffectsProps {
  theme: ThemeMode;
}

interface Sparkle {
  id: number;
  x: number;
  y: number;
  char: string;
}

const PASTEL_ITEMS = ['🌸', '💗', '✨', '🌷', '💕', '🦋', '🍓'];
const STARRY_ITEMS = ['✨', '🌙', '⭐', '💜', '💫', '🌸', '💖'];

export const FloatingEffects: React.FC<FloatingEffectsProps> = ({ theme }) => {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const chars = theme === 'starry' ? ['✨', '💫', '💜', '💖'] : ['💗', '✨', '🌸', '💕'];
      const char = chars[Math.floor(Math.random() * chars.length)];
      const id = Date.now() + Math.random();
      setSparkles((prev) => [...prev.slice(-10), { id, x: e.clientX, y: e.clientY, char }]);
      window.setTimeout(() => {
        setSparkles((prev) => prev.filter((s) => s.id !== id));
      }, 900);
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [theme]);

  const items = theme === 'starry' ? STARRY_ITEMS : PASTEL_ITEMS;

  return (
    <>
      <div className="floating-layer" aria-hidden="true">
        {Array.from({ length: 16 }).map((_, idx) => {
          const left = ((idx * 17 + 7) % 94) + 3;
          const duration = 12 + (idx % 7) * 2.4;
          const delay = -(idx * 1.7);
          const size = 14 + (idx % 4) * 5;
          return (
            <span
              key={idx}
              className="float-item"
              style={{
                left: `${left}%`,
                fontSize: `${size}px`,
                animationDuration: `${duration}s`,
                animationDelay: `${delay}s`,
              }}
            >
              {items[idx % items.length]}
            </span>
          );
        })}
      </div>
      {sparkles.map((s) => (
        <span
          key={s.id}
          className="click-sparkle"
          style={{ left: s.x, top: s.y }}
          aria-hidden="true"
        >
          {s.char}
        </span>
      ))}
    </>
  );
};
