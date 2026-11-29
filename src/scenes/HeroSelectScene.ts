import Phaser from "phaser";
import { HEROES } from "../data/heroes";
import { audio } from "../lib/audio";
import { announceHero } from "../lib/announcer";

export class HeroSelectScene extends Phaser.Scene {
  private picked = 0;
  constructor() { super("HeroSelect"); }

  create(data: any) {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x0b1116);
    this.add.text(24, 20, "PILIH HERO", { fontSize: "22px", color: "#e8b24a" });

    HEROES.forEach((hero, i) => {
      const x = 90 + i * 110, y = 120;
      const card = this.add.rectangle(x, y, 96, 130, 0x18232c).setStrokeStyle(2, 0x2b3a46).setInteractive();
      this.add.text(x, y - 40, hero.name.split(" ")[0], { fontSize: "13px", color: "#fff" }).setOrigin(0.5);
      this.add.text(x, y + 40, hero.role, { fontSize: "11px", color: "#7f9aa8" }).setOrigin(0.5);
      card.on("pointerdown", () => {
        audio.unlock();
        audio.sfx("tap");
        announceHero(hero.name);
        this.picked = i;
        this.children.list.filter((o) => (o as any).strokeColor).forEach((o) => (o as any).setStrokeStyle?.(2, 0x2b3a46));
        card.setStrokeStyle(3, 0xe8b24a);
      });
      if (i === 0) card.setStrokeStyle(3, 0xe8b24a);
    });

    this.add.text(w / 2, h * 0.75, "MULAI MATCH", { fontSize: "20px", color: "#0b1116", backgroundColor: "#e8b24a", padding: { x: 30, y: 14 } })
      .setOrigin(0.5).setInteractive().on("pointerdown", () => {
        audio.sfx("cast");
        this.scene.start("Match", { heroId: HEROES[this.picked].id, offline: !!data?.offline });
      });
  }
}
