type Sfx = "tap" | "cast" | "hit" | "kill" | "tower" | "core" | "victory" | "defeat" | "lowhp" | "coin" | "gacha";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicTimer: number | null = null;
let musicOn = false;

const VOL_KEY = "mzk_vol";
const MUTE_KEY = "mzk_mute";
const readSetting = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const writeSetting = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* Audio remains usable without persisted settings. */ }
};

export const audio = {
  unlocked: false,

  unlock() {
    if (this.unlocked) return;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = audio.muted() ? 0 : audio.volume();
      master.connect(ctx.destination);
      void ctx.resume().catch(() => undefined);
      this.unlocked = true;
    } catch {
      ctx = null;
      master = null;
    }
  },

  volume() {
    const v = Number(readSetting(VOL_KEY));
    return Number.isFinite(v) && v > 0 ? v : 0.6;
  },
  setVolume(v: number) {
    writeSetting(VOL_KEY, String(Math.min(1, Math.max(0, v))));
    if (master && !audio.muted()) master.gain.value = audio.volume();
  },
  muted() {
    return readSetting(MUTE_KEY) === "1";
  },
  toggleMute() {
    const next = !audio.muted();
    writeSetting(MUTE_KEY, next ? "1" : "0");
    if (master) master.gain.value = next ? 0 : audio.volume();
    if (next) audio.stopMusic();
    else audio.startMusic();
    return next;
  },

  tone(freq: number, dur: number, type: OscillatorType, gain = 0.12, slideTo?: number) {
    if (!ctx || !master || audio.muted()) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(master);
    o.start();
    o.stop(ctx.currentTime + dur);
  },

  noise(dur: number, gain = 0.18) {
    if (!ctx || !master || audio.muted()) return;
    const size = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    g.gain.value = gain;
    src.buffer = buf;
    src.connect(g).connect(master);
    src.start();
  },

  sfx(name: Sfx) {
    if (!ctx) return;
    switch (name) {
      case "tap": this.tone(660, 0.06, "square", 0.06); break;
      case "cast": this.tone(320, 0.18, "sawtooth", 0.1, 720); break;
      case "hit": this.noise(0.08, 0.12); this.tone(180, 0.08, "square", 0.05); break;
      case "kill": this.tone(440, 0.12, "triangle", 0.12, 880); this.tone(880, 0.2, "triangle", 0.08, 1320); break;
      case "tower": this.noise(0.35, 0.22); this.tone(120, 0.4, "sawtooth", 0.12, 60); break;
      case "core": this.noise(0.7, 0.3); this.tone(90, 0.8, "sine", 0.2, 40); break;
      case "lowhp": this.tone(880, 0.1, "sine", 0.09); break;
      case "coin": this.tone(1046, 0.07, "square", 0.07); this.tone(1568, 0.1, "square", 0.05); break;
      case "gacha": [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.14, "triangle", 0.09), i * 90)); break;
      case "victory": [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.28, "triangle", 0.12), i * 130)); break;
      case "defeat": [392, 349, 294, 233].forEach((f, i) => setTimeout(() => this.tone(f, 0.4, "sine", 0.12), i * 190)); break;
    }
  },

  startMusic() {
    if (musicOn || !ctx || audio.muted()) return;
    musicOn = true;
    const scale = [293.66, 329.63, 392, 440, 587.33, 659.25, 783.99];
    let step = 0;
    const beat = () => {
      if (!musicOn || !ctx) return;
      const f = scale[step % scale.length];
      this.tone(f, 0.55, "triangle", 0.035);
      if (step % 4 === 0) this.tone(f / 2, 0.9, "sine", 0.05);
      if (step % 8 === 3) this.noise(0.06, 0.04);
      step++;
    };
    beat();
    musicTimer = window.setInterval(beat, 420);
  },

  stopMusic() {
    musicOn = false;
    if (musicTimer) window.clearInterval(musicTimer);
    musicTimer = null;
  },
};
