import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Music,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
} from 'lucide-react';
import { CustomTrack } from '../types';
import { musicEngine } from '../utils/musicEngine';
import { CloudConfig, uploadMediaOrDataUrl } from '../utils/cloudBackend';

interface MusicPlayerProps {
  playlist: CustomTrack[];
  cloudConfig: CloudConfig;
  onAddTrack: (track: CustomTrack) => void;
}

function toEmbedUrl(raw: string): string {
  const trimmed = raw.trim();
  // Convert standard YouTube link to embed
  const ytMatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`;
  }
  // Convert Spotify track/playlist link to embed
  if (trimmed.includes('open.spotify.com/') && !trimmed.includes('/embed/')) {
    return trimmed.replace('open.spotify.com/', 'open.spotify.com/embed/');
  }
  return trimmed;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ playlist, cloudConfig, onAddTrack }) => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.45);
  const [expanded, setExpanded] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [embedInput, setEmbedInput] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const track = playlist[index % Math.max(1, playlist.length)];

  useEffect(() => {
    musicEngine.setVolume(volume);
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    musicEngine.stop();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (!playing || !track) return;

    if (track.type === 'synth' && track.synthId) {
      musicEngine.start(track.synthId);
    } else if (track.type === 'audio' && track.src && audioRef.current) {
      audioRef.current.src = track.src;
      audioRef.current.play().catch(() => setPlaying(false));
    }
    return () => {
      musicEngine.stop();
    };
  }, [playing, index, track]);

  const togglePlay = () => {
    setPlaying((p) => !p);
  };

  const prevTrack = () => {
    setIndex((i) => (i - 1 + playlist.length) % playlist.length);
  };

  const nextTrack = () => {
    setIndex((i) => (i + 1) % playlist.length);
  };

  const handleUploadAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const srcUrl = await uploadMediaOrDataUrl(cloudConfig, file, 'audio');
    const added: CustomTrack = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim() || file.name.replace(/\.[^.]+$/, ''),
      artist: newArtist.trim() || 'เพลงพิเศษของเรา 💕',
      type: 'audio',
      src: srcUrl,
      coverEmoji: '💿',
    };
    onAddTrack(added);
    setIndex(playlist.length);
    setPlaying(true);
    setNewTitle('');
    setNewArtist('');
    setShowAdd(false);
  };

  const handleAddEmbed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!embedInput.trim()) return;
    const added: CustomTrack = {
      id: `embed-${Date.now()}`,
      title: newTitle.trim() || 'เพลงจาก YouTube / Spotify',
      artist: newArtist.trim() || 'Our Soundtrack 🎶',
      type: 'embed',
      src: toEmbedUrl(embedInput),
      coverEmoji: '🎵',
    };
    onAddTrack(added);
    setIndex(playlist.length);
    setPlaying(true);
    setExpanded(true);
    setNewTitle('');
    setNewArtist('');
    setEmbedInput('');
    setShowAdd(false);
  };

  return (
    <div className="music-dock">
      <audio ref={audioRef} loop />

      {expanded && (
        <div className="music-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Music size={16} color="var(--accent)" />
              เพลย์ลิสต์เพลงหวานของเรา
            </strong>
            <button
              type="button"
              className="btn btn-soft"
              style={{ padding: '5px 10px', fontSize: '0.78rem' }}
              onClick={() => setShowAdd((s) => !s)}
            >
              <Plus size={14} /> เพิ่มเพลง
            </button>
          </div>

          {track?.type === 'embed' && track.src && (
            <div style={{ marginBottom: 12, borderRadius: 14, overflow: 'hidden' }}>
              <iframe
                src={track.src}
                width="100%"
                height="152"
                style={{ border: 0, display: 'block' }}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                title={track.title}
              />
            </div>
          )}

          {showAdd && (
            <div
              style={{
                padding: 12,
                borderRadius: 16,
                background: 'var(--accent-soft)',
                marginBottom: 12,
              }}
            >
              <div className="field-group" style={{ marginBottom: 8 }}>
                <input
                  className="input"
                  placeholder="ชื่อเพลง (เช่น คู่ชีวิต)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>
              <div className="field-group" style={{ marginBottom: 8 }}>
                <input
                  className="input"
                  placeholder="ชื่อศิลปิน / โน้ตสั้น ๆ"
                  value={newArtist}
                  onChange={(e) => setNewArtist(e.target.value)}
                />
              </div>

              <label
                className="btn btn-outline"
                style={{ width: '100%', marginBottom: 8, fontSize: '0.82rem', background: 'var(--surface-strong)' }}
              >
                <Upload size={14} /> อัปโหลดไฟล์ MP3 / M4A
                <input type="file" accept="audio/*" hidden onChange={handleUploadAudio} />
              </label>

              <form onSubmit={handleAddEmbed} style={{ display: 'flex', gap: 6 }}>
                <input
                  className="input"
                  placeholder="หรือวางลิงก์ YouTube / Spotify"
                  value={embedInput}
                  onChange={(e) => setEmbedInput(e.target.value)}
                  style={{ fontSize: '0.82rem' }}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 12px' }}>
                  เพิ่ม
                </button>
              </form>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 170, overflowY: 'auto' }}>
            {playlist.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setIndex(i);
                  setPlaying(true);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 12,
                  border: i === index ? '1.5px solid var(--accent)' : '1px solid transparent',
                  background: i === index ? 'var(--accent-soft)' : 'transparent',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ fontSize: '1.2rem' }}>{t.coverEmoji}</span>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {t.title}
                  </div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{t.artist}</div>
                </div>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
            <Volume2 size={16} color="var(--text-muted)" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              style={{ flex: 1, accentColor: 'var(--accent)' }}
            />
          </div>
        </div>
      )}

      <div className="vinyl-bar">
        <div className={`vinyl-disc ${playing ? 'spinning' : ''}`}>
          <span>{track?.coverEmoji || '🎵'}</span>
        </div>

        <div className="track-info">
          <div className="track-title">{track?.title || 'Sweet Melody'}</div>
          <div className="track-artist">{playing ? 'กำลังเล่นเพลงหวาน...' : track?.artist}</div>
        </div>

        <div className="music-controls">
          <button type="button" className="music-btn" onClick={prevTrack} aria-label="Previous">
            <SkipBack size={15} />
          </button>
          <button type="button" className="music-btn play" onClick={togglePlay} aria-label="Play or Pause">
            {playing ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}
          </button>
          <button type="button" className="music-btn" onClick={nextTrack} aria-label="Next">
            <SkipForward size={15} />
          </button>
          <button
            type="button"
            className="music-btn"
            onClick={() => setExpanded((e) => !e)}
            aria-label="Toggle playlist"
          >
            {expanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
};
