import React, { useEffect, useRef, useState } from 'react';
import {
  BookHeart,
  Camera,
  Cloud,
  Heart,
  Lock,
  MessageCircleHeart,
  Moon,
  Settings2,
  Sparkles,
  Sun,
} from 'lucide-react';
import { DEFAULT_APP_DATA } from './data/defaultData';
import {
  AppData,
  CoupleProfile,
  CustomTrack,
  MonthlyChapter,
  PartnerSide,
  PolaroidPhoto,
  SideMessage,
  TwoSidesData,
} from './types';
import { FloatingEffects } from './components/FloatingEffects';
import { LockScreen } from './components/LockScreen';
import { LoveCounter } from './components/LoveCounter';
import { MonthlyTimeline } from './components/MonthlyTimeline';
import { PolaroidWall } from './components/PolaroidWall';
import { CutePlayground } from './components/CutePlayground';
import { TwoSidesBoard } from './components/TwoSidesBoard';
import { MusicPlayer } from './components/MusicPlayer';
import { MonthlyStudio } from './components/MonthlyStudio';
import {
  CloudConfig,
  getCloudConfig,
  isCloudConfigured,
  loadCloudData,
  saveCloudData,
} from './utils/cloudBackend';

const STORAGE_KEY = 'our-anniversary-story-v1';
const SIDE_KEY = 'our-anniversary-current-side';

function ensureTwoSides(raw?: TwoSidesData): TwoSidesData {
  if (raw && raw.status && Array.isArray(raw.messages)) return raw;
  return DEFAULT_APP_DATA.twoSides!;
}

function loadInitialData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppData;
      if (parsed && parsed.profile && Array.isArray(parsed.chapters)) {
        return { ...parsed, twoSides: ensureTwoSides(parsed.twoSides) };
      }
    }
  } catch {
    // ignore storage parse error
  }
  return DEFAULT_APP_DATA;
}

function loadInitialSide(): PartnerSide {
  try {
    const v = localStorage.getItem(SIDE_KEY);
    if (v === 'partner2') return 'partner2';
  } catch {
    // ignore
  }
  return 'partner1';
}

export const App: React.FC = () => {
  const [data, setData] = useState<AppData>(loadInitialData);
  const [unlocked, setUnlocked] = useState(false);
  const [currentSide, setCurrentSide] = useState<PartnerSide>(loadInitialSide);
  const [activeTab, setActiveTab] = useState<'timeline' | 'twosides' | 'polaroids' | 'cute'>('timeline');
  const [studioOpen, setStudioOpen] = useState(false);
  const [cloudConfig, setCloudConfig] = useState<CloudConfig>(() => getCloudConfig());
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>(() =>
    isCloudConfigured(getCloudConfig()) ? 'syncing' : 'local'
  );
  const skipNextCloudPush = useRef(false);
  const didInitialHydrate = useRef(false);

  const handleChangeSide = (side: PartnerSide) => {
    setCurrentSide(side);
    try {
      localStorage.setItem(SIDE_KEY, side);
    } catch {
      // ignore
    }
  };

  // Pull latest data from Cloud (Firebase / Supabase) on load when configured
  useEffect(() => {
    if (!isCloudConfigured(cloudConfig)) {
      setSyncStatus('local');
      didInitialHydrate.current = true;
      return;
    }

    let cancelled = false;
    setSyncStatus('syncing');
    loadCloudData(cloudConfig).then((res) => {
      if (cancelled) return;
      didInitialHydrate.current = true;
      if (res.data) {
        skipNextCloudPush.current = true;
        setData({ ...res.data, twoSides: ensureTwoSides(res.data.twoSides) });
        setSyncStatus('synced');
      } else if (res.error) {
        setSyncStatus('error');
      } else {
        setSyncStatus('synced');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [cloudConfig]);

  // Persist to localStorage & auto-sync to Cloud (debounced)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota error
    }

    if (!isCloudConfigured(cloudConfig) || !didInitialHydrate.current) return;
    if (skipNextCloudPush.current) {
      skipNextCloudPush.current = false;
      return;
    }

    setSyncStatus('syncing');
    const timer = window.setTimeout(async () => {
      const res = await saveCloudData(cloudConfig, data);
      setSyncStatus(res.ok ? 'synced' : 'error');
    }, 850);

    return () => window.clearTimeout(timer);
  }, [data, cloudConfig]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', data.profile.theme);
  }, [data.profile.theme]);

  const toggleTheme = () => {
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        theme: prev.profile.theme === 'pastel' ? 'starry' : 'pastel',
      },
    }));
  };

  const handleLikePhoto = (chapterId: string, photoId: string) => {
    setData((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              photos: ch.photos.map((p) =>
                p.id === photoId ? { ...p, likes: p.likes + 1 } : p
              ),
            }
      ),
    }));
  };

  const handleUpdateChapterLetter = (chapterId: string, side: PartnerSide, text: string) => {
    setData((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch) => {
        if (ch.id !== chapterId) return ch;
        return side === 'partner1' ? { ...ch, letter: text } : { ...ch, partnerLetter: text };
      }),
    }));
  };

  const handleAddPhotoToChapter = (chapterId: string, photo: PolaroidPhoto) => {
    setData((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch) =>
        ch.id === chapterId ? { ...ch, photos: [photo, ...ch.photos] } : ch
      ),
    }));
  };

  const handleSaveChapter = (chapter: MonthlyChapter) => {
    setData((prev) => {
      const exists = prev.chapters.some((c) => c.id === chapter.id);
      const nextChapters = exists
        ? prev.chapters.map((c) => (c.id === chapter.id ? chapter : c))
        : [...prev.chapters, chapter];
      return {
        ...prev,
        chapters: nextChapters.sort((a, b) => a.monthNumber - b.monthNumber),
      };
    });
  };

  const handleDeleteChapter = (chapterId: string) => {
    setData((prev) => ({
      ...prev,
      chapters: prev.chapters.filter((c) => c.id !== chapterId),
    }));
  };

  const handleUpdateProfile = (profile: CoupleProfile) => {
    setData((prev) => ({ ...prev, profile }));
  };

  const handleAddTrack = (track: CustomTrack) => {
    setData((prev) => ({ ...prev, playlist: [...prev.playlist, track] }));
  };

  const handleAddLoveNote = (note: string) => {
    setData((prev) => ({ ...prev, loveNotes: [note, ...prev.loveNotes] }));
  };

  const handleScratchCoupon = (id: string) => {
    setData((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) => (c.id === id ? { ...c, scratched: true } : c)),
    }));
  };

  const handleRedeemCoupon = (id: string) => {
    setData((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) =>
        c.id === id ? { ...c, redeemed: !c.redeemed } : c
      ),
    }));
  };

  const handleToggleBucket = (id: string) => {
    setData((prev) => ({
      ...prev,
      bucketList: prev.bucketList.map((b) =>
        b.id === id ? { ...b, done: !b.done } : b
      ),
    }));
  };

  const handleAddBucket = (text: string) => {
    setData((prev) => ({
      ...prev,
      bucketList: [
        { id: `b-${Date.now()}`, text, category: 'dream', done: false },
        ...prev.bucketList,
      ],
    }));
  };

  // Two-sides handlers
  const handleUpdateMood = (side: PartnerSide, moodEmoji: string, moodText: string) => {
    const nowLabel = new Date().toLocaleString('th-TH', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    setData((prev) => {
      const ts = ensureTwoSides(prev.twoSides);
      return {
        ...prev,
        twoSides: {
          ...ts,
          status: {
            ...ts.status,
            [side]: {
              ...ts.status[side],
              moodEmoji,
              moodText,
              updatedAt: nowLabel,
            },
          },
        },
      };
    });
  };

  const handleSendHug = (fromSide: PartnerSide) => {
    setData((prev) => {
      const ts = ensureTwoSides(prev.twoSides);
      return {
        ...prev,
        twoSides: {
          ...ts,
          status: {
            ...ts.status,
            [fromSide]: {
              ...ts.status[fromSide],
              hugsSent: ts.status[fromSide].hugsSent + 1,
            },
          },
        },
      };
    });
  };

  const handleAddSideMessage = (
    msg: Omit<SideMessage, 'id' | 'createdAt' | 'hearts' | 'opened'>
  ) => {
    const createdAt = new Date().toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    const newMsg: SideMessage = {
      ...msg,
      id: `msg-${Date.now()}`,
      createdAt,
      opened: !msg.isSecret,
      hearts: 1,
    };
    setData((prev) => {
      const ts = ensureTwoSides(prev.twoSides);
      return {
        ...prev,
        twoSides: {
          ...ts,
          messages: [newMsg, ...ts.messages],
        },
      };
    });
  };

  const handleOpenSecret = (id: string) => {
    setData((prev) => {
      const ts = ensureTwoSides(prev.twoSides);
      return {
        ...prev,
        twoSides: {
          ...ts,
          messages: ts.messages.map((m) => (m.id === id ? { ...m, opened: true } : m)),
        },
      };
    });
  };

  const handleHeartMessage = (id: string) => {
    setData((prev) => {
      const ts = ensureTwoSides(prev.twoSides);
      return {
        ...prev,
        twoSides: {
          ...ts,
          messages: ts.messages.map((m) => (m.id === id ? { ...m, hearts: m.hearts + 1 } : m)),
        },
      };
    });
  };

  const handleDeleteSideMessage = (id: string) => {
    setData((prev) => {
      const ts = ensureTwoSides(prev.twoSides);
      return {
        ...prev,
        twoSides: {
          ...ts,
          messages: ts.messages.filter((m) => m.id !== id),
        },
      };
    });
  };

  const twoSides = ensureTwoSides(data.twoSides);

  return (
    <div className="app-shell">
      <FloatingEffects theme={data.profile.theme} />

      {!unlocked ? (
        <LockScreen
          correctPin={data.profile.pin}
          hint={data.profile.pinHint}
          partner1={data.profile.partner1}
          partner2={data.profile.partner2}
          onUnlock={() => setUnlocked(true)}
        />
      ) : (
        <>
          <header className="topbar">
            <div className="topbar-inner">
              <div className="brand">
                <div className="brand-heart">
                  <Heart size={18} fill="currentColor" />
                </div>
                <span>
                  {data.profile.partner1} &amp; {data.profile.partner2}
                </span>
              </div>

              <nav className="nav-tabs" aria-label="Main navigation">
                <button
                  type="button"
                  className={`nav-tab ${activeTab === 'timeline' ? 'active' : ''}`}
                  onClick={() => setActiveTab('timeline')}
                >
                  <BookHeart size={16} /> รายเดือน
                </button>
                <button
                  type="button"
                  className={`nav-tab ${activeTab === 'twosides' ? 'active' : ''}`}
                  onClick={() => setActiveTab('twosides')}
                >
                  <MessageCircleHeart size={16} /> ฝั่งเรา ♥ ฝั่งแฟน
                </button>
                <button
                  type="button"
                  className={`nav-tab ${activeTab === 'polaroids' ? 'active' : ''}`}
                  onClick={() => setActiveTab('polaroids')}
                >
                  <Camera size={16} /> โพลารอยด์
                </button>
                <button
                  type="button"
                  className={`nav-tab ${activeTab === 'cute' ? 'active' : ''}`}
                  onClick={() => setActiveTab('cute')}
                >
                  <Sparkles size={16} /> มุมน่ารัก ๆ
                </button>
              </nav>

              <div className="topbar-actions">
                <button
                  type="button"
                  className="icon-pill"
                  onClick={() =>
                    handleChangeSide(currentSide === 'partner1' ? 'partner2' : 'partner1')
                  }
                  title="สลับตัวตนระหว่างฝั่งของเรา และ ฝั่งของแฟน"
                >
                  <span>
                    {currentSide === 'partner1'
                      ? `💙 ${data.profile.partner1}`
                      : `💗 ${data.profile.partner2}`}
                  </span>
                </button>

                <button
                  type="button"
                  className="icon-pill"
                  onClick={() => setStudioOpen(true)}
                  title="สถานะการซิงก์ข้อมูลหลังบ้าน"
                >
                  <Cloud size={15} color={syncStatus === 'synced' ? '#10b981' : 'var(--accent)'} />
                  <span>
                    {syncStatus === 'synced'
                      ? 'Cloud'
                      : syncStatus === 'syncing'
                        ? 'ซิงก์...'
                        : syncStatus === 'error'
                          ? 'Error'
                          : 'Local'}
                  </span>
                </button>

                <button
                  type="button"
                  className="icon-pill"
                  onClick={toggleTheme}
                  title="สลับธีม Pastel / Starry Night"
                >
                  {data.profile.theme === 'pastel' ? <Moon size={15} /> : <Sun size={15} />}
                </button>

                <button
                  type="button"
                  className="icon-pill primary"
                  onClick={() => setStudioOpen(true)}
                >
                  <Settings2 size={15} /> หลังบ้าน
                </button>

                <button
                  type="button"
                  className="icon-pill"
                  onClick={() => setUnlocked(false)}
                  title="ล็อกหน้าจอ"
                >
                  <Lock size={15} />
                </button>
              </div>
            </div>
          </header>

          <main className="container">
            <LoveCounter profile={data.profile} />

            {activeTab === 'timeline' && (
              <MonthlyTimeline
                chapters={data.chapters}
                profile={data.profile}
                currentSide={currentSide}
                onLikePhoto={handleLikePhoto}
                onUpdateChapterLetter={handleUpdateChapterLetter}
                onOpenEditor={() => setStudioOpen(true)}
              />
            )}

            {activeTab === 'twosides' && (
              <TwoSidesBoard
                profile={data.profile}
                currentSide={currentSide}
                onChangeSide={handleChangeSide}
                twoSides={twoSides}
                onUpdateMood={handleUpdateMood}
                onSendHug={handleSendHug}
                onAddMessage={handleAddSideMessage}
                onOpenSecret={handleOpenSecret}
                onHeartMessage={handleHeartMessage}
                onDeleteMessage={handleDeleteSideMessage}
              />
            )}

            {activeTab === 'polaroids' && (
              <PolaroidWall
                chapters={data.chapters}
                cloudConfig={cloudConfig}
                onLikePhoto={handleLikePhoto}
                onAddPhotoToChapter={handleAddPhotoToChapter}
              />
            )}

            {activeTab === 'cute' && (
              <CutePlayground
                loveNotes={data.loveNotes}
                coupons={data.coupons}
                bucketList={data.bucketList}
                dateIdeas={data.dateIdeas}
                quiz={data.quiz}
                onAddLoveNote={handleAddLoveNote}
                onScratchCoupon={handleScratchCoupon}
                onRedeemCoupon={handleRedeemCoupon}
                onToggleBucket={handleToggleBucket}
                onAddBucket={handleAddBucket}
              />
            )}
          </main>

          <MusicPlayer
            playlist={data.playlist}
            cloudConfig={cloudConfig}
            onAddTrack={handleAddTrack}
          />

          {studioOpen && (
            <MonthlyStudio
              data={data}
              cloudConfig={cloudConfig}
              syncStatus={syncStatus}
              onCloudConfigChange={(cfg) => setCloudConfig(cfg)}
              onClose={() => setStudioOpen(false)}
              onUpdateProfile={handleUpdateProfile}
              onSaveChapter={handleSaveChapter}
              onDeleteChapter={handleDeleteChapter}
              onImportData={(imported) =>
                setData({ ...imported, twoSides: ensureTwoSides(imported.twoSides) })
              }
              onResetData={() => setData(DEFAULT_APP_DATA)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default App;
