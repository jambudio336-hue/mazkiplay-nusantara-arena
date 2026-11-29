import Phaser from "phaser";
import type { Skill } from "../data/heroes";

export class Hud {
  private cd: number[] = [0, 0, 0];
  private btn: Phaser.GameObjects.Rectangle[] = [];
  private label: Phaser.GameObjects.Text[] = [];
  private net?: Phaser.GameObjects.Text;

  constructor(private scene: Phaser.Scene, skills: Skill[], onCast: (i: number) => void) {
    const { width, height } = scene.scale;
    skills.forEach((sk, i) => {
      const x = width - 90 - i * 84, y = height - 100;
      const r = scene.add.rectangle(x, y, 68, 68, 0x18232c).setStrokeStyle(2, 0xe8b24a).setScrollFactor(0).setDepth(50).setInteractive();
      const t = scene.add.text(x, y, String(i + 1), { fontSize: "20px", color: "#e8b24a" }).setOrigin(0.5).setScrollFactor(0).setDepth(51);
      const c = scene.add.text(x, y - 4, "", { fontSize: "16px", color: "#fff" }).setOrigin(0.5).setScrollFactor(0).setDepth(52);
      r.on("pointerdown", () => { if (this.cd[i] <= 0) { this.cd[i] = sk.cd; onCast(i); } });
      this.btn.push(r); this.label.push(c);
    });
    this.net = scene.add.text(20, 44, "", { fontSize: "12px", color: "#7f9aa8" }).setScrollFactor(0).setDepth(60);
    scene.events.on("update", this.tick, this);
  }

  setNet(t: string) { this.net?.setText(t); }

  private tick(_t: number, d: number) {
    this.cd.forEach((v, i) => {
      if (v > 0) { this.cd[i] = Math.max(0, v - d); this.label[i].setText((this.cd[i] / 1000).toFixed(1)); }
      else this.label[i].setText("");
      this.btn[i].setAlpha(this.cd[i] > 0 ? 0.4 : 1);
    });
  }
}
