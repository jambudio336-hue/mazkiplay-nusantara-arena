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
      this.add.text(w / 2, h / 2, "LEADERBOARD MEMERLUKAN KONEKSI ONLINE", {
        fontSize: "15px", color: "#c8a86a", align: "center", wordWrap: { width: w * 0.8 },
      }).setOrigin(0.5);
      return;
    }
    try {
      const { data } = await sb.from("leaderboard").select("*").limit(20);
      (data ?? []).forEach((r: any, i: number) => {
      this.add.text(80, 70 + i * 24, `${r.rank}. ${r.username}`, { fontSize: "14px", color: i < 3 ? "#e8b24a" : "#fff" });
      this.add.text(w - 80, 70 + i * 24, `${r.mmr} MMR`, { fontSize: "14px", color: "#7f9aa8" }).setOrigin(1, 0);
      });
    } catch {
      this.add.text(w / 2, h / 2, "GAGAL MEMUAT LEADERBOARD · PERIKSA KONEKSI", {
        fontSize: "15px", color: "#d9482f", align: "center", wordWrap: { width: w * 0.8 },
      }).setOrigin(0.5);
    }
  }
}
