import Phaser from "phaser";
import { audio } from "../lib/audio";
import { announce } from "../lib/announcer";
import { awardLocalMatch, getLocalProgress } from "../lib/localProgress";

export class ResultScene extends Phaser.Scene {
  constructor() { super("Result"); }
  create(data: any) {
    const { width: w, height: h } = this.scale;
    const progress = awardLocalMatch(!!data.win, Number(data.kills ?? 0));
    this.add.rectangle(w / 2, h / 2, w, h, data.win ? 0x123322 : 0x331414);
    this.add.text(w / 2, h * 0.3, data.win ? "KEMENANGAN" : "KEKALAHAN", { fontSize: "48px", color: data.win ? "#35d07f" : "#d9482f" }).setOrigin(0.5);
    this.add.text(w / 2, h * 0.45, `Kill ${data.kills} · Mati ${data.deaths}`, { fontSize: "18px", color: "#fff" }).setOrigin(0.5);
    this.add.text(w / 2, h * 0.53, `+COIN · SALDO ${progress.coins.toLocaleString("id-ID")}`, { fontSize: "16px", color: "#e8b24a" }).setOrigin(0.5);
    this.add.text(w / 2, h * 0.65, "KEMBALI KE LOBI", { fontSize: "18px", color: "#0b1116", backgroundColor: "#e8b24a", padding: { x: 24, y: 12 } })
      .setOrigin(0.5).setInteractive().on("pointerdown", () => { audio.sfx("tap"); this.scene.start("Lobby"); });

    audio.sfx(data.win ? "victory" : "defeat");
    announce(data.win ? "victory" : "defeat", true);
  }
}
