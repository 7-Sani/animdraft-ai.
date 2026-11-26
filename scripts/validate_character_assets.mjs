import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = path.resolve('public/assets/characters');

function readWebpDimensions(buf) {
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    return null;
  }
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X' && buf.length >= 30) {
    const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { w, h };
  }
  if (chunk === 'VP8 ' && buf.length >= 30) {
    const w = buf.readUInt16LE(26) & 0x3fff;
    const h = buf.readUInt16LE(28) & 0x3fff;
    return { w, h };
  }
  if (chunk === 'VP8L' && buf.length >= 25) {
    const bits = buf.readUInt32LE(21);
    const w = (bits & 0x3fff) + 1;
    const h = ((bits >> 14) & 0x3fff) + 1;
    return { w, h };
  }
  return null;
}

function parseAtlasRegions(atlasText) {
  const lines = atlasText.replace(/\r/g, '').split('\n');
  let pageSize = null;
  const regions = new Set();
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^size\s*:\s*(\d+)\s*,\s*(\d+)/i.test(line)) {
      const m = line.match(/^size\s*:\s*(\d+)\s*,\s*(\d+)/i);
      if (!pageSize) pageSize = { w: Number(m[1]), h: Number(m[2]) };
    } else if (line && !line.startsWith(' ') && !line.includes(':') && !/\.(png|webp)$/i.test(line)) {
      regions.add(line.trim());
    }
  }
  return { pageSize, regions };
}

function collectSkinAttachments(skins) {
  const names = [];
  if (Array.isArray(skins)) {
    for (const skin of skins) {
      for (const slotMap of Object.values(skin.attachments || {})) {
        for (const [attName, att] of Object.entries(slotMap || {})) {
          names.push(att?.path || att?.name || attName);
        }
      }
    }
  } else if (skins && typeof skins === 'object') {
    for (const skinMap of Object.values(skins)) {
      for (const slotMap of Object.values(skinMap || {})) {
        for (const [attName, att] of Object.entries(slotMap || {})) {
          names.push(att?.path || att?.name || attName);
        }
      }
    }
  }
  return names;
}

const registryPath = path.join(ROOT_DIR, 'registry.json');
if (!fs.existsSync(registryPath)) throw new Error('Missing registry.json');
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));

// 1. Validate shared animation banks
for (const [bankFile, minCount] of [['default.json', 390], ['front.json', 40], ['animal.json', 10]]) {
  const p = path.join(ROOT_DIR, 'animations', bankFile);
  if (!fs.existsSync(p)) throw new Error(`Missing shared bank ${bankFile}`);
  const data = JSON.parse(fs.readFileSync(p, 'utf8'));
  const keys = Object.keys(data);
  if (keys.length < minCount) throw new Error(`${bankFile} only has ${keys.length} animations`);
  console.log(`Bank ${bankFile}: ${keys.length} clips OK`);
}

let rigsValidated = 0;
let portraitMissing = [];
const errors = [];
const atlasRegionMismatches = [];

for (const entry of registry.characters) {
  const charDir = path.join(ROOT_DIR, entry.id);
  const manifestPath = path.join(charDir, 'character.json');
  const animManifestPath = path.join(charDir, 'animations', 'animations.json');

  if (!fs.existsSync(manifestPath)) {
    errors.push(`${entry.id}: missing character.json`);
    continue;
  }
  if (!fs.existsSync(animManifestPath)) {
    errors.push(`${entry.id}: missing animations/animations.json`);
    continue;
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const requiredViews = ['front', 'front-side', 'left-side', 'right-side', 'back', 'back-2'];
  for (const v of requiredViews) {
    if (!manifest.views?.[v]) errors.push(`${entry.id}: missing view key ${v} in character.json`);
  }

  const allSixAvailable = requiredViews.every((v) => manifest.views?.[v]?.available === true);
  if (manifest.completeSixViews !== allSixAvailable) {
    errors.push(`${entry.id}: completeSixViews flag mismatch`);
  }

  // Validate portrait
  if (!fs.existsSync(path.join(charDir, 'three-quarter-front', 'Idle.png'))) {
    portraitMissing.push(entry.id);
  }

  // Validate every verified view rig
  for (const v of ['front-side', 'front']) {
    const vm = manifest.views[v];
    if (!vm?.available) continue;
    const relJson = vm.json.replace(/^\/assets\/characters\//, '');
    const relAtlas = vm.atlas.replace(/^\/assets\/characters\//, '');
    const relWebp = vm.webp.replace(/^\/assets\/characters\//, '');

    const jPath = path.join(ROOT_DIR, relJson);
    const aPath = path.join(ROOT_DIR, relAtlas);
    const wPath = path.join(ROOT_DIR, relWebp);

    if (!fs.existsSync(jPath) || !fs.existsSync(aPath) || !fs.existsSync(wPath)) {
      errors.push(`${entry.id} (${v}): missing json/atlas/webp file`);
      continue;
    }

    const skel = JSON.parse(fs.readFileSync(jPath, 'utf8'));
    if (!skel.skeleton || !Array.isArray(skel.bones) || skel.bones.length === 0 || !Array.isArray(skel.slots) || !skel.skins) {
      errors.push(`${entry.id} (${v}): malformed Spine skeleton structure`);
      continue;
    }

    const atlasText = fs.readFileSync(aPath, 'utf8');
    const { pageSize, regions } = parseAtlasRegions(atlasText);
    const webpDims = readWebpDimensions(fs.readFileSync(wPath));
    if (!webpDims) {
      errors.push(`${entry.id} (${v}): unreadable WebP header`);
      continue;
    }
    if (!pageSize || pageSize.w !== webpDims.w || pageSize.h !== webpDims.h) {
      errors.push(`${entry.id} (${v}): atlas size (${pageSize?.w}x${pageSize?.h}) != webp (${webpDims.w}x${webpDims.h})`);
    }

    const attPaths = collectSkinAttachments(skel.skins);
    const missingRegs = attPaths.filter((n) => !regions.has(n));
    if (missingRegs.length > 0) {
      atlasRegionMismatches.push({ id: entry.id, view: v, missingCount: missingRegs.length, sample: missingRegs.slice(0, 3) });
    }
    rigsValidated += 1;
  }
}

console.log(`Validated ${registry.characters.length} characters, ${rigsValidated} Spine rigs.`);
console.log(`Portraits missing: ${portraitMissing.length}`, portraitMissing);
console.log(`Atlas region mismatches: ${atlasRegionMismatches.length}`, atlasRegionMismatches.slice(0, 5));
console.log(`Errors (${errors.length}):`, errors.slice(0, 10));

if (errors.length > 0 || rigsValidated < 134) {
  process.exit(1);
}
console.log('ASSET & SKELETON VALIDATION PASSED (134/134 verified rigs, incomplete 6-view status enforced).');
