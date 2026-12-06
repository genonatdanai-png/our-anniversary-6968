import React, { useEffect, useState } from 'react';
import { CalendarHeart, Sparkles } from 'lucide-react';
import { CoupleProfile } from '../types';

interface LoveCounterProps {
  profile: CoupleProfile;
}

interface DurationParts {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
  daysToNextMensiversary: number;
  nextMonthNumber: number;
  monthProgressPct: number;
}

function computeDuration(startStr: string, now: Date): DurationParts {
  const start = new Date(`${startStr}T00:00:00`);
  if (Number.isNaN(start.getTime()) || now < start) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
      daysToNextMensiversary: 30,
      nextMonthNumber: 1,
      monthProgressPct: 0,
    };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonthEnd.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalMs = now.getTime() - start.getTime();
  const totalDays = Math.floor(totalMs / (1000 * 60 * 60 * 24));
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  const totalCompletedMonths = years * 12 + months;
  const nextMonthNumber = totalCompletedMonths + 1;

  const anchorDay = start.getDate();
  const lastMensiversary = new Date(
    start.getFullYear(),
    start.getMonth() + totalCompletedMonths,
    anchorDay
  );
  const nextMensiversary = new Date(
    start.getFullYear(),
    start.getMonth() + totalCompletedMonths + 1,
    anchorDay
  );

  const spanMs = Math.max(1, nextMensiversary.getTime() - lastMensiversary.getTime());
  const elapsedMs = Math.max(0, now.getTime() - lastMensiversary.getTime());
  const monthProgressPct = Math.min(100, Math.round((elapsedMs / spanMs) * 100));
  const daysToNextMensiversary = Math.max(
    0,
    Math.ceil((nextMensiversary.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  );

  return {
    years,
    months,
    days,
    hours,
    minutes,
    seconds,
    totalDays,
    daysToNextMensiversary,
    nextMonthNumber,
    monthProgressPct,
  };
}

export const LoveCounter: React.FC<LoveCounterProps> = ({ profile }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const d = computeDuration(profile.startDate, now);

  return (
    <section className="glass-card hero-card">
      <div className="couple-pill">
        <CalendarHeart size={16} />
        <span>ตั้งแต่ {profile.startDate} • อยู่ด้วยกันมาแล้ว {d.totalDays.toLocaleString()} วัน</span>
      </div>

      <h1 className="hero-names">
        {profile.partner1} <span style={{ color: 'var(--accent)' }}>♥</span> {profile.partner2}
      </h1>
      <p className="hero-sub">{profile.heroGreeting}</p>

      <div className="counter-grid">
        {d.years > 0 && (
          <div className="counter-box">
            <div className="counter-num">{d.years}</div>
            <div className="counter-label">ปี</div>
          </div>
        )}
        <div className="counter-box">
          <div className="counter-num">{d.months}</div>
          <div className="counter-label">เดือน</div>
        </div>
        <div className="counter-box">
          <div className="counter-num">{d.days}</div>
          <div className="counter-label">วัน</div>
        </div>
        <div className="counter-box">
          <div className="counter-num">{String(d.hours).padStart(2, '0')}</div>
          <div className="counter-label">ชั่วโมง</div>
        </div>
        <div className="counter-box">
          <div className="counter-num">{String(d.minutes).padStart(2, '0')}</div>
          <div className="counter-label">นาที</div>
        </div>
        <div className="counter-box">
          <div className="counter-num">{String(d.seconds).padStart(2, '0')}</div>
          <div className="counter-label">วินาที</div>
        </div>
      </div>

      <div className="next-progress">
        <div className="progress-header">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={15} color="var(--accent)" />
            นับถอยหลังครบรอบเดือนที่ {d.nextMonthNumber}
          </span>
          <span>
            {d.daysToNextMensiversary === 0
              ? '🎉 สุขสันต์วันครบรอบวันนี้!'
              : `อีก ${d.daysToNextMensiversary} วัน (${d.monthProgressPct}%)`}
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${d.monthProgressPct}%` }} />
        </div>
      </div>
    </section>
  );
};
