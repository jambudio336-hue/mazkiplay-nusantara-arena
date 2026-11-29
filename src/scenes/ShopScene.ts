import Phaser from "phaser";
import { HEROES } from "../data/heroes";
import { sb } from "../lib/supabase";

export class ShopScene extends Phaser.Scene {
  constructor() { super("Shop"); }
  create() {
    const { width: w, height: h } = this.scale;
    this.add.rectangle(w / 2, h / 2, w, h, 0x0b1116, 0.96).setScrollFactor(0);
    this.add.text(w / 2, 26, "SHOP HERO", { fontSize: "22px", color: "#e8b24a" }).setOrigin(0.5);
    this.add.text(w - 30, 26, "TUTUP", { fontSize: "14px", color: "#7f9aa8" }).setOrigin(1, 0.5).setInteractive().on("pointerdown", () => this.scene.stop());
    if (!sb) {
      this.add.text(w / 2, h / 2, "SHOP ONLINE BELUM TERHUBUNG\nAtur kredensial Supabase untuk membeli hero.", {
        fontSize: "16px", color: "#c8a86a", align: "center", lineSpacing: 12,
      }).setOrigin(0.5);
      return;
    }
    const client = sb;

    HEROES.forEach((hero, i) => {
      const x = 120 + (i % 4) * 190, y = 130 + Math.floor(i / 4) * 150;
      this.add.rectangle(x, y, 170, 130, 0x18232c).setStrokeStyle(2, 0x2b3a46);
      this.add.text(x, y - 40, hero.name, { fontSize: "13px", color: "#fff" }).setOrigin(0.5);
      this.add.text(x, y - 20, hero.weapon, { fontSize: "11px", color: "#7f9aa8" }).setOrigin(0.5);
      const label = hero.id === "rahnawa" ? "120 Diamond" : "8000 Coin";
      this.add.text(x, y + 40, label, { fontSize: "13px", color: "#e8b24a", backgroundColor: "#0b1116", padding: { x: 10, y: 6 } })
        .setOrigin(0.5).setInteractive().on("pointerdown", async () => {
          const { data } = await client.functions.invoke("shop-buy", { body: { heroId: hero.id } });
          this.add.text(x, y + 12, data?.ok ? "TERBELI" : "GAGAL", { fontSize: "11px", color: data?.ok ? "#35d07f" : "#d9482f" }).setOrigin(0.5).setName(`r${hero.id}`);
        });
    });
  }
}
