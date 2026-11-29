import Phaser from "phaser";
import { loginGoogle } from "../lib/auth";
import { profile, sb } from "../lib/supabase";
import { HEROES } from "../data/heroes";

export class LobbyScene extends Phaser.Scene {
  private coins = 0; private diamonds = 0; private username = "";
  constructor() { super("Lobby"); }

  async create() {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x0b1116);
    this.add.text(w / 2, h * 0.2, "MAZKIplay", { fontSize: "52px", color: "#e8b24a", fontStyle: "bold" }).setOrigin(0.5);
    this.add.text(w / 2, h * 0.27, "NUSANTARA ARENA", { fontSize: "16px", color: "#7f9aa8", letterSpacing: 6 }).setOrigin(0.5);

    const p = await profile();
    if (p) {
      this.coins = p.coins; this.diamonds = p.diamonds; this.username = p.username;
      this.add.text(20, 16, `${p.username}`, { fontSize: "14px", color: "#fff" }).setName("who");
      this.add.text(20, 38, `Coin ${p.coins} · Diamond ${p.diamonds}`, { fontSize: "13px", color: "#e8b24a" }).setName("wallet");
    }

    const btn = (y: number, text: string, cb: () => void) =>
      this.add.text(w / 2, y, text, { fontSize: "16px", color: "#0b1116", backgroundColor: "#e8b24a", padding: { x: 22, y: 11 }, fixedWidth: 260, align: "center" })
        .setOrigin(0.5).setInteractive().on("pointerdown", cb);

    btn(h * 0.4, "MASUK GOOGLE", async () => { await loginGoogle(); });
    btn(h * 0.49, "MABAR ONLINE", () => this.queue());
    btn(h * 0.58, "MAIN OFFLINE (BOT)", () => this.scene.start("HeroSelect", { offline: true }));
    btn(h * 0.67, "SHOP HERO", () => this.scene.launch("Shop"));
    btn(h * 0.76, "GACHA PUSAKA", () => this.scene.launch("Gacha"));
    btn(h * 0.85, "LEADERBOARD", () => this.scene.launch("Board"));

    if (sb) {
      sb.auth.onAuthStateChange(async (_e, s) => {
        if (s) { const np = await profile(); if (np) this.scene.restart(); }
      });
    }
  }

  private async queue() {
    if (!sb) return this.scene.start("HeroSelect", { offline: true });
    this.add.text(this.scale.width / 2, this.scale.height * 0.33, "ANTRE...", { fontSize: "14px", color: "#35d07f" }).setOrigin(0.5).setName("q");
    await sb.from("queue").upsert({ user_id: (await sb.auth.getUser()).data.user!.id, hero_id: HEROES[0].id });
    const t = this.time.addEvent({
      delay: 2500, loop: true, callback: async () => {
        const { data } = await sb.functions.invoke("queue-join", { body: { heroId: HEROES[0].id } });
        if (data?.state === "matched") { t.remove(); this.scene.start("Match", { heroId: HEROES[0].id, matchId: data.matchId }); }
      },
    });
  }
}
