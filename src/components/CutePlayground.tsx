import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Dices,
  Gift,
  HelpCircle,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { BucketItem, LoveCoupon, QuizQuestion } from '../types';

interface CutePlaygroundProps {
  loveNotes: string[];
  coupons: LoveCoupon[];
  bucketList: BucketItem[];
  dateIdeas: string[];
  quiz: QuizQuestion[];
  onAddLoveNote: (note: string) => void;
  onScratchCoupon: (id: string) => void;
  onRedeemCoupon: (id: string) => void;
  onToggleBucket: (id: string) => void;
  onAddBucket: (text: string) => void;
}

export const CutePlayground: React.FC<CutePlaygroundProps> = ({
  loveNotes,
  coupons,
  bucketList,
  dateIdeas,
  quiz,
  onAddLoveNote,
  onScratchCoupon,
  onRedeemCoupon,
  onToggleBucket,
  onAddBucket,
}) => {
  // Love Jar
  const [currentNote, setCurrentNote] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');

  // Date Roulette
  const [spinning, setSpinning] = useState(false);
  const [pickedDate, setPickedDate] = useState<string>('กดปุ่มด้านล่างเพื่อสุ่มเดทวันหยุดนี้! 🎀');

  // Bucket List
  const [newWish, setNewWish] = useState('');

  // Mini Quiz
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const drawNote = () => {
    if (loveNotes.length === 0) return;
    const picked = loveNotes[Math.floor(Math.random() * loveNotes.length)];
    setCurrentNote(picked);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    onAddLoveNote(newNote.trim());
    setCurrentNote(newNote.trim());
    setNewNote('');
  };

  const spinRoulette = () => {
    if (spinning || dateIdeas.length === 0) return;
    setSpinning(true);
    let ticks = 0;
    const timer = window.setInterval(() => {
      setPickedDate(dateIdeas[Math.floor(Math.random() * dateIdeas.length)]);
      ticks += 1;
      if (ticks >= 14) {
        window.clearInterval(timer);
        setSpinning(false);
      }
    }, 85);
  };

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWish.trim()) return;
    onAddBucket(newWish.trim());
    setNewWish('');
  };

  const currentQ = quiz[qIndex];

  const answerQuiz = (optIdx: number) => {
    if (selectedOpt !== null || !currentQ) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const nextQuiz = () => {
    if (qIndex + 1 < quiz.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    } else {
      setQuizDone(true);
    }
  };

  const resetQuiz = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setQuizDone(false);
  };

  const doneCount = bucketList.filter((b) => b.done).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Row 1: Love Jar + Date Roulette */}
      <div className="cute-grid">
        <div className="glass-card">
          <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: 6 }}>
            <Sparkles size={20} color="var(--accent)" />
            โหลเหตุผลที่รัก (Love Jar)
          </h3>
          <p className="section-desc">แตะที่โหลแก้วเพื่อสุ่มหยิบกระดาษโน้ตหวาน ๆ ({loveNotes.length} ใบ)</p>

          <div className="jar-stage">
            <div className="jar-visual" onClick={drawNote} role="button" tabIndex={0}>
              💌
            </div>
            <button type="button" className="btn btn-primary" onClick={drawNote}>
              สุ่มหยิบ 1 ใบ ✨
            </button>

            {currentNote && <div className="jar-note">“{currentNote}”</div>}
          </div>

          <form onSubmit={handleAddNote} style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <input
              className="input"
              placeholder="เขียนเหตุผลที่รักเพิ่มใส่โหล..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
            />
            <button type="submit" className="btn btn-soft">
              <Plus size={16} /> ใส่โหล
            </button>
          </form>
        </div>

        <div className="glass-card">
          <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: 6 }}>
            <Dices size={20} color="var(--accent)" />
            วงล้อสุ่มเดท (Date Roulette)
          </h3>
          <p className="section-desc">คิดไม่ออกว่าจะไปไหนหรือกินอะไรดี ให้วงล้อช่วยเลือกให้เลย!</p>

          <div className="roulette-result">{pickedDate}</div>

          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={spinRoulette}
              disabled={spinning}
            >
              <Dices size={17} /> {spinning ? 'กำลังสุ่ม...' : 'หมุนวงล้อเลย!'}
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {dateIdeas.map((idea, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '0.78rem',
                  padding: '5px 10px',
                  borderRadius: 999,
                  background: 'var(--surface-strong)',
                  border: '1px solid var(--surface-border)',
                }}
              >
                {idea}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Scratch-to-Reveal Love Coupons */}
      <div className="glass-card">
        <div className="section-head" style={{ marginBottom: 14 }}>
          <div>
            <h3 className="section-title" style={{ fontSize: '1.28rem' }}>
              <Gift size={21} color="var(--accent)" />
              คูปองตามใจแฟน (Scratch-to-Reveal Coupons)
            </h3>
            <p className="section-desc">แตะที่การ์ดสีชมพูเพื่อขูดเปิดคูปองลับ แล้วกดใช้สิทธิ์ได้เลย!</p>
          </div>
        </div>

        <div className="coupon-grid">
          {coupons.map((c) => (
            <div key={c.id} className="coupon-card">
              <div style={{ fontSize: '2rem', marginBottom: 6 }}>{c.emoji}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: 6 }}>
                {c.title}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 14 }}>
                {c.description}
              </div>

              <button
                type="button"
                className={`btn ${c.redeemed ? 'btn-outline' : 'btn-soft'}`}
                style={{ width: '100%', fontSize: '0.82rem' }}
                onClick={() => onRedeemCoupon(c.id)}
              >
                {c.redeemed ? '✅ ใช้สิทธิ์แล้ว (แตะเพื่อรีเซ็ต)' : '🎟️ กดใช้คูปองนี้'}
              </button>

              {!c.scratched && (
                <div
                  className="coupon-cover"
                  onClick={() => onScratchCoupon(c.id)}
                  role="button"
                  tabIndex={0}
                >
                  <span style={{ fontSize: '1.7rem' }}>🎁</span>
                  <span>แตะเพื่อขูดเปิดคูปอง!</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Row 3: Bucket List + Mini Love Quiz */}
      <div className="cute-grid">
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="section-title" style={{ fontSize: '1.25rem' }}>
              🌈 Couple Bucket List
            </h3>
            <span className="month-badge">
              สำเร็จแล้ว {doneCount}/{bucketList.length}
            </span>
          </div>
          <p className="section-desc">สิ่งที่เราอยากทำด้วยกันทั้งหมด ค่อย ๆ ติ๊กให้ครบทุกข้อเลยนะ</p>

          <form onSubmit={handleAddWish} style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <input
              className="input"
              placeholder="เพิ่มสิ่งที่อยากทำด้วยกัน..."
              value={newWish}
              onChange={(e) => setNewWish(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
            </button>
          </form>

          <div className="bucket-list">
            {bucketList.map((item) => (
              <div
                key={item.id}
                className={`bucket-item ${item.done ? 'done' : ''}`}
                onClick={() => onToggleBucket(item.id)}
              >
                {item.done ? (
                  <CheckCircle2 size={20} color="#10b981" />
                ) : (
                  <Circle size={20} color="var(--accent)" />
                )}
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card">
          <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: 6 }}>
            <HelpCircle size={20} color="var(--accent)" />
            Mini Love Quiz ทายใจสองเรา
          </h3>

          {quizDone ? (
            <div style={{ textAlign: 'center', padding: '26px 10px' }}>
              <div style={{ fontSize: '3.2rem', marginBottom: 10 }}>🎉💖</div>
              <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: '0 0 8px' }}>
                ได้คะแนน {score} / {quiz.length} !
              </h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
                {score === quiz.length
                  ? 'เก่งมากกก! รู้ใจกันที่สุดในโลกเลย รับรางวัลกอดแน่น ๆ 10 ที 🧸💕'
                  : 'น่ารักมากเลย! เดี๋ยวเราค่อย ๆ เรียนรู้กันไปเรื่อย ๆ ทุกเดือนนะ 🌷'}
              </p>
              <button type="button" className="btn btn-primary" onClick={resetQuiz}>
                <RotateCcw size={16} /> เล่นอีกครั้ง
              </button>
            </div>
          ) : (
            currentQ && (
              <div>
                <div className="month-badge" style={{ marginBottom: 12 }}>
                  ข้อที่ {qIndex + 1} / {quiz.length}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', fontWeight: 600 }}>
                  {currentQ.question}
                </div>

                <div className="quiz-options">
                  {currentQ.options.map((opt, idx) => {
                    let cls = 'quiz-opt';
                    if (selectedOpt !== null) {
                      if (idx === currentQ.correctIndex) cls += ' correct';
                      else if (idx === selectedOpt) cls += ' wrong';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={cls}
                        onClick={() => answerQuiz(idx)}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {selectedOpt !== null && (
                  <div style={{ marginTop: 16 }}>
                    <div className="jar-note" style={{ margin: '0 0 12px' }}>
                      {selectedOpt === currentQ.correctIndex
                        ? currentQ.sweetFeedback
                        : 'เกือบถูกแล้วน้า แต่ไม่เป็นไร รักเหมือนเดิม 💗'}
                    </div>
                    <button type="button" className="btn btn-primary" onClick={nextQuiz}>
                      {qIndex + 1 < quiz.length ? 'ข้อถัดไป →' : 'ดูผลคะแนน ✨'}
                    </button>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
