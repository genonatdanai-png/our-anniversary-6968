// Gentle polyphonic Web Audio Music Box / Soft Piano engine
// Plays warm, romantic built-in melodies with zero external audio files needed.

type SynthId = 'starlight' | 'sakura' | 'coffee';

interface NoteStep {
  melody?: number; // MIDI note
  chord?: number[]; // MIDI notes
  duration: number; // beats
}

const MELODIES: Record<SynthId, { bpm: number; steps: NoteStep[] }> = {
  starlight: {
    bpm: 78,
    steps: [
      { melody: 72, chord: [60, 64, 67], duration: 1 },
      { melody: 76, duration: 1 },
      { melody: 79, duration: 1.5 },
      { melody: 76, duration: 0.5 },
      { melody: 74, chord: [57, 60, 64], duration: 1 },
      { melody: 72, duration: 1 },
      { melody: 71, duration: 2 },
      { melody: 69, chord: [53, 57, 60], duration: 1 },
      { melody: 72, duration: 1 },
      { melody: 76, duration: 1.5 },
      { melody: 74, duration: 0.5 },
      { melody: 72, chord: [55, 59, 62], duration: 1.5 },
      { melody: 74, duration: 0.5 },
      { melody: 76, duration: 2 },
      { melody: 79, chord: [60, 64, 67], duration: 1 },
      { melody: 77, duration: 1 },
      { melody: 76, duration: 1 },
      { melody: 74, duration: 1 },
      { melody: 72, chord: [53, 57, 60], duration: 1.5 },
      { melody: 71, duration: 0.5 },
      { melody: 69, duration: 2 },
      { melody: 74, chord: [55, 59, 62], duration: 1 },
      { melody: 72, duration: 1 },
      { melody: 71, duration: 1 },
      { melody: 74, duration: 1 },
      { melody: 72, chord: [60, 64, 67], duration: 4 },
    ],
  },
  sakura: {
    bpm: 88,
    steps: [
      { melody: 76, chord: [60, 64, 67], duration: 1 },
      { melody: 79, duration: 1 },
      { melody: 81, duration: 1 },
      { melody: 79, chord: [57, 60, 64], duration: 2 },
      { melody: 76, duration: 1 },
      { melody: 74, chord: [53, 57, 60], duration: 1 },
      { melody: 76, duration: 1 },
      { melody: 79, duration: 1 },
      { melody: 76, chord: [55, 59, 62], duration: 3 },
      { melody: 72, chord: [57, 60, 64], duration: 1 },
      { melody: 74, duration: 1 },
      { melody: 76, duration: 1 },
      { melody: 79, chord: [53, 57, 60], duration: 2 },
      { melody: 76, duration: 1 },
      { melody: 74, chord: [55, 59, 62], duration: 2 },
      { melody: 71, duration: 1 },
      { melody: 72, chord: [60, 64, 67], duration: 3 },
    ],
  },
  coffee: {
    bpm: 72,
    steps: [
      { melody: 74, chord: [62, 65, 69, 72], duration: 1.5 },
      { melody: 76, duration: 0.5 },
      { melody: 77, duration: 1 },
      { melody: 76, duration: 1 },
      { melody: 74, chord: [55, 59, 62, 65], duration: 1.5 },
      { melody: 72, duration: 0.5 },
      { melody: 71, duration: 2 },
      { melody: 72, chord: [60, 64, 67, 71], duration: 1.5 },
      { melody: 74, duration: 0.5 },
      { melody: 76, duration: 1 },
      { melody: 79, duration: 1 },
      { melody: 76, chord: [57, 60, 64, 67], duration: 3 },
      { melody: 72, duration: 1 },
    ],
  },
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class RomanticMusicEngine {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private isPlaying = false;
  private currentId: SynthId = 'starlight';
  private stepIndex = 0;
  private volume = 0.35;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(freq: number, durationSec: number, gainPeak: number, isChord = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = isChord ? 'sine' : 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isChord ? 900 : 2200, now);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(isChord ? 0.08 : 0.16, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainPeak * this.volume), now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.65);

    osc.connect(filter);
    osc2.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + durationSec + 0.7);
    osc2.stop(now + durationSec + 0.7);
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
  }

  public start(id: SynthId) {
    this.stop();
    this.ensureContext();
    this.currentId = id;
    this.stepIndex = 0;
    this.isPlaying = true;
    this.scheduleNext();
  }

  private scheduleNext() {
    if (!this.isPlaying) return;
    const song = MELODIES[this.currentId];
    const step = song.steps[this.stepIndex % song.steps.length];
    const beatSec = 60 / song.bpm;
    const durSec = step.duration * beatSec;

    if (step.melody) {
      this.playTone(midiToFreq(step.melody), durSec, 0.42, false);
    }
    if (step.chord) {
      step.chord.forEach((n, idx) => {
        window.setTimeout(() => {
          if (this.isPlaying) {
            this.playTone(midiToFreq(n), durSec * 1.4, 0.15, true);
          }
        }, idx * 45);
      });
    }

    this.stepIndex = (this.stepIndex + 1) % song.steps.length;
    this.timer = window.setTimeout(() => this.scheduleNext(), durSec * 1000);
  }

  public stop() {
    this.isPlaying = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }
}

export const musicEngine = new RomanticMusicEngine();
