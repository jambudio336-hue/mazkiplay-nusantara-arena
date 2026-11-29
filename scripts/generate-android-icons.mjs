import sharp from "sharp";
import { mkdir, access } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(repoRoot, "iiccoon.png");
const source = sharp(sourcePath, { failOn: "error" });
const metadata = await source.metadata();

if (!metadata.width || !metadata.height) {
  throw new Error(`Cannot read dimensions from ${sourcePath}`);
}
if (Math.abs(metadata.width - metadata.height) > 1) {
  throw new Error(`App icon source must be square; got ${metadata.width}x${metadata.height}`);
}
await access(sourcePath);

async function savePng(input, outputPath, width, height = width) {
  await mkdir(dirname(outputPath), { recursive: true });
  await input.resize(width, height, { fit: "cover", position: "centre" }).png().toFile(outputPath);
}

const publicDir = resolve(repoRoot, "public/icons");
await savePng(sharp(sourcePath), resolve(publicDir, "icon-192.png"), 192);
await savePng(sharp(sourcePath), resolve(publicDir, "icon-512.png"), 512);

const androidRes = resolve(repoRoot, "android/app/src/main/res");
const launcherSizes = {
  mdpi: { icon: 48, adaptive: 108 },
  hdpi: { icon: 72, adaptive: 162 },
  xhdpi: { icon: 96, adaptive: 216 },
  xxhdpi: { icon: 144, adaptive: 324 },
  xxxhdpi: { icon: 192, adaptive: 432 },
};

for (const [density, sizes] of Object.entries(launcherSizes)) {
  const mipmapDir = resolve(androidRes, `mipmap-${density}`);
  const icon = sharp(sourcePath);
  await savePng(icon, resolve(mipmapDir, "ic_launcher.png"), sizes.icon);
  await savePng(sharp(sourcePath), resolve(mipmapDir, "ic_launcher_round.png"), sizes.icon);

  const safeArtworkSize = Math.round(sizes.adaptive * 0.68);
  const foreground = sharp({
    create: {
      width: sizes.adaptive,
      height: sizes.adaptive,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  }).composite([
    {
      input: await sharp(sourcePath)
        .resize(safeArtworkSize, safeArtworkSize, { fit: "cover", position: "centre" })
        .png()
        .toBuffer(),
      gravity: "centre",
    },
  ]);
  await foreground.png().toFile(resolve(mipmapDir, "ic_launcher_foreground.png"));
}

const backgroundXml = resolve(androidRes, "values/ic_launcher_background.xml");
await mkdir(dirname(backgroundXml), { recursive: true });
await (await import("node:fs/promises")).writeFile(
  backgroundXml,
  '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0b1116</color>\n</resources>\n',
);

console.log(`Generated PWA and Android launcher icons from ${sourcePath} (${metadata.width}x${metadata.height}).`);
