import Phaser from "phaser";
import { SplashScreen } from "@capacitor/splash-screen";
import { BootScene } from "./scenes/BootScene";
import { LobbyScene } from "./scenes/LobbyScene";
import { HeroSelectScene } from "./scenes/HeroSelectScene";
import { MatchScene } from "./scenes/MatchScene";
import { ResultScene } from "./scenes/ResultScene";
import { ShopScene } from "./scenes/ShopScene";
import { GachaScene } from "./scenes/GachaScene";
import { BoardScene } from "./scenes/BoardScene";
import { audio } from "./lib/audio";

let game: Phaser.Game | null = null;

function showStartupError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  let panel = document.getElementById("mzk-startup-error");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "mzk-startup-error";
    panel.style.cssText = "position:fixed;inset:0;z-index:99999;background:#0b1116;color:#fff;padding:28px;font:14px/1.5 system-ui;overflow:auto;white-space:pre-wrap";
    document.body.appendChild(panel);
  }
  panel.textContent = "NUSANTARA ARENA GAGAL MEMULAI\n\n" + message + "\n\nTutup aplikasi lalu buka kembali. Jika masalah berulang, kirim tangkapan layar ini ke tim pengembang.";
}

function startGame() {
  if (game) return;
  const parent = document.getElementById("game");
  if (!parent) {
    showStartupError(new Error("Elemen game tidak ditemukan."));
    return;
  }

  try {
    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      backgroundColor: "#0b1116",
      render: {
        antialias: false,
        roundPixels: true,
        powerPreference: "low-power",
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1600,
        height: 900,
        expandParent: true,
      },
      physics: { default: "arcade", arcade: { debug: false } },
      scene: [BootScene, LobbyScene, HeroSelectScene, MatchScene, ResultScene, ShopScene, GachaScene, BoardScene],
      callbacks: {
        postBoot: () => {
          // Hide the native splash only after Phaser has initialized successfully.
          SplashScreen.hide().catch(() => {});
        },
      },
    });
  } catch (error) {
    showStartupError(error);
  }
}

window.addEventListener("error", event => {
  console.error("[MZK] Runtime error:", event.error ?? event.message);
  if (game) showStartupError(event.error ?? event.message);
});
window.addEventListener("unhandledrejection", event => {
  console.error("[MZK] Unhandled promise rejection:", event.reason);
  if (game) showStartupError(event.reason ?? "Unhandled promise rejection");
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startGame, { once: true });
} else {
  startGame();
}

document.addEventListener("pointerdown", () => {
  audio.unlock();
  audio.startMusic();
}, { once: true });
