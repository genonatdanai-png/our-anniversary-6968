import React, { useState } from 'react';
import { Gift, Heart, Lock, Send, Sparkles, Trash2 } from 'lucide-react';
import { CoupleProfile, PartnerSide, SideMessage, TwoSidesData } from '../types';

interface TwoSidesBoardProps {
  profile: CoupleProfile;
  currentSide: PartnerSide;
  onChangeSide: (side: PartnerSide) => void;
  twoSides: TwoSidesData;
  onUpdateMood: (side: PartnerSide, moodEmoji: string, moodText: string) => void;
  onSendHug: (fromSide: PartnerSide) => void;
  onAddMessage: (msg: Omit<SideMessage, 'id' | 'createdAt' | 'hearts' | 'opened'>) => void;
  onOpenSecret: (id: string) => void;
  onHeartMessage: (id: string) => void;
  onDeleteMessage: (id: string) => void;
}

const MOOD_EMOJIS = ['🥰', '💗', '🌷', '🥺', '😴', '🍲', '✨', '🤗'];

export const TwoSidesBoard: React.FC<TwoSidesBoardProps> = ({
  profile,
  currentSide,
  onChangeSide,
  twoSides,
  onUpdateMood,
  onSendHug,
  onAddMessage,
  onOpenSecret,
  onHeartMessage,
  onDeleteMessage,
}) => {
  const [moodEmoji, setMoodEmoji] = useState(twoSides.status[currentSide].moodEmoji);
  const [moodText, setMoodText] = useState(twoSides.status[currentSide].moodText);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [msgEmoji, setMsgEmoji] = useState('💌');
  const [isSecret, setIsSecret] = useState(false);

  const myName = currentSide === 'partner1' ? profile.partner1 : profile.partner2;
  const otherName = currentSide === 'partner1' ? profile.partner2 : profile.partner1;

  const handleSelectSide = (side: PartnerSide) => {
    onChangeSide(side);
    setMoodEmoji(twoSides.status[side].moodEmoji);
    setMoodText(twoSides.status[side].moodText);
  };

  const handleSaveMood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moodText.trim()) return;
    onUpdateMood(currentSide, moodEmoji, moodText.trim());
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddMessage({
      from: currentSide,
      moodEmoji: msgEmoji,
      title: title.trim() || `ข้อความจาก ${myName} ถึง ${otherName}`,
      content: content.trim(),
      isSecret,
    });
    setTitle('');
    setContent('');
    setIsSecret(false);
  };

  const p1Messages = twoSides.messages.filter((m) => m.from === 'partner1');
  const p2Messages = twoSides.messages.filter((m) => m.from === 'partner2');

  const renderColumn = (side: PartnerSide, messages: SideMessage[]) => {
    const senderName = side === 'partner1' ? profile.partner1 : profile.partner2;
    const receiverName = side === 'partner1' ? profile.partner2 : profile.partner1;
    const status = twoSides.status[side];
    const isMe = currentSide === side;
    const badgeColor = side === 'partner1' ? '#6366f1' : '#ec4899';
    const badgeBg = side === 'partner1' ? 'rgba(99, 102, 241, 0.14)' : 'rgba(236, 72, 153, 0.14)';

    return (
      <div className="glass-card side-column">
        <div className="side-header">
          <div>
            <span
              className="month-badge"
              style={{ background: badgeBg, color: badgeColor, marginBottom: 6 }}
            >
              {side === 'partner1' ? '💙 ฝั่งของเรา' : '💗 ฝั่งของแฟน'}
            </span>
            <h3 className="section-title" style={{ fontSize: '1.22rem' }}>
              จาก {senderName} ถึง {receiverName}
            </h3>
          </div>
          <button
            type="button"
            className="btn btn-soft"
            style={{ padding: '7px 13px', fontSize: '0.82rem' }}
            onClick={() => onSendHug(side)}
            title="ส่งกอดให้อีกฝ่าย"
          >
            🤗 ส่งกอด ({status.hugsSent})
          </button>
        </div>

        {/* Status Card */}
        <div className="status-bubble">
          <div style={{ fontSize: '1.9rem' }}>{status.moodEmoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: '0.93rem' }}>“{status.moodText}”</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
              อัปเดตล่าสุดโดย {senderName} • {status.updatedAt}
            </div>
          </div>
        </div>

        {/* Messages List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
          {messages.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 10px', fontSize: '0.9rem' }}>
              ยังไม่มีข้อความจาก {senderName} — ลองเขียนข้อความหวาน ๆ ด้านล่างดูสิ 💌
            </div>
          ) : (
            messages.map((m) => {
              const hiddenSecret = m.isSecret && !m.opened;
              return (
                <div key={m.id} className="side-msg-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.98rem' }}>
                      {m.moodEmoji} {m.title}
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {m.createdAt}
                    </span>
                  </div>

                  {hiddenSecret ? (
                    <button
                      type="button"
                      className="secret-reveal-box"
                      onClick={() => onOpenSecret(m.id)}
                    >
                      <Gift size={20} />
                      <span>🎁 ข้อความลับจาก {senderName} — แตะเพื่อแกะของขวัญ!</span>
                    </button>
                  ) : (
                    <p style={{ margin: '10px 0 12px', lineHeight: 1.7, fontSize: '0.93rem', whiteSpace: 'pre-line' }}>
                      {m.content}
                    </p>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="like-btn"
                      onClick={() => onHeartMessage(m.id)}
                    >
                      <Heart size={13} fill="currentColor" /> {m.hearts} รักเลย
                    </button>

                    {isMe && (
                      <button
                        type="button"
                        className="icon-pill"
                        style={{ padding: '4px 8px', fontSize: '0.75rem', color: '#e11d48' }}
                        onClick={() => onDeleteMessage(m.id)}
                        title="ลบข้อความนี้"
                      >
                        <Trash2 size={12} /> ลบ
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Identity Picker Banner */}
      <div className="glass-card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
              <Sparkles size={22} color="var(--accent)" />
              พื้นที่เขียนความในใจให้แก่กัน ({profile.partner1} ♥ {profile.partner2})
            </h2>
            <p className="section-desc">
              เลือกตัวตนของคุณด้านขวา เพื่ออัปเดตอารมณ์วันนี้และเขียนข้อความส่งให้กันได้เลย!
            </p>
          </div>

          <div className="side-switcher">
            <button
              type="button"
              className={`side-pill ${currentSide === 'partner1' ? 'active p1' : ''}`}
              onClick={() => handleSelectSide('partner1')}
            >
              💙 ฝั่งของเรา ({profile.partner1})
            </button>
            <button
              type="button"
              className={`side-pill ${currentSide === 'partner2' ? 'active p2' : ''}`}
              onClick={() => handleSelectSide('partner2')}
            >
              💗 ฝั่งของแฟน ({profile.partner2})
            </button>
          </div>
        </div>
      </div>

      {/* Composer for current side */}
      <div className="cute-grid">
        <form className="glass-card" onSubmit={handleSaveMood}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: 10 }}>
            💭 อัปเดตสถานะหัวใจของ “{myName}” วันนี้
          </h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {MOOD_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setMoodEmoji(em)}
                style={{
                  border: moodEmoji === em ? '2px solid var(--accent)' : '1px solid var(--surface-border)',
                  background: moodEmoji === em ? 'var(--accent-soft)' : 'var(--surface-strong)',
                  borderRadius: 12,
                  padding: '5px 9px',
                  fontSize: '1.15rem',
                  cursor: 'pointer',
                }}
              >
                {em}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              placeholder={`บอก ${otherName} หน่อยว่าตอนนี้รู้สึกยังไง...`}
              value={moodText}
              onChange={(e) => setMoodText(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
              อัปเดต
            </button>
          </div>
        </form>

        <form className="glass-card" onSubmit={handleSendMessage}>
          <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: 10 }}>
            💌 เขียนข้อความจาก “{myName}” ถึง “{otherName}”
          </h3>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <select
              className="select"
              style={{ width: 76 }}
              value={msgEmoji}
              onChange={(e) => setMsgEmoji(e.target.value)}
            >
              <option value="💌">💌</option>
              <option value="💖">💖</option>
              <option value="🎁">🎁</option>
              <option value="🌷">🌷</option>
              <option value="🧸">🧸</option>
              <option value="🌙">🌙</option>
            </select>
            <input
              className="input"
              placeholder="หัวข้อสั้น ๆ (ไม่ใส่ก็ได้)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <textarea
            className="textarea"
            rows={2}
            required
            placeholder={`เขียนความในใจถึง ${otherName} ตรงนี้เลย...`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{ marginBottom: 10 }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isSecret}
                onChange={(e) => setIsSecret(e.target.checked)}
              />
              <Lock size={14} color="var(--accent)" /> ห่อเป็นข้อความลับ (ให้ {otherName} กดแกะ)
            </label>
            <button type="submit" className="btn btn-primary">
              <Send size={15} /> ส่งให้ {otherName}
            </button>
          </div>
        </form>
      </div>

      {/* Dual Columns: Our Side vs Partner's Side */}
      <div className="cute-grid">
        {renderColumn('partner1', p1Messages)}
        {renderColumn('partner2', p2Messages)}
      </div>
    </section>
  );
};
