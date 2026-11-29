import Phaser from "phaser";
import { loginGoogle } from "../lib/auth";
import { profile } from "../lib/supabase";

export class LobbyScene extends Phaser.Scene {
  constructor() { super("Lobby"); }
  create() {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x0b1116);
    this.add.text(w / 2, h * 0.28, "MAZKIplay", { fontSize: "56px", color: "#e8b24a", fontStyle: "bold" }).setOrigin(0.5);
    this.add.text(w / 2, h * 0.36, "NUSANTARA ARENA", { fontSize: "18px", color: "#7f9aa8", letterSpacing: 6 }).setOrigin(0.5);

    this.add.text(w / 2, h * 0.55, "MASUK DENGAN GOOGLE", { fontSize: "18px", color: "#0b1116", backgroundColor: "#e8b24a", padding: { x: 24, y: 12 } })
      .setOrigin(0.5).setInteractive().on("pointerdown", async () => {
        await loginGoogle();
        const p = await profile();
        if (p) this.scene.start("HeroSelect", { coins: p.coins, diamonds: p.diamonds, username: p.username });
      });

    this.add.text(w / 2, h * 0.66, "MAIN OFFLINE (VS BOT)", { fontSize: "16px", color: "#7f9aa8" })
      .setOrigin(0.5).setInteractive().on("pointerdown", () => this.scene.start("HeroSelect", { offline: true }));
  }
}
