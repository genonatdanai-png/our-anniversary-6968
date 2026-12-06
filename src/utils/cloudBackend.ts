import { AppData } from '../types';
import { FIREBASE_CONFIG } from './firebaseConfig';

export type CloudProvider = 'firebase' | 'supabase';

export interface CloudConfig {
  provider: CloudProvider;
  // Firebase Realtime Database URL e.g. https://my-app-default-rtdb.asia-southeast1.firebasedatabase.app
  firebaseDbUrl: string;
  // Supabase config
  url: string;
  anonKey: string;
  spaceId: string; // e.g. 'main'
}

const CLOUD_CFG_KEY = 'our-anniversary-cloud-cfg-v2';

export function getCloudConfig(): CloudConfig {
  const envFbUrl = (import.meta.env.VITE_FIREBASE_DB_URL as string | undefined)?.trim() || '';
  const envSupaUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
  const envSupaKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
  const envSpace = (import.meta.env.VITE_ANNIVERSARY_SPACE_ID as string | undefined)?.trim() || 'main';

  if (envFbUrl) {
    return {
      provider: 'firebase',
      firebaseDbUrl: envFbUrl.replace(/\/+$/, ''),
      url: envSupaUrl.replace(/\/+$/, ''),
      anonKey: envSupaKey,
      spaceId: envSpace,
    };
  }

  if (envSupaUrl && envSupaKey) {
    return {
      provider: 'supabase',
      firebaseDbUrl: '',
      url: envSupaUrl.replace(/\/+$/, ''),
      anonKey: envSupaKey,
      spaceId: envSpace,
    };
  }

  try {
    const raw = localStorage.getItem(CLOUD_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CloudConfig>;
      return {
        provider: parsed.provider === 'supabase' ? 'supabase' : 'firebase',
        firebaseDbUrl: (parsed.firebaseDbUrl || FIREBASE_CONFIG.databaseURL).trim().replace(/\/+$/, ''),
        url: (parsed.url || '').trim().replace(/\/+$/, ''),
        anonKey: (parsed.anonKey || '').trim(),
        spaceId: (parsed.spaceId || 'main').trim() || 'main',
      };
    }
  } catch {
    // ignore
  }

  return {
    provider: 'firebase',
    firebaseDbUrl: FIREBASE_CONFIG.databaseURL.replace(/\/+$/, ''),
    url: '',
    anonKey: '',
    spaceId: 'main',
  };
}

export function saveCloudConfig(cfg: CloudConfig) {
  try {
    localStorage.setItem(
      CLOUD_CFG_KEY,
      JSON.stringify({
        provider: cfg.provider,
        firebaseDbUrl: cfg.firebaseDbUrl.trim().replace(/\/+$/, ''),
        url: cfg.url.trim().replace(/\/+$/, ''),
        anonKey: cfg.anonKey.trim(),
        spaceId: cfg.spaceId.trim() || 'main',
      })
    );
  } catch {
    // ignore
  }
}

export function isCloudConfigured(cfg: CloudConfig): boolean {
  if (cfg.provider === 'firebase') {
    return Boolean(cfg.firebaseDbUrl);
  }
  return Boolean(cfg.url && cfg.anonKey);
}

export async function loadCloudData(
  cfg: CloudConfig
): Promise<{ data: AppData | null; updatedAt?: string; error?: string }> {
  if (!isCloudConfigured(cfg)) return { data: null };

  if (cfg.provider === 'firebase') {
    try {
      const res = await fetch(
        `${cfg.firebaseDbUrl}/anniversary/${encodeURIComponent(cfg.spaceId)}.json`
      );
      if (!res.ok) {
        return { data: null, error: `HTTP ${res.status}` };
      }
      const payload = (await res.json()) as { data?: AppData; updatedAt?: string } | null;
      if (!payload || !payload.data) return { data: null };
      return { data: payload.data, updatedAt: payload.updatedAt };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Network error' };
    }
  }

  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/anniversary_store?id=eq.${encodeURIComponent(cfg.spaceId)}&select=data,updated_at`,
      {
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${cfg.anonKey}`,
        },
      }
    );
    if (!res.ok) {
      return { data: null, error: `HTTP ${res.status}` };
    }
    const rows = (await res.json()) as Array<{ data: AppData; updated_at?: string }>;
    if (!rows || rows.length === 0) {
      return { data: null };
    }
    return { data: rows[0].data, updatedAt: rows[0].updated_at };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function saveCloudData(
  cfg: CloudConfig,
  appData: AppData
): Promise<{ ok: boolean; updatedAt?: string; error?: string }> {
  if (!isCloudConfigured(cfg)) return { ok: false, error: 'Cloud not configured' };
  const updatedAt = new Date().toISOString();

  if (cfg.provider === 'firebase') {
    try {
      const res = await fetch(
        `${cfg.firebaseDbUrl}/anniversary/${encodeURIComponent(cfg.spaceId)}.json`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: appData, updatedAt }),
        }
      );
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        return { ok: false, error: `HTTP ${res.status}${txt ? `: ${txt.slice(0, 120)}` : ''}` };
      }
      return { ok: true, updatedAt };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
    }
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/anniversary_store`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: cfg.spaceId,
        data: appData,
        updated_at: updatedAt,
      }),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return { ok: false, error: `HTTP ${res.status}${txt ? `: ${txt.slice(0, 120)}` : ''}` };
    }
    return { ok: true, updatedAt };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

// Compress image on client so Firebase RTDB, Supabase, and localStorage stay fast & lightweight
export function compressImageToDataUrl(file: File, maxWidth = 960, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result as string);
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(1, img.width));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

// Upload photo/audio to Supabase Storage when using Supabase, or compressed data URL for Firebase Spark Free / Local
export async function uploadMediaOrDataUrl(
  cfg: CloudConfig,
  file: File,
  folder: 'photos' | 'audio'
): Promise<string> {
  if (cfg.provider === 'supabase' && isCloudConfigured(cfg)) {
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || (folder === 'photos' ? 'jpg' : 'mp3');
      const path = `${cfg.spaceId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const res = await fetch(`${cfg.url}/storage/v1/object/memories/${path}`, {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${cfg.anonKey}`,
          'Content-Type': file.type || 'application/octet-stream',
          'x-upsert': 'true',
        },
        body: file,
      });
      if (res.ok) {
        return `${cfg.url}/storage/v1/object/public/memories/${path}`;
      }
    } catch {
      // fallback below
    }
  }

  if (folder === 'photos') {
    return compressImageToDataUrl(file);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read audio'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}
