import React, { useState } from 'react';
import { BookHeart, Edit3, Heart, Lock, MapPin, Music2, Plus, Save, Sparkles, X } from 'lucide-react';
import { CoupleProfile, MonthlyChapter, PartnerSide } from '../types';

interface MonthlyTimelineProps {
  chapters: MonthlyChapter[];
  profile: CoupleProfile;
  currentSide: PartnerSide;
  onLikePhoto: (chapterId: string, photoId: string) => void;
  onUpdateChapterLetter: (chapterId: string, side: PartnerSide, text: string) => void;
  onOpenEditor: () => void;
}

function isLockedCapsule(chapter: MonthlyChapter): boolean {
  if (!chapter.unlockDate) return false;
  const today = new Date();
  const unlock = new Date(`${chapter.unlockDate}T00:00:00`);
  return today < unlock;
}

export const MonthlyTimeline: React.FC<MonthlyTimelineProps> = ({
  chapters,
  profile,
  currentSide,
  onLikePhoto,
  onUpdateChapterLetter,
  onOpenEditor,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [forceUnlockId, setForceUnlockId] = useState<string | null>(null);
  const [editingLetterSide, setEditingLetterSide] = useState<PartnerSide | null>(null);
  const [draftLetter, setDraftLetter] = useState('');

  const selected = chapters.find((c) => c.id === selectedId) || null;

  const openChapter = (ch: MonthlyChapter) => {
    setSelectedId(ch.id);
    setEnvelopeOpen(false);
    setEditingLetterSide(null);
  };

  const startEditSideLetter = (side: PartnerSide) => {
    if (!selected) return;
    setEditingLetterSide(side);
    setDraftLetter(side === 'partner1' ? selected.letter : selected.partnerLetter || '');
  };

  const saveSideLetter = () => {
    if (!selected || !editingLetterSide) return;
    onUpdateChapterLetter(selected.id, editingLetterSide, draftLetter.trim());
    setEditingLetterSide(null);
  };

  const selectedLocked =
    selected && isLockedCapsule(selected) && forceUnlockId !== selected.id;

  return (
    <section>
      <div className="section-head">
        <div>
          <h2 className="section-title">
            <BookHeart size={24} color="var(--accent)" />
            บันทึกความทรงจำรายเดือน (Monthly Chapters)
          </h2>
          <p className="section-desc">
            คลิกที่แต่ละเดือนเพื่อเปิดอ่านจดหมายของทั้งสองฝั่งและดูรูปโพลารอยด์ — เขียนตอบกันในแต่ละเดือนได้เลย!
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onOpenEditor}>
          <Plus size={17} /> เพิ่มเดือนใหม่
        </button>
      </div>

      <div className="chapters-grid">
        {chapters.map((ch) => {
          const locked = isLockedCapsule(ch) && forceUnlockId !== ch.id;
          return (
            <article
              key={ch.id}
              className={`chapter-card ${locked ? 'locked' : ''}`}
              onClick={() => openChapter(ch)}
            >
              <div className="chapter-top">
                <span className="month-badge">
                  {locked ? <Lock size={13} /> : <Sparkles size={13} />}
                  {ch.dateLabel}
                </span>
                <span className="chapter-emoji">{ch.moodEmoji}</span>
              </div>

              <h3 className="chapter-title">{ch.title}</h3>
              <p className="chapter-preview">
                {locked
                  ? `🔒 แคปซูลกาลเวลา — จะปลดล็อกวันที่ ${ch.unlockDate} (แตะเพื่อดูรายละเอียด)`
                  : ch.letter}
              </p>

              <div className="chapter-meta">
                <span>
                  <MapPin size={13} style={{ verticalAlign: -2 }} /> {ch.location}
                </span>
                <span>📸 {ch.photos.length} รูป</span>
                {ch.partnerLetter && <span>💌 มีตอบกลับจาก {profile.partner2}</span>}
              </div>
            </article>
          );
        })}
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelectedId(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
              <div>
                <span className="month-badge" style={{ marginBottom: 8 }}>
                  {selected.moodEmoji} {selected.dateLabel}
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', margin: '6px 0 4px' }}>
                  {selected.title}
                </h2>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <span>
                    <MapPin size={14} style={{ verticalAlign: -2 }} /> {selected.location}
                  </span>
                  {selected.songNote && (
                    <span>
                      <Music2 size={14} style={{ verticalAlign: -2 }} /> {selected.songNote}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="icon-pill"
                onClick={() => setSelectedId(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {selectedLocked ? (
              <div className="glass-card" style={{ textAlign: 'center', padding: 30 }}>
                <div style={{ fontSize: '3rem', marginBottom: 10 }}>🔒💌</div>
                <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 8px' }}>
                  Time Capsule รอวันครบรอบ!
                </h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
                  จดหมายฉบับนี้ตั้งเวลาเปิดไว้ในวันที่ <strong>{selected.unlockDate}</strong> น้าา
                </p>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => setForceUnlockId(selected.id)}
                >
                  แอบเปิดดูก่อนก็ได้น้า 🙈
                </button>
              </div>
            ) : (
              <>
                <div className="envelope-wrap" style={{ marginBottom: 22 }}>
                  <div className="envelope-box" style={{ maxWidth: '100%' }}>
                    {!envelopeOpen ? (
                      <div className="envelope-closed" onClick={() => setEnvelopeOpen(true)}>
                        <div className="wax-seal">💌</div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700 }}>
                          แตะที่ตราประทับเพื่อเปิดจดหมายรักของสองเรา
                        </div>
                        <div style={{ fontSize: '0.84rem', color: '#8b6577', marginTop: 4 }}>
                          ความในใจประจำ{selected.dateLabel} (ทั้งฝั่ง {profile.partner1} และฝั่ง {profile.partner2})
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {/* Partner 1 Letter */}
                        <div className="letter-paper">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <span style={{ fontWeight: 700, color: '#4f46e5' }}>
                              💙 จากฝั่งของเรา ({profile.partner1})
                            </span>
                            {currentSide === 'partner1' && editingLetterSide !== 'partner1' && (
                              <button
                                type="button"
                                className="icon-pill"
                                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                                onClick={() => startEditSideLetter('partner1')}
                              >
                                <Edit3 size={12} /> แก้ไข
                              </button>
                            )}
                          </div>
                          {editingLetterSide === 'partner1' ? (
                            <div>
                              <textarea
                                className="textarea"
                                rows={3}
                                value={draftLetter}
                                onChange={(e) => setDraftLetter(e.target.value)}
                                style={{ marginBottom: 8 }}
                              />
                              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-outline" style={{ padding: '6px 12px' }} onClick={() => setEditingLetterSide(null)}>
                                  ยกเลิก
                                </button>
                                <button type="button" className="btn btn-primary" style={{ padding: '6px 14px' }} onClick={saveSideLetter}>
                                  <Save size={14} /> บันทึก
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div>{selected.letter}</div>
                          )}
                        </div>

                        {/* Partner 2 Letter */}
                        <div className="letter-paper" style={{ borderColor: '#f06292', background: '#fff7fa' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <span style={{ fontWeight: 700, color: '#d81b60' }}>
                              💗 จากฝั่งของแฟน ({profile.partner2})
                            </span>
                            {editingLetterSide !== 'partner2' && (
                              <button
                                type="button"
                                className="icon-pill"
                                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                                onClick={() => startEditSideLetter('partner2')}
                              >
                                <Edit3 size={12} /> {selected.partnerLetter ? 'แก้ไข' : 'เขียนตอบเดือนนี้'}
                              </button>
                            )}
                          </div>
                          {editingLetterSide === 'partner2' ? (
                            <div>
                              <textarea
                                className="textarea"
                                rows={3}
                                placeholder={`เขียนความในใจของ ${profile.partner2} สำหรับ${selected.dateLabel} ตรงนี้ได้เลย...`}
                                value={draftLetter}
                                onChange={(e) => setDraftLetter(e.target.value)}
                                style={{ marginBottom: 8 }}
                              />
                              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-outline" style={{ padding: '6px 12px' }} onClick={() => setEditingLetterSide(null)}>
                                  ยกเลิก
                                </button>
                                <button type="button" className="btn btn-primary" style={{ padding: '6px 14px' }} onClick={saveSideLetter}>
                                  <Save size={14} /> บันทึก
                                </button>
                              </div>
                            </div>
                          ) : selected.partnerLetter ? (
                            <div>{selected.partnerLetter}</div>
                          ) : (
                            <div style={{ color: '#9d7486', fontStyle: 'italic', fontSize: '0.9rem' }}>
                              ยังไม่มีข้อความตอบกลับจาก {profile.partner2} — กดปุ่ม “เขียนตอบเดือนนี้” ด้านบนเพื่อเติมความในใจได้เลย 💌
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {selected.highlights.length > 0 && (
                  <div style={{ marginBottom: 22 }}>
                    <h4 style={{ fontFamily: 'var(--font-display)', margin: '0 0 10px' }}>
                      ✨ ไฮไลต์ความทรงจำเดือนนี้
                    </h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {selected.highlights.map((h, i) => (
                        <span
                          key={i}
                          style={{
                            padding: '7px 13px',
                            borderRadius: 999,
                            background: 'var(--accent-soft)',
                            color: 'var(--accent-deep)',
                            fontSize: '0.86rem',
                            fontWeight: 500,
                          }}
                        >
                          💗 {h}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selected.photos.length > 0 && (
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-display)', margin: '0 0 14px' }}>
                      📸 โพลารอยด์ประจำเดือน
                    </h4>
                    <div className="polaroid-grid">
                      {selected.photos.map((photo) => (
                        <div
                          key={photo.id}
                          className="polaroid-card"
                          style={{ transform: `rotate(${photo.rotation}deg)` }}
                        >
                          <img src={photo.url} alt={photo.caption} className="polaroid-img" />
                          <div className="polaroid-caption">{photo.caption}</div>
                          <div className="polaroid-footer">
                            <span>
                              {photo.sticker} {photo.date}
                            </span>
                            <button
                              type="button"
                              className="like-btn"
                              onClick={() => onLikePhoto(selected.id, photo.id)}
                            >
                              <Heart size={13} fill="currentColor" /> {photo.likes}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
