import { audio } from "./audio";

const LINES: Record<string, string[]> = {
  welcome: ["Selamat datang di Nusantara Arena", "Panggil pusakamu, rebut Nusantara"],
  firstblood: ["Darah pertama!"],
  double: ["Bunuh ganda!"],
  triple: ["Bunuh tiga!", "Maniak!"],
  quad: ["Ganas!"],
  penta: ["Nusantara membara!"],
  streak: ["Membantai!", "Tak terkalahkan!"],
  shutdown: ["Musuh dihentikan!"],
  tower: ["Menara kita diserang!", "Pertahankan menara!"],
  core: ["Pusaka kita dihancurkan!"],
  lowhp: ["Darahmu tipis, mundur!"],
  victory: ["Kemenangan!", "Nusantara milik kita!"],
  defeat: ["Kekalahan.", "Bangkit, panggil lagi pusakamu"],
  gacha: ["Pusaka baru terbangun!"],
  lock: ["Pilihan terkunci"],
};

const last: Record<string, number> = {};
let voice: SpeechSynthesisVoice | null = null;

function loadVoice() {
  if (!("speechSynthesis" in window)) return;
  const list = speechSynthesis.getVoices();
  voice = list.find((v) => v.lang?.toLowerCase().startsWith("id")) ?? null;
}
if ("speechSynthesis" in window) {
  loadVoice();
  speechSynthesis.onvoiceschanged = loadVoice;
}

export function announce(key: keyof typeof LINES, force = false) {
  const now = Date.now();
  if (!force && now - (last[key] ?? 0) < 2500) return;
  last[key] = now;

  const pool = LINES[key];
  const text = pool[Math.floor(Math.random() * pool.length)];
  if (!("speechSynthesis" in window) || audio.muted()) return;

  const u = new SpeechSynthesisUtterance(text);
  u.lang = "id-ID";
  u.rate = 1.05;
  u.pitch = 0.95;
  u.volume = 0.9;
  if (voice) u.voice = voice;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export function announceHero(name: string) {
  if (!("speechSynthesis" in window) || audio.muted()) return;
  const u = new SpeechSynthesisUtterance(`${name} siap bertempur`);
  u.lang = "id-ID";
  u.rate = 1.02;
  if (voice) u.voice = voice;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
