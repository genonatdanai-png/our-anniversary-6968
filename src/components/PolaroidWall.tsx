import React, { useState } from 'react';
import { Camera, Heart, Upload } from 'lucide-react';
import { MonthlyChapter, PolaroidPhoto } from '../types';
import { CloudConfig, uploadMediaOrDataUrl } from '../utils/cloudBackend';

interface PolaroidWallProps {
  chapters: MonthlyChapter[];
  cloudConfig: CloudConfig;
  onLikePhoto: (chapterId: string, photoId: string) => void;
  onAddPhotoToChapter: (chapterId: string, photo: PolaroidPhoto) => void;
}

const STICKERS = ['💗', '✨', '🍓', '🦋', '🌷', '🧸', '🎀', '🌙'];

export const PolaroidWall: React.FC<PolaroidWallProps> = ({
  chapters,
  cloudConfig,
  onLikePhoto,
  onAddPhotoToChapter,
}) => {
  const [targetChapterId, setTargetChapterId] = useState(chapters[chapters.length - 1]?.id || '');
  const [caption, setCaption] = useState('');
  const [sticker, setSticker] = useState('💗');
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);

  const allPhotos = chapters.flatMap((ch) =>
    ch.photos.map((p) => ({ ...p, chapterId: ch.id, chapterLabel: ch.dateLabel }))
  );

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetChapterId) return;
    setUploading(true);
    try {
      const url = await uploadMediaOrDataUrl(cloudConfig, file, 'photos');
      const rotation = Number(((Math.random() - 0.5) * 6).toFixed(1));
      const newPhoto: PolaroidPhoto = {
        id: `photo-${Date.now()}`,
        url,
        caption: caption.trim() || 'ความทรงจำสุดพิเศษของเรา 💕',
        date: new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }),
        rotation,
        sticker,
        likes: 1,
      };
      onAddPhotoToChapter(targetChapterId, newPhoto);
      setCaption('');
      setShowUpload(false);
    } finally {
      setUploading(false);
    }
  };

  return (
    <section>
      <div className="section-head">
        <div>
          <h2 className="section-title">
            <Camera size={24} color="var(--accent)" />
            ผนังรูปโพลารอยด์ (Polaroid Memory Wall)
          </h2>
          <p className="section-desc">
            รวมทุกช็อตประทับใจของเราสองคน กดหัวใจให้รูปโปรด หรืออัปโหลดรูปใหม่แปะบนผนังได้เลย
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowUpload((s) => !s)}>
          <Upload size={16} /> แปะรูปโพลารอยด์ใหม่
        </button>
      </div>

      {showUpload && (
        <div className="glass-card" style={{ marginBottom: 24 }}>
          <div className="row-2">
            <div className="field-group">
              <label className="field-label">เลือกเดือนที่จะเก็บรูป</label>
              <select
                className="select"
                value={targetChapterId}
                onChange={(e) => setTargetChapterId(e.target.value)}
              >
                {chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.dateLabel} — {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="field-group">
              <label className="field-label">แคปชันใต้รูป</label>
              <input
                className="input"
                placeholder="เช่น วันที่ไปกินไอติมด้วยกัน 🍦"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span className="field-label" style={{ marginRight: 4 }}>สติกเกอร์:</span>
              {STICKERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSticker(st)}
                  style={{
                    border: sticker === st ? '2px solid var(--accent)' : '1px solid var(--surface-border)',
                    background: sticker === st ? 'var(--accent-soft)' : 'var(--surface-strong)',
                    borderRadius: 10,
                    padding: '4px 8px',
                    cursor: 'pointer',
                    fontSize: '1.1rem',
                  }}
                >
                  {st}
                </button>
              ))}
            </div>

            <label className="btn btn-primary">
              <Upload size={16} /> {uploading ? 'กำลังอัปโหลด...' : 'เลือกรูปจากเครื่อง'}
              <input type="file" accept="image/*" hidden onChange={handleFile} />
            </label>
          </div>
        </div>
      )}

      <div className="polaroid-grid">
        {allPhotos.map((photo) => (
          <div
            key={photo.id}
            className="polaroid-card"
            style={{ transform: `rotate(${photo.rotation}deg)` }}
          >
            <img src={photo.url} alt={photo.caption} className="polaroid-img" />
            <div className="polaroid-caption">{photo.caption}</div>
            <div className="polaroid-footer">
              <span>
                {photo.sticker} {photo.chapterLabel}
              </span>
              <button
                type="button"
                className="like-btn"
                onClick={() => onLikePhoto(photo.chapterId, photo.id)}
              >
                <Heart size={13} fill="currentColor" /> {photo.likes}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
