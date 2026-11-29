import Phaser from "phaser";
import { loginGoogle } from "../lib/auth";
import { profile, sb } from "../lib/supabase";
import { HEROES } from "../data/heroes";
import { audio } from "../lib/audio";
import { announce } from "../lib/announcer";
import { getLocalProgress } from "../lib/localProgress";

export class LobbyScene extends Phaser.Scene {
  private busy = false;
  constructor() { super("Lobby"); }

  async create() {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x0b1116);
    this.add.text(w / 2, h * 0.18, "MAZKIplay", { fontSize: "52px", color: "#e8b24a", fontStyle: "bold" }).setOrigin(0.5);
    this.add.text(w / 2, h * 0.25, "NUSANTARA ARENA", { fontSize: "16px", color: "#7f9aa8" }).setOrigin(0.5);

    const p = await profile();
    const local = getLocalProgress();
    this.add.text(20, 18, p ? `${p.username} · Coin ${p.coins} · Diamond ${p.diamonds}` : `OFFLINE · COIN ${local.coins} · ${local.wins}/${local.matches} MENANG`, { fontSize: "13px", color: "#e8b24a" });

    const sound = this.add.text(w - 24, 20, audio.muted() ? "SUARA: MATI" : "SUARA: HIDUP", { fontSize: "12px", color: "#7f9aa8" })
      .setOrigin(1, 0).setInteractive().on("pointerdown", () => {
        audio.unlock();
        const muted = audio.toggleMute();
        sound.setText(muted ? "SUARA: MATI" : "SUARA: HIDUP");
        audio.sfx("tap");
        if (!muted) announce("welcome");
      });

    const btn = (y: number, text: string, cb: () => void) =>
      this.add.text(w / 2, y, text, { fontSize: "16px", color: "#0b1116", backgroundColor: "#e8b24a", padding: { x: 22, y: 11 }, fixedWidth: 280, align: "center" })
        .setOrigin(0.5).setInteractive().on("pointerdown", () => { audio.unlock(); audio.sfx("tap"); cb(); });

    btn(h * 0.37, "LOGIN ONLINE (NANTI)", async () => { await loginGoogle(); });
    btn(h * 0.46, "SOLO VS KOMPUTER", () => this.scene.start("HeroSelect", { offline: true, bots: true }));
    btn(h * 0.55, "MABAR HOTSPOT / LAN", () => this.add.text(w/2,h*0.32,"FITUR LAN SEDANG DISIAPKAN",{fontSize:"15px",color:"#e8b24a"}).setOrigin(0.5));
    btn(h * 0.64, "LATIHAN OFFLINE", () => this.scene.start("HeroSelect", { offline: true, bots: true }));
    btn(h * 0.73, "SHOP HERO", () => this.scene.launch("Shop"));
    btn(h * 0.82, "GACHA PUSAKA", () => this.scene.launch("Gacha"));
    btn(h * 0.91, "LEADERBOARD", () => this.scene.launch("Board"));

    audio.unlock();
    audio.startMusic();
    announce("welcome", true);
  }

  private async vsBot() {
    if (!sb) return this.scene.start("Match", { heroId: HEROES[0].id });
    if (this.busy) return;
    this.busy = true;
    const note = this.add.text(this.scale.width / 2, this.scale.height * 0.32, "MENCARI ARENA...", { fontSize: "13px", color: "#35d07f" }).setOrigin(0.5);

    const { data } = await sb.functions.invoke("match-bot", { body: { heroId: HEROES[0].id } });
    this.busy = false;
    note.destroy();

    if (data?.ok) this.scene.start("Match", { heroId: HEROES[0].id, matchId: data.matchId, botSlots: data.botSlots });
    else this.add.text(this.scale.width / 2, this.scale.height * 0.32, "GAGAL, COBA LAGI", { fontSize: "13px", color: "#d9482f" }).setOrigin(0.5);
  }

  private async queue() {
    const client = sb;
    if (!client) return this.scene.start("Match", { heroId: HEROES[0].id });
    const uid = (await client.auth.getUser()).data.user?.id;
    if (!uid) return announce("lock");
    this.add.text(this.scale.width / 2, this.scale.height * 0.32, "ANTRE...", { fontSize: "13px", color: "#35d07f" }).setOrigin(0.5).setName("q");
    // The Edge Function owns queue writes; never write matchmaking rows from the client.
    const t = this.time.addEvent({
      delay: 2500, loop: true, callback: async () => {
        const { data } = await client.functions.invoke("queue-join", { body: { heroId: HEROES[0].id } });
        if (data?.state === "matched") { t.remove(); this.scene.start("Match", { heroId: HEROES[0].id, matchId: data.matchId }); }
      },
    });
  }
}
