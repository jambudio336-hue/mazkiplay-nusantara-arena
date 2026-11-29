import Phaser from "phaser";
import { sb } from "../lib/supabase";

export class GachaScene extends Phaser.Scene {
  constructor() { super("Gacha"); }
  create() {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x0b1116, 0.97);
    this.add.text(w / 2, h * 0.25, "GACHA PUSAKA", { fontSize: "26px", color: "#e8b24a" }).setOrigin(0.5);
    this.add.text(w / 2, h * 0.33, "60 Diamond · Pity 40 = Epic", { fontSize: "13px", color: "#7f9aa8" }).setOrigin(0.5);
    const roll = this.add.text(w / 2, h * 0.45, "ROLL", { fontSize: "18px", color: "#0b1116", backgroundColor: "#e8b24a", padding: { x: 34, y: 14 } })
      .setOrigin(0.5).setInteractive().on("pointerdown", async () => {
        if (!sb) {
          this.add.text(w / 2, h * 0.58, "GACHA ONLINE BELUM TERHUBUNG", { fontSize: "16px", color: "#d9482f" }).setOrigin(0.5);
          return;
        }
        roll.disableInteractive();
        try {
          const { data, error } = await sb.functions.invoke("gacha-roll", { body: {} });
          const msg = error ? "SERVER TIDAK TERSEDIA" : data?.ok ? `${data.rarity.toUpperCase()} · ${data.heroId}` : `GAGAL: ${data?.reason ?? "COBA LAGI"}`;
          const t = this.add.text(w / 2, h * 0.58, msg, { fontSize: "20px", color: data?.ok ? "#35d07f" : "#d9482f" }).setOrigin(0.5);
          this.tweens.add({ targets: t, scale: { from: 0.6, to: 1 }, duration: 320, ease: "Back.easeOut" });
        } catch (error) {
          this.add.text(w / 2, h * 0.58, "KONEKSI GAGAL", { fontSize: "16px", color: "#d9482f" }).setOrigin(0.5);
          console.warn("[MZK] Gacha unavailable:", error);
        } finally { roll.setInteractive(); }
      });
    this.add.text(w / 2, h * 0.72, "TUTUP", { fontSize: "14px", color: "#7f9aa8" }).setOrigin(0.5).setInteractive().on("pointerdown", () => this.scene.stop());
  }
}
