import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "id.mazkiplay.nusantara",
  appName: "Mazkiplay Nusantara Arena",
  webDir: "dist",
  android: { allowMixedContent: false, webContentsDebuggingEnabled: false },
  plugins: { SplashScreen: { launchAutoHide: true, backgroundColor: "#0b1116" } },
};
export default config;
