import Phaser from "phaser";
import { sb } from "../lib/supabase";

export class BoardScene extends Phaser.Scene {
  constructor() { super("Board"); }
  async create() {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x0b1116, 0.97);
    this.add.text(w / 2, 26, "LEADERBOARD NUSANTARA", { fontSize: "20px", color: "#e8b24a" }).setOrigin(0.5);
    this.add.text(w - 30, 26, "TUTUP", { fontSize: "14px", color: "#7f9aa8" }).setOrigin(1, 0.5).setInteractive().on("pointerdown", () => this.scene.stop());

    if (!sb) {
      this.add.text(w / 2, h * 0.45, "LEADERBOARD ONLINE BELUM TERHUBUNG", { fontSize: "16px", color: "#d9482f" }).setOrigin(0.5);
      return;
    }
    let data: any[] | null = null;
    try {
      const result = await sb.from("leaderboard").select("*").limit(20);
      data = result.data;
    } catch (error) { console.warn("[MZK] Leaderboard unavailable:", error); }
    (data ?? []).forEach((r: any, i: number) => {
      this.add.text(80, 70 + i * 24, `${r.rank}. ${r.username}`, { fontSize: "14px", color: i < 3 ? "#e8b24a" : "#fff" });
      this.add.text(w - 80, 70 + i * 24, `${r.mmr} MMR`, { fontSize: "14px", color: "#7f9aa8" }).setOrigin(1, 0);
    });
  }
}
