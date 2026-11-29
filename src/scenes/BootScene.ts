import Phaser from "phaser";
import { SplashScreen } from "@capacitor/splash-screen";

const TIPS = [
  "Pusaka menentukan arah pertempuran. Pilih dengan bijak.",
  "Menara melindungi jalur. Hancurkan dulu sebelum menyerbu pusaka.",
  "Kumpulkan coin dari setiap match untuk membuka hero baru.",
  "Semar menyembuhkan rekan di sekitar. Jaga posisinya.",
  "Gatotkaca tahan serangan, tapi tetap butuh dukungan.",
  "Wiro Sableng cepat, gunakan untuk menyusul musuh kabur.",
  "Gacha Pusaka punya jaminan hero jarang di roll ke-40.",
  "Bertahan di bawah menara saat darah tipis.",
  "Kerja sama mengalahkan kekuatan pribadi.",
];

export class BootScene extends Phaser.Scene {
  private pct = 0;
  private done = false;

  constructor() { super("Boot"); }

  create() {
    const { width: w, height: h } = this.scale;
    const cx = w / 2;

    this.cameras.main.setBackgroundColor("#0b1116");

    this.load.on("loaderror", () => {});

    const bg = this.add.rectangle(cx, h / 2, w, h, 0x0b1116);
    const art = this.add.image(cx, h * 0.42, "splashart").setAlpha(0);
    if (this.textures.exists("splashart")) {
      art.setAlpha(0.5);
      const scale = Math.max(w / art.width, h / art.height);
      art.setScale(scale);
    }
    this.add.rectangle(cx, h / 2, w, h, 0x0b1116, 0.45);

    const glow = this.add.circle(cx, h * 0.34, Math.min(w, h) * 0.55, 0xe8b24a, 0.09);
    this.tweens.add({ targets: glow, alpha: 0.03, duration: 2200, yoyo: true, repeat: -1 });

    const logo = this.add.text(cx, h * 0.3, "MAZKIplay", {
      fontSize: `${Math.round(Math.min(w, 900) * 0.11)}px`,
      fontStyle: "bold",
      color: "#f3d38a",
      stroke: "#3b2a10",
      strokeThickness: 8,
    }).setOrigin(0.5);
    logo.setShadow(0, 0, "#e8b24a", 26, true, true);

    const sub = this.add.text(cx, h * 0.3 + logo.height * 0.72, "N U S A N T A R A   A R E N A", {
      fontSize: `${Math.round(Math.min(w, 900) * 0.021)}px`,
      color: "#c8a86a",
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: sub, alpha: 1, y: sub.y + 6, duration: 900, delay: 350, ease: "Sine.easeOut" });
    this.tweens.add({ targets: logo, scale: { from: 0.92, to: 1 }, duration: 1200, ease: "Back.easeOut" });

    const barW = Math.min(w * 0.62, 560);
    const barX = cx - barW / 2;
    const barY = h * 0.76;
    this.add.rectangle(cx, barY, barW + 4, 12, 0x2b3a46).setOrigin(0.5);
    const fill = this.add.rectangle(barX, barY, 0, 8, 0xe8b24a).setOrigin(0, 0.5);
    const shine = this.add.rectangle(barX, barY, 90, 8, 0xffffff, 0.5).setOrigin(0, 0.5);
    this.tweens.add({ targets: shine, x: barX + barW - 90, duration: 1400, repeat: -1 });

    const percent = this.add.text(cx, barY - 26, "0%", { fontSize: "13px", color: "#c8a86a" }).setOrigin(0.5);
    const tip = this.add.text(cx, barY + 34, TIPS[0], { fontSize: "12px", color: "#7f9aa8", wordWrap: { width: Math.min(w * 0.8, 640) }, align: "center" }).setOrigin(0.5);
    let tipIndex = 0;
    const tipTimer = this.time.addEvent({
      delay: 1900, loop: true, callback: () => {
        tipIndex = (tipIndex + 1) % TIPS.length;
        this.tweens.add({ targets: tip, alpha: 0, duration: 220, yoyo: true, onYoyo: () => tip.setText(TIPS[tipIndex]) });
      },
    });

    this.add.text(18, h - 34, "MAZKIplay STUDIO", { fontSize: "11px", color: "#4d6472" });
    this.add.text(18, h - 20, "Versi 0.2.0 · Nusantara Arena", { fontSize: "10px", color: "#3c4f5c" });
    this.add.text(w - 18, h - 34, "MEMUAT PUSAKA...", { fontSize: "11px", color: "#4d6472" }).setOrigin(1, 0);
    this.add.text(w - 18, h - 20, "© 2026 Mazkiplay", { fontSize: "10px", color: "#3c4f5c" }).setOrigin(1, 0);

    this.load.image("splashart", "/docs/art/keyart.png");
    this.load.image("appicon", "/icons/icon-512.png");
    this.load.start();

    const progress = { v: 0 };
    this.tweens.add({
      targets: progress,
      v: 100,
      duration: 2600,
      ease: "Sine.easeInOut",
      onUpdate: () => {
        this.pct = progress.v;
        fill.width = (barW * progress.v) / 100;
        percent.setText(`${Math.round(progress.v)}%`);
      },
      onComplete: () => {
        tipTimer.remove();
        this.finish();
      },
    });

    this.time.delayedCall(700, () => {
      this.input.once("pointerdown", () => {
        if (this.pct < 60) { progress.v = 98; this.tweens.getTweensOf(progress).forEach((t) => t.stop()); fill.width = barW * 0.98; percent.setText("98%"); this.finish(); }
      });
    });

    SplashScreen.hide().catch(() => {});
  }

  private finish() {
    if (this.done) return;
    this.done = true;
    this.cameras.main.fadeOut(420, 11, 17, 22);
    this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("Lobby"));
  }
}
