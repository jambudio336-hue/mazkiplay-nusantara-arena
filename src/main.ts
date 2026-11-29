import Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { LobbyScene } from "./scenes/LobbyScene";
import { HeroSelectScene } from "./scenes/HeroSelectScene";
import { MatchScene } from "./scenes/MatchScene";
import { ResultScene } from "./scenes/ResultScene";
import { ShopScene } from "./scenes/ShopScene";
import { GachaScene } from "./scenes/GachaScene";
import { BoardScene } from "./scenes/BoardScene";
import { audio } from "./lib/audio";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#0b1116",
  render: { antialias: false, pixelArt: false, roundPixels: true, powerPreference: "low-power" },
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: "arcade", arcade: { debug: false } },
  scene: [BootScene, LobbyScene, HeroSelectScene, MatchScene, ResultScene, ShopScene, GachaScene, BoardScene],
});

document.addEventListener("pointerdown", () => audio.unlock(), { once: true });
