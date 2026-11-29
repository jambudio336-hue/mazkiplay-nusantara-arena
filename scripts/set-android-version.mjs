import { readFileSync, writeFileSync } from "node:fs";

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const gradlePath = new URL("../android/app/build.gradle", import.meta.url);
let gradle = readFileSync(gradlePath, "utf8");
const match = packageJson.version.match(/^(\d+)\.(\d+)\.(\d+)$/);
if (!match) throw new Error(`Expected a stable semver version, received: ${packageJson.version}`);
const [, majorText, minorText, patchText] = match;
const major = Number(majorText);
const minor = Number(minorText);
const patch = Number(patchText);
const versionCode = major * 1_000_000 + minor * 1_000 + patch;
if (!Number.isSafeInteger(versionCode) || versionCode < 1 || versionCode > 2_100_000_000) {
  throw new Error(`Version ${packageJson.version} cannot be represented as an Android versionCode.`);
}
if (!/versionCode\s+\d+/.test(gradle) || !/versionName\s+"[^"]*"/.test(gradle)) {
  throw new Error("Could not find Android versionCode and versionName in build.gradle.");
}
const versionedGradle = gradle
  .replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
  .replace(/versionName\s+"[^"]*"/, `versionName "${packageJson.version}"`);
writeFileSync(gradlePath, versionedGradle);
console.log(`Android version set to ${packageJson.version} (${versionCode}).`);
