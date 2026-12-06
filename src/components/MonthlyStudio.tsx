import React, { useState } from 'react';
import {
  Cloud,
  CloudDownload,
  CloudUpload,
  Download,
  Edit3,
  PlusCircle,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AppData, CoupleProfile, MonthlyChapter, PolaroidPhoto } from '../types';
import {
  CloudConfig,
  CloudProvider,
  isCloudConfigured,
  loadCloudData,
  saveCloudConfig,
  saveCloudData,
  uploadMediaOrDataUrl,
} from '../utils/cloudBackend';

interface MonthlyStudioProps {
  data: AppData;
  cloudConfig: CloudConfig;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  onCloudConfigChange: (cfg: CloudConfig) => void;
  onClose: () => void;
  onUpdateProfile: (profile: CoupleProfile) => void;
  onSaveChapter: (chapter: MonthlyChapter) => void;
  onDeleteChapter: (chapterId: string) => void;
  onImportData: (imported: AppData) => void;
  onResetData: () => void;
}

export const MonthlyStudio: React.FC<MonthlyStudioProps> = ({
  data,
  cloudConfig,
  syncStatus,
  onCloudConfigChange,
  onClose,
  onUpdateProfile,
  onSaveChapter,
  onDeleteChapter,
  onImportData,
  onResetData,
}) => {
  const [tab, setTab] = useState<'months' | 'profile' | 'cloud' | 'backup'>('months');

  // Profile state
  const [profile, setProfile] = useState<CoupleProfile>(data.profile);
  const [profileSaved, setProfileSaved] = useState(false);

  // Chapter form state (create or edit)
  const nextMonthNum =
    data.chapters.reduce((max, ch) => Math.max(max, ch.monthNumber), 0) + 1;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [monthNumber, setMonthNumber] = useState(nextMonthNum);
  const [title, setTitle] = useState('');
  const [moodEmoji, setMoodEmoji] = useState('💖');
  const [location, setLocation] = useState('');
  const [songNote, setSongNote] = useState('');
  const [letter, setLetter] = useState('');
  const [highlightsRaw, setHighlightsRaw] = useState('');
  const [unlockDate, setUnlockDate] = useState('');
  const [photos, setPhotos] = useState<PolaroidPhoto[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Cloud config state
  const [provider, setProvider] = useState<CloudProvider>(cloudConfig.provider);
  const [cfgFirebaseUrl, setCfgFirebaseUrl] = useState(cloudConfig.firebaseDbUrl);
  const [cfgUrl, setCfgUrl] = useState(cloudConfig.url);
  const [cfgKey, setCfgKey] = useState(cloudConfig.anonKey);
  const [cfgSpace, setCfgSpace] = useState(cloudConfig.spaceId || 'main');
  const [cloudMsg, setCloudMsg] = useState('');
  const [cloudBusy, setCloudBusy] = useState(false);

  const resetFormForNew = () => {
    setEditingId(null);
    setMonthNumber(nextMonthNum);
    setTitle('');
    setMoodEmoji('💖');
    setLocation('');
    setSongNote('');
    setLetter('');
    setHighlightsRaw('');
    setUnlockDate('');
    setPhotos([]);
  };

  const startEditChapter = (ch: MonthlyChapter) => {
    setEditingId(ch.id);
    setMonthNumber(ch.monthNumber);
    setTitle(ch.title);
    setMoodEmoji(ch.moodEmoji);
    setLocation(ch.location);
    setSongNote(ch.songNote);
    setLetter(ch.letter);
    setHighlightsRaw(ch.highlights.join('\n'));
    setUnlockDate(ch.unlockDate || '');
    setPhotos(ch.photos);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingPhoto(true);
    try {
      const uploaded: PolaroidPhoto[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadMediaOrDataUrl(cloudConfig, file, 'photos');
        uploaded.push({
          id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url,
          caption: file.name.replace(/\.[^.]+$/, ''),
          date: `เดือนที่ ${monthNumber}`,
          rotation: Number(((Math.random() - 0.5) * 6).toFixed(1)),
          sticker: moodEmoji,
          likes: 1,
        });
      }
      setPhotos((prev) => [...prev, ...uploaded]);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !letter.trim()) return;
    const chapter: MonthlyChapter = {
      id: editingId || `month-${monthNumber}-${Date.now()}`,
      monthNumber,
      title: title.trim(),
      dateLabel: `เดือนที่ ${monthNumber}`,
      moodEmoji: moodEmoji || '💖',
      location: location.trim() || 'ที่ไหนก็ได้ที่มีเธอ',
      songNote: songNote.trim() || 'เพลงหวานประจำเดือนนี้',
      letter: letter.trim(),
      highlights: highlightsRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      photos,
      unlockDate: unlockDate.trim() || undefined,
    };
    onSaveChapter(chapter);
    resetFormForNew();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(profile);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 1800);
  };

  const buildNextCloudConfig = (): CloudConfig => ({
    provider,
    firebaseDbUrl: cfgFirebaseUrl.trim().replace(/\/+$/, ''),
    url: cfgUrl.trim().replace(/\/+$/, ''),
    anonKey: cfgKey.trim(),
    spaceId: cfgSpace.trim() || 'main',
  });

  const handleConnectAndPush = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextCfg = buildNextCloudConfig();
    saveCloudConfig(nextCfg);
    onCloudConfigChange(nextCfg);

    if (!isCloudConfigured(nextCfg)) {
      setCloudMsg('สลับกลับเป็นโหมด Local เรียบร้อยแล้ว');
      return;
    }

    setCloudBusy(true);
    setCloudMsg(
      provider === 'firebase'
        ? 'กำลังเชื่อมต่อและบันทึกข้อมูลขึ้น Firebase...'
        : 'กำลังเชื่อมต่อและบันทึกข้อมูลขึ้น Supabase...'
    );
    const res = await saveCloudData(nextCfg, data);
    setCloudBusy(false);
    if (res.ok) {
      setCloudMsg(
        provider === 'firebase'
          ? '✅ เชื่อมต่อและบันทึกข้อมูลขึ้น Firebase เรียบร้อยแล้ว!'
          : '✅ เชื่อมต่อและบันทึกข้อมูลขึ้น Supabase สำเร็จแล้ว!'
      );
    } else {
      setCloudMsg(
        `❌ เชื่อมต่อไม่สำเร็จ: ${res.error || 'ตรวจสอบ URL / Rules ใน Firebase หรือ Supabase อีกครั้ง'}`
      );
    }
  };

  const handlePullFromCloud = async () => {
    const nextCfg = buildNextCloudConfig();
    if (!isCloudConfigured(nextCfg)) {
      setCloudMsg(
        provider === 'firebase'
          ? 'กรุณากรอก Firebase Realtime Database URL ก่อนครับ'
          : 'กรุณากรอก Supabase URL และ Anon Key ก่อนครับ'
      );
      return;
    }
    setCloudBusy(true);
    setCloudMsg('กำลังดึงข้อมูลล่าสุดจาก Cloud...');
    const res = await loadCloudData(nextCfg);
    setCloudBusy(false);
    if (res.data) {
      saveCloudConfig(nextCfg);
      onCloudConfigChange(nextCfg);
      onImportData(res.data);
      setCloudMsg('✅ ดึงข้อมูลล่าสุดจาก Cloud เรียบร้อยแล้ว!');
    } else {
      setCloudMsg(
        res.error
          ? `❌ ดึงข้อมูลไม่สำเร็จ: ${res.error}`
          : 'ยังไม่มีข้อมูลบน Cloud กด "เชื่อมต่อ & บันทึกขึ้น Cloud" เพื่ออัปโหลดครั้งแรกได้เลย'
      );
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `our-anniversary-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as AppData;
        if (parsed && parsed.profile && Array.isArray(parsed.chapters)) {
          onImportData(parsed);
          onClose();
        }
      } catch {
        alert('ไฟล์ JSON ไม่ถูกต้องครับ กรุณาตรวจสอบอีกครั้ง');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
              ✨ ระบบหลังบ้าน (Admin Studio)
            </h2>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
              สถานะการบันทึก:{' '}
              {syncStatus === 'synced'
                ? '☁️ ซิงก์กับ Supabase Cloud แล้ว'
                : syncStatus === 'syncing'
                  ? '⏳ กำลังบันทึกขึ้น Cloud...'
                  : syncStatus === 'error'
                    ? '⚠️ ซิงก์ Cloud ไม่สำเร็จ (บันทึกในเครื่องไว้แล้ว)'
                    : '💾 บันทึกในเครื่อง (Local Mode)'}
            </div>
          </div>
          <button type="button" className="icon-pill" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="nav-tabs" style={{ marginBottom: 20 }}>
          <button
            type="button"
            className={`nav-tab ${tab === 'months' ? 'active' : ''}`}
            onClick={() => setTab('months')}
          >
            <PlusCircle size={15} /> จัดการเดือน
          </button>
          <button
            type="button"
            className={`nav-tab ${tab === 'profile' ? 'active' : ''}`}
            onClick={() => setTab('profile')}
          >
            <Save size={15} /> คู่รัก &amp; PIN
          </button>
          <button
            type="button"
            className={`nav-tab ${tab === 'cloud' ? 'active' : ''}`}
            onClick={() => setTab('cloud')}
          >
            <Cloud size={15} /> หลังบ้าน Cloud
          </button>
          <button
            type="button"
            className={`nav-tab ${tab === 'backup' ? 'active' : ''}`}
            onClick={() => setTab('backup')}
          >
            <Download size={15} /> สำรองข้อมูล
          </button>
        </div>

        {tab === 'months' && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <div className="field-label" style={{ marginBottom: 8 }}>
                เดือนที่มีอยู่แล้ว ({data.chapters.length} เดือน) — แตะเพื่อแก้ไขหรือลบ
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 150, overflowY: 'auto' }}>
                {data.chapters.map((ch) => (
                  <div
                    key={ch.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '8px 12px',
                      borderRadius: 12,
                      background: editingId === ch.id ? 'var(--accent-soft)' : 'var(--surface)',
                      border: '1px solid var(--surface-border)',
                    }}
                  >
                    <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>
                      {ch.moodEmoji} {ch.dateLabel}: {ch.title}
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="icon-pill"
                        style={{ padding: '4px 9px', fontSize: '0.78rem' }}
                        onClick={() => startEditChapter(ch)}
                      >
                        <Edit3 size={13} /> แก้ไข
                      </button>
                      <button
                        type="button"
                        className="icon-pill"
                        style={{ padding: '4px 9px', fontSize: '0.78rem', color: '#e11d48' }}
                        onClick={() => {
                          if (window.confirm(`ลบ "${ch.dateLabel}: ${ch.title}" ใช่ไหม?`)) {
                            onDeleteChapter(ch.id);
                            if (editingId === ch.id) resetFormForNew();
                          }
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSaveChapter}
              style={{ borderTop: '1px dashed var(--surface-border)', paddingTop: 16 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <strong style={{ fontFamily: 'var(--font-display)' }}>
                  {editingId ? `✏️ กำลังแก้ไขเดือนที่ ${monthNumber}` : `➕ เพิ่มเดือนใหม่ (เดือนที่ ${monthNumber})`}
                </strong>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-soft"
                    style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                    onClick={resetFormForNew}
                  >
                    + สร้างเดือนใหม่แทน
                  </button>
                )}
              </div>

              <div className="row-2">
                <div className="field-group">
                  <label className="field-label">เดือนที่เท่าไหร่</label>
                  <input
                    type="number"
                    min={1}
                    className="input"
                    value={monthNumber}
                    onChange={(e) => setMonthNumber(Number(e.target.value))}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">อิโมจิประจำเดือน</label>
                  <input
                    className="input"
                    value={moodEmoji}
                    onChange={(e) => setMoodEmoji(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">ชื่อบทบันทึกประจำเดือน *</label>
                <input
                  className="input"
                  required
                  placeholder="เช่น เดือนที่ 4 ทริปทะเลครั้งแรกของเรา 🌊"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="row-2">
                <div className="field-group">
                  <label className="field-label">สถานที่ประทับใจ</label>
                  <input
                    className="input"
                    placeholder="เช่น บางแสน / คาเฟ่แถวบ้าน"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">เพลงประจำเดือนนี้</label>
                  <input
                    className="input"
                    placeholder="เช่น คู่ชีวิต — Cocktail"
                    value={songNote}
                    onChange={(e) => setSongNote(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">จดหมายรักถึงแฟน *</label>
                <textarea
                  className="textarea"
                  rows={4}
                  required
                  placeholder="เขียนความในใจของเดือนนี้ลงไปได้เลย..."
                  value={letter}
                  onChange={(e) => setLetter(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label">ไฮไลต์เดือนนี้ (ขึ้นบรรทัดใหม่ทีละข้อ)</label>
                <textarea
                  className="textarea"
                  rows={3}
                  placeholder={'กินปิ้งย่างด้วยกัน\nดูหนังรอบดึก\nถ่ายรูปคู่กันเยอะมาก'}
                  value={highlightsRaw}
                  onChange={(e) => setHighlightsRaw(e.target.value)}
                />
              </div>

              <div className="row-2">
                <div className="field-group">
                  <label className="field-label">ตั้งเวลาปลดล็อก Time Capsule (ไม่บังคับ)</label>
                  <input
                    type="date"
                    className="input"
                    value={unlockDate}
                    onChange={(e) => setUnlockDate(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">รูปโพลารอยด์ ({photos.length} รูป)</label>
                  <label className="btn btn-soft" style={{ width: '100%' }}>
                    <Upload size={15} /> {uploadingPhoto ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปคู่'}
                    <input type="file" accept="image/*" multiple hidden onChange={handlePhotoUpload} />
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
                <button type="button" className="btn btn-outline" onClick={onClose}>
                  ปิด
                </button>
                <button type="submit" className="btn btn-primary" disabled={uploadingPhoto}>
                  <Save size={16} /> {editingId ? 'บันทึกการแก้ไข' : `บันทึกเดือนที่ ${monthNumber}`}
                </button>
              </div>
            </form>
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile}>
            <div className="row-2">
              <div className="field-group">
                <label className="field-label">ชื่อเล่นคนแรก</label>
                <input
                  className="input"
                  value={profile.partner1}
                  onChange={(e) => setProfile({ ...profile, partner1: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">ชื่อเล่นคนที่สอง</label>
                <input
                  className="input"
                  value={profile.partner2}
                  onChange={(e) => setProfile({ ...profile, partner2: e.target.value })}
                />
              </div>
            </div>

            <div className="row-2">
              <div className="field-group">
                <label className="field-label">วันเริ่มต้นคบกัน</label>
                <input
                  type="date"
                  className="input"
                  value={profile.startDate}
                  onChange={(e) => setProfile({ ...profile, startDate: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">รหัส PIN เข้าเว็บ</label>
                <input
                  className="input"
                  maxLength={6}
                  value={profile.pin}
                  onChange={(e) =>
                    setProfile({ ...profile, pin: e.target.value.replace(/\D/g, '') })
                  }
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">คำใบ้หน้าจอล็อก</label>
              <input
                className="input"
                value={profile.pinHint}
                onChange={(e) => setProfile({ ...profile, pinHint: e.target.value })}
              />
            </div>

            <div className="field-group">
              <label className="field-label">ข้อความต้อนรับหน้าแรก</label>
              <textarea
                className="textarea"
                rows={2}
                value={profile.heroGreeting}
                onChange={(e) => setProfile({ ...profile, heroGreeting: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
              <span style={{ color: '#10b981', fontWeight: 600, fontSize: '0.88rem' }}>
                {profileSaved ? '✅ บันทึกข้อมูลเรียบร้อยแล้ว!' : ''}
              </span>
              <button type="submit" className="btn btn-primary">
                <Save size={16} /> บันทึกการตั้งค่า
              </button>
            </div>
          </form>
        )}

        {tab === 'cloud' && (
          <form onSubmit={handleConnectAndPush}>
            <div className="nav-tabs" style={{ marginBottom: 14 }}>
              <button
                type="button"
                className={`nav-tab ${provider === 'firebase' ? 'active' : ''}`}
                onClick={() => setProvider('firebase')}
              >
                🔥 Firebase (แนะนำ)
              </button>
              <button
                type="button"
                className={`nav-tab ${provider === 'supabase' ? 'active' : ''}`}
                onClick={() => setProvider('supabase')}
              >
                ⚡ Supabase
              </button>
            </div>

            {provider === 'firebase' ? (
              <>
                <p style={{ color: 'var(--text-muted)', marginTop: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>
                  เชื่อมต่อกับ <strong>Firebase Realtime Database (ฟรี ไม่ต้องผูกบัตร)</strong> — แค่วาง
                  Database URL ของโปรเจกต์ Firebase แล้วกดบันทึก ข้อมูลจะซิงก์ข้ามเครื่องทันทีครับ
                </p>
                <div className="field-group">
                  <label className="field-label">Firebase Realtime Database URL</label>
                  <input
                    className="input"
                    placeholder="https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app"
                    value={cfgFirebaseUrl}
                    onChange={(e) => setCfgFirebaseUrl(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <>
                <p style={{ color: 'var(--text-muted)', marginTop: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>
                  เชื่อมต่อกับ <strong>Supabase (ฟรี)</strong> (รัน <code>supabase/schema.sql</code> ก่อนใช้งาน)
                </p>
                <div className="field-group">
                  <label className="field-label">Supabase Project URL</label>
                  <input
                    className="input"
                    placeholder="https://xxxxxxxxxxxx.supabase.co"
                    value={cfgUrl}
                    onChange={(e) => setCfgUrl(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Supabase Anon Public Key</label>
                  <input
                    className="input"
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    value={cfgKey}
                    onChange={(e) => setCfgKey(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="field-group">
              <label className="field-label">Space ID (ค่าเริ่มต้น: main)</label>
              <input
                className="input"
                value={cfgSpace}
                onChange={(e) => setCfgSpace(e.target.value)}
              />
            </div>

            {cloudMsg && (
              <div className="jar-note" style={{ margin: '10px 0 14px', fontSize: '0.88rem' }}>
                {cloudMsg}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary" disabled={cloudBusy}>
                <CloudUpload size={16} /> เชื่อมต่อ &amp; บันทึกขึ้น Cloud
              </button>
              <button
                type="button"
                className="btn btn-soft"
                disabled={cloudBusy}
                onClick={handlePullFromCloud}
              >
                <CloudDownload size={16} /> ดึงข้อมูลจาก Cloud
              </button>
            </div>
          </form>
        )}

        {tab === 'backup' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
              ส่งออกข้อมูลทั้งหมดเป็นไฟล์ <code>.json</code> เพื่อเก็บสำรองไว้ทุกเดือน
              หรือนำเข้าไปเปิดในเครื่องอื่นได้ตลอดเวลาครับ
            </p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={handleExportJson}>
                <Download size={16} /> ดาวน์โหลดไฟล์สำรอง (.json)
              </button>

              <label className="btn btn-soft">
                <Upload size={16} /> นำเข้าไฟล์สำรอง (.json)
                <input type="file" accept="application/json" hidden onChange={handleImportJson} />
              </label>
            </div>

            <div style={{ borderTop: '1px dashed var(--surface-border)', paddingTop: 14, marginTop: 6 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  if (window.confirm('ต้องการรีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้นใช่ไหม?')) {
                    onResetData();
                    onClose();
                  }
                }}
              >
                <RotateCcw size={15} /> รีเซ็ตกลับเป็นข้อมูลตัวอย่างเริ่มต้น
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
