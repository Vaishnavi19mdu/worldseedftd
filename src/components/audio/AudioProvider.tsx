import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { loadAudioPreferences, saveAudioPreferences } from '../../state/storage';
import type { AudioPreferences } from '../../types';

export type SoundCue = 'day-complete' | 'level-up' | 'login-success' | 'enter-world';

const AUDIO_ASSET_URLS: Partial<Record<SoundCue, string>> = {
  'day-complete': '/assets/audio/day-complete.mp3',
  'level-up': '/assets/audio/level-up.mp3',
};

interface AudioContextValue {
  preferences: AudioPreferences;
  setEnabled: (enabled: boolean) => void;
  toggleEnabled: () => void;
  setVolume: (volume: number) => void;
  playCue: (cue: SoundCue) => void;
}

const AudioPlayerContext = createContext<AudioContextValue | null>(null);

async function probeAudioAsset(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    // Vite SPA dev/preview returns index.html (text/html) for missing static files
    if (ct.includes('text/html')) return false;
    return true;
  } catch {
    return false;
  }
}

function playSynthesizedChime(cue: SoundCue, volume: number): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    const peakGain = Math.max(0.02, Math.min(0.45, volume * 0.28));
    master.gain.setValueAtTime(peakGain, now);
    master.connect(ctx.destination);

    if (cue === 'login-success') {
      // Sound A: Crisp, soft rounded double "boop" on login confirmation
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.085);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.72, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.22);

      window.setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 450);
      return;
    }

    if (cue === 'enter-world') {
      // Sound B: Warmer, deeper, welcoming "booop" when stepping onto the island
      const bodyOsc = ctx.createOscillator();
      const shimmerOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      const shimmerGain = ctx.createGain();

      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(293.66, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(440, now + 0.16);
      bodyOsc.frequency.exponentialRampToValueAtTime(523.25, now + 0.28);

      bodyGain.gain.setValueAtTime(0.0001, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.85, now + 0.03);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      shimmerOsc.type = 'triangle';
      shimmerOsc.frequency.setValueAtTime(587.33, now + 0.05);
      shimmerOsc.frequency.exponentialRampToValueAtTime(659.25, now + 0.25);

      shimmerGain.gain.setValueAtTime(0.0001, now + 0.05);
      shimmerGain.gain.exponentialRampToValueAtTime(0.28, now + 0.1);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(master);
      shimmerOsc.connect(shimmerGain);
      shimmerGain.connect(master);

      bodyOsc.start(now);
      bodyOsc.stop(now + 0.45);
      shimmerOsc.start(now + 0.05);
      shimmerOsc.stop(now + 0.43);

      window.setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 700);
      return;
    }

    // Warm pastoral ascending notes (C5 - E5 - G5 - C6 for day complete, richer arpeggio for level-up)
    const notes =
      cue === 'level-up'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
        : [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.085;
      const dur = idx === notes.length - 1 ? 0.65 : 0.34;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.9 / (1 + idx * 0.15), start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Gracefully ignore blocked autoplay or unsupported audio environments
  }
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<AudioPreferences>(() =>
    loadAudioPreferences()
  );

  const availableAssetsRef = useRef<Partial<Record<SoundCue, boolean>>>({
    'day-complete': false,
    'level-up': false,
  });

  useEffect(() => {
    saveAudioPreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    let active = true;
    const dayUrl = AUDIO_ASSET_URLS['day-complete'];
    const levelUrl = AUDIO_ASSET_URLS['level-up'];
    if (!dayUrl || !levelUrl) return;
    void (async () => {
      const [dayOk, levelOk] = await Promise.all([
        probeAudioAsset(dayUrl),
        probeAudioAsset(levelUrl),
      ]);
      if (active) {
        availableAssetsRef.current = {
          'day-complete': dayOk,
          'level-up': levelOk,
        };
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const setEnabled = useCallback((enabled: boolean) => {
    setPreferences((prev) => ({ ...prev, enabled }));
  }, []);

  const toggleEnabled = useCallback(() => {
    setPreferences((prev) => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, Number(volume.toFixed(2))));
    setPreferences((prev) => ({ ...prev, volume: clamped }));
  }, []);

  const playCue = useCallback(
    (cue: SoundCue) => {
      if (!preferences.enabled || preferences.volume <= 0.01) return;

      const hasDedicated = Boolean(availableAssetsRef.current[cue]);
      const fallbackUrl =
        cue === 'level-up' && availableAssetsRef.current['day-complete']
          ? AUDIO_ASSET_URLS['day-complete'] ?? null
          : null;
      const targetUrl = hasDedicated ? (AUDIO_ASSET_URLS[cue] ?? null) : fallbackUrl;

      if (targetUrl) {
        try {
          const audio = new Audio(targetUrl);
          audio.volume = preferences.volume;
          void audio.play().catch(() => {
            playSynthesizedChime(cue, preferences.volume);
          });
          return;
        } catch {
          // Fall through cleanly to Web Audio chime
        }
      }

      playSynthesizedChime(cue, preferences.volume);
    },
    [preferences.enabled, preferences.volume]
  );

  const value = useMemo<AudioContextValue>(
    () => ({
      preferences,
      setEnabled,
      toggleEnabled,
      setVolume,
      playCue,
    }),
    [preferences, setEnabled, toggleEnabled, setVolume, playCue]
  );

  return (
    <AudioPlayerContext.Provider value={value}>
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudio must be used inside AudioProvider');
  }
  return ctx;
}
