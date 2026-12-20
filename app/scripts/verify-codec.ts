/**
 * End-to-end verification of the EllesmereUI lossless codec against the real
 * in-game `importString` exported from WoW.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decodeEllesmereString, exportEllesmereString } from "../src/codec/profileCodec.ts";
import { LuaTable, luaDeepEqual } from "../src/codec/luaSerializer.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const importStringPath = fs.existsSync(path.resolve(__dirname, "../../importString.txt"))
  ? path.resolve(__dirname, "../../importString.txt")
  : path.resolve(__dirname, "../../importString");
const originalStr = fs.readFileSync(importStringPath, "utf8").trim();

console.log("=== 1. Decoding real WoW importString ===");
const decoded = decodeEllesmereString(originalStr);
if (!decoded.ok) {
  console.error("DECODE FAILED:", decoded.error);
  process.exit(1);
}
const p = decoded.payload;
console.log(`OK! kind=${p.kind}, version=${p.version}, client=${p.client}, profile="${p.profileName}"`);
console.log(`Addons (${p.addonNames.length}): ${p.addonNames.join(", ")}`);
console.log(`Stats: ${p.stats.encodedChars} chars -> ${p.stats.compressedBytes} compressed B -> ${p.stats.serializedBytes} Lua B`);

console.log("\n=== 2. Pure Round-Trip (no edits — UnitFrames + Nameplates) ===");
const ufCopy = structuredClone(p.unitFramesRaw!);
const npCopy = structuredClone(p.nameplatesRaw!);
const reEncoded = exportEllesmereString({
  basePayload: p,
  unitFramesData: ufCopy,
  nameplatesData: npCopy,
  mode: "preserve",
  client: p.client,
});
const decoded2 = decodeEllesmereString(reEncoded);
if (!decoded2.ok) {
  console.error("RE-DECODE FAILED:", decoded2.error);
  process.exit(1);
}

const isExact = luaDeepEqual(p.rawRoot, decoded2.payload.rawRoot);
console.log("Deep LuaTable equality (including all 18 addons & key types):", isExact);
if (!isExact) {
  // Diagnose any diff
  const data1 = p.rawRoot.get("data") as LuaTable;
  const data2 = decoded2.payload.rawRoot.get("data") as LuaTable;
  for (const [k, v] of data1.hash.entries()) {
    if (!luaDeepEqual(v, data2.hash.get(k))) {
      console.error("Diff in data key:", k);
    }
  }
  process.exit(1);
}

console.log("\n=== 3. Mutate UnitFrames & Verify Non-UF Addons Untouched ===");
const editedUF = structuredClone(p.unitFramesRaw!) as Record<string, any>;
const prevWidth = editedUF.player.frameWidth;
editedUF.player.frameWidth = 240;
editedUF.player.healthHeight = 52;
editedUF.target.powerPosition = "above";

const mutatedStr = exportEllesmereString({
  basePayload: p,
  unitFramesData: editedUF,
  mode: "preserve",
  client: "forever",
});
const decoded3 = decodeEllesmereString(mutatedStr);
if (!decoded3.ok) {
  console.error("MUTATED RE-DECODE FAILED:", decoded3.error);
  process.exit(1);
}
const uf3 = decoded3.payload.unitFramesRaw as Record<string, any>;
if (uf3.player.frameWidth !== 240 || uf3.player.healthHeight !== 52 || uf3.target.powerPosition !== "above") {
  console.error("Mutation was not preserved!");
  process.exit(1);
}
if (decoded3.payload.client !== "forever") {
  console.error("Forever client stamp was not preserved!");
  process.exit(1);
}
// Verify another addon (EllesmereUIActionBars, EllesmereUINameplates) is 100% identical
const getAddon = (root: LuaTable, name: string) => {
  const data = root.get("data") as LuaTable;
  const profs = data.get("profiles") as LuaTable;
  const prof = profs.get(p.profileName) as LuaTable;
  const addons = prof.get("addons") as LuaTable;
  return addons.get(name);
};
for (const addon of p.addonNames) {
  if (addon === "EllesmereUIUnitFrames") continue;
  const a1 = getAddon(p.rawRoot, addon);
  const a3 = getAddon(decoded3.payload.rawRoot, addon);
  if (!luaDeepEqual(a1, a3)) {
    console.error(`Untouched addon ${addon} drifted!`);
    process.exit(1);
  }
}
console.log(`OK! player.frameWidth changed ${prevWidth} -> 240; all ${p.addonNames.length - 1} other addons 100% bit-exact!`);

console.log("\n=== 4. UnitFrames-Only Partial Export (WoW Forever) ===");
const partialStr = exportEllesmereString({
  basePayload: p,
  unitFramesData: editedUF,
  mode: "unitframes_only",
  client: "forever",
});
const decodedPartial = decodeEllesmereString(partialStr);
if (!decodedPartial.ok) {
  console.error("PARTIAL RE-DECODE FAILED:", decodedPartial.error);
  process.exit(1);
}
console.log(
  `OK! Partial export: ${partialStr.length} chars, kind=${decodedPartial.payload.kind}, client=${decodedPartial.payload.client}, addons=[${decodedPartial.payload.addonNames.join(",")}]`
);

console.log("\n=== 5. Mutate Nameplates & Verify Non-NP Addons Untouched ===");
const editedNP = structuredClone(p.nameplatesRaw!) as Record<string, any>;
const prevNpW = editedNP.healthBarWidth;
editedNP.healthBarWidth = 24;
editedNP.healthBarHeight = 20;
editedNP.showTargetArrows = true;
editedNP.targetScale = 115;

const npMutatedStr = exportEllesmereString({
  basePayload: p,
  nameplatesData: editedNP,
  mode: "preserve",
  client: "forever",
});
const decodedNP = decodeEllesmereString(npMutatedStr);
if (!decodedNP.ok) {
  console.error("NP MUTATED RE-DECODE FAILED:", decodedNP.error);
  process.exit(1);
}
const np5 = decodedNP.payload.nameplatesRaw as Record<string, any>;
if (np5.healthBarWidth !== 24 || np5.healthBarHeight !== 20 || np5.targetScale !== 115) {
  console.error("Nameplates mutation was not preserved!");
  process.exit(1);
}
for (const addon of p.addonNames) {
  if (addon === "EllesmereUINameplates") continue;
  const a1 = getAddon(p.rawRoot, addon);
  const a5 = getAddon(decodedNP.payload.rawRoot, addon);
  if (!luaDeepEqual(a1, a5)) {
    console.error(`Untouched addon ${addon} drifted during Nameplates export!`);
    process.exit(1);
  }
}
console.log(`OK! healthBarWidth changed ${prevNpW} -> 24; all ${p.addonNames.length - 1} other addons 100% bit-exact!`);

console.log("\n=== 6. Nameplates-Only Partial Export ===");
const npPartialStr = exportEllesmereString({
  basePayload: p,
  nameplatesData: editedNP,
  mode: "nameplates_only",
  client: "forever",
});
const decodedNpPartial = decodeEllesmereString(npPartialStr);
if (!decodedNpPartial.ok || decodedNpPartial.payload.addonNames.join(",") !== "EllesmereUINameplates") {
  console.error("NP PARTIAL RE-DECODE FAILED");
  process.exit(1);
}
console.log(
  `OK! NP Partial export: ${npPartialStr.length} chars, addons=[${decodedNpPartial.payload.addonNames.join(",")}]`
);

console.log("\nALL CODEC TESTS PASSED!");
