import fs from 'node:fs';
import path from 'node:path';
import { CHARACTERS_DATA } from '../src/data/charactersData.js';
import { AUTODRAFT_ANIMATIONS, AUTODRAFT_FRONT_ANIMATIONS } from '../src/data/autodraftAnimations.js';
import { ANIMAL_ANIMATIONS } from '../src/data/animationSystem.js';

const ROOT_DIR = path.resolve('public/assets/characters');
const ANIM_DIR = path.join(ROOT_DIR, 'animations');
const V10_BASE = 'https://assets.autodraft.kr/canvas-animations/characters/V10';
const GAMMA_BASE = 'https://assets.autodraft.kr/canvas-animations/characters/gamma';

fs.mkdirSync(ANIM_DIR, { recursive: true });

async function fetchBufferWithRetry(url, attempts = 3) {
  let lastErr;
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(25000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 350 * (i + 1)));
    }
  }
  throw lastErr;
}

function isValidWebp(buf) {
  return buf.length > 16 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
}

function isValidPng(buf) {
  return buf.length > 16 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
}

async function ensureDownloaded(url, fallbackUrl, destPath, kind) {
  if (fs.existsSync(destPath)) {
    const existing = fs.readFileSync(destPath);
    if (existing.length > 20) {
      if (kind === 'webp' && isValidWebp(existing)) return { bytes: existing.length, cached: true };
      if (kind === 'png' && isValidPng(existing)) return { bytes: existing.length, cached: true };
      if (kind === 'atlas' && existing.toString('utf8').includes('size:')) return { bytes: existing.length, cached: true };
      if (kind === 'json') {
        try {
          JSON.parse(existing.toString('utf8'));
          return { bytes: existing.length, cached: true };
        } catch {
          // Corrupt cached JSON; re-download below
        }
      }
    }
  }

  let buf;
  try {
    buf = await fetchBufferWithRetry(url);
  } catch (err) {
    if (!fallbackUrl) throw err;
    buf = await fetchBufferWithRetry(fallbackUrl);
  }

  if (kind === 'webp' && !isValidWebp(buf)) throw new Error(`Invalid WebP data from ${url}`);
  if (kind === 'png' && !isValidPng(buf)) throw new Error(`Invalid PNG data from ${url}`);
  if (kind === 'json') JSON.parse(buf.toString('utf8'));
  if (kind === 'atlas' && !buf.toString('utf8').includes('size:')) throw new Error(`Invalid atlas from ${url}`);

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buf);
  return { bytes: buf.length, cached: false };
}

async function runPool(items, worker, concurrency = 8) {
  const results = new Array(items.length);
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, next));
  return results;
}

console.log('1. Migrating shared Spine animation banks...');
const sharedBanks = [
  { name: 'default.json', url: `${V10_BASE}/animations/default.json` },
  { name: 'front.json', url: `${V10_BASE}/animations/front.json` },
  { name: 'animal.json', url: `${V10_BASE}/animations/animal.json` }
];
let totalFiles = 0;
let totalBytes = 0;

for (const bank of sharedBanks) {
  const dest = path.join(ANIM_DIR, bank.name);
  const { bytes } = await ensureDownloaded(bank.url, null, dest, 'json');
  totalFiles += 1;
  totalBytes += bytes;
  console.log(`   OK ${bank.name} (${(bytes / 1024).toFixed(1)} KB)`);
}

const baseChars = CHARACTERS_DATA.filter((c) => !c.isFront);
const frontMap = new Map(
  CHARACTERS_DATA.filter((c) => c.isFront).map((c) => [c.baseId || c.id.replace(/_Front$/, ''), c])
);

console.log(`2. Migrating ${baseChars.length} base characters + ${frontMap.size} _Front rigs...`);

const registryEntries = await runPool(baseChars, async (char) => {
  const id = char.id;
  const charDir = path.join(ROOT_DIR, id);
  const isAnimal = char.category === 'Animals';

  const tqfDir = path.join(charDir, 'three-quarter-front');
  const frontDir = path.join(charDir, 'front');
  const sideDir = path.join(charDir, 'side');
  const tqbDir = path.join(charDir, 'three-quarter-back');
  const backDir = path.join(charDir, 'back');
  const charAnimDir = path.join(charDir, 'animations');

  for (const d of [tqfDir, frontDir, sideDir, tqbDir, backDir, charAnimDir]) {
    fs.mkdirSync(d, { recursive: true });
  }

  // Migrate genuine 3/4 Front Spine bundle + portrait
  const jsonDest = path.join(tqfDir, `${id}.json`);
  const atlasDest = path.join(tqfDir, `${id}.atlas`);
  const webpDest = path.join(tqfDir, `${id}.webp`);
  const pngDest = path.join(tqfDir, 'Idle.png');

  const baseFiles = await Promise.all([
    ensureDownloaded(`${V10_BASE}/${id}/${id}.json`, `${GAMMA_BASE}/${id}/${id}.json`, jsonDest, 'json'),
    ensureDownloaded(`${V10_BASE}/${id}/${id}.atlas`, `${GAMMA_BASE}/${id}/${id}.atlas`, atlasDest, 'atlas'),
    ensureDownloaded(`${V10_BASE}/${id}/${id}.webp`, `${GAMMA_BASE}/${id}/${id}.webp`, webpDest, 'webp'),
    ensureDownloaded(char.avatar || `https://assets.autodraft.kr/canvas-animations/characters/${id}/Idle.png`, null, pngDest, 'png').catch(() => ({ bytes: 0, missing: true }))
  ]);

  let charBytes = 0;
  let charFileCount = 0;
  for (const f of baseFiles) {
    if (!f.missing && f.bytes > 0) {
      charFileCount += 1;
      charBytes += f.bytes;
    }
  }

  // Migrate dedicated Front Spine bundle if available (`*_Front`)
  const frontChar = frontMap.get(id);
  let frontMeta = {
    available: false,
    folder: 'front',
    status: 'unavailable_upstream_auth',
    reason: 'No dedicated *_Front Spine rig published on public V10/V11 CDN for this character.'
  };

  if (frontChar) {
    const fId = frontChar.id;
    const fJsonDest = path.join(frontDir, `${fId}.json`);
    const fAtlasDest = path.join(frontDir, `${fId}.atlas`);
    const fWebpDest = path.join(frontDir, `${fId}.webp`);
    const fFiles = await Promise.all([
      ensureDownloaded(`${V10_BASE}/${fId}/${fId}.json`, null, fJsonDest, 'json'),
      ensureDownloaded(`${V10_BASE}/${fId}/${fId}.atlas`, null, fAtlasDest, 'atlas'),
      ensureDownloaded(`${V10_BASE}/${fId}/${fId}.webp`, null, fWebpDest, 'webp')
    ]);
    for (const f of fFiles) {
      charFileCount += 1;
      charBytes += f.bytes;
    }
    frontMeta = {
      available: true,
      folder: 'front',
      rigId: fId,
      status: 'verified',
      json: `/assets/characters/${id}/front/${fId}.json`,
      atlas: `/assets/characters/${id}/front/${fId}.atlas`,
      webp: `/assets/characters/${id}/front/${fId}.webp`,
      sharedBank: '/assets/characters/animations/front.json',
      animationsCount: AUTODRAFT_FRONT_ANIMATIONS.length
    };
  }

  const missingViewStub = (folder, label) => ({
    available: false,
    folder,
    label,
    status: 'unavailable_upstream_auth',
    reason: 'Genuine Spine skeleton/atlas/texture for this angle is gated behind authenticated autodraft.in structure endpoints (HTTP 401) and returns 403 on public V10/V11 buckets.'
  });

  const animationsManifest = {
    characterId: id,
    sharedBanks: isAnimal
      ? { 'front-side': '/assets/characters/animations/animal.json' }
      : {
          'front-side': '/assets/characters/animations/default.json',
          ...(frontChar ? { front: '/assets/characters/animations/front.json' } : {})
        },
    availableClips: isAnimal
      ? ANIMAL_ANIMATIONS.map((a) => a.id)
      : {
          'front-side': AUTODRAFT_ANIMATIONS,
          ...(frontChar ? { front: AUTODRAFT_FRONT_ANIMATIONS } : {})
        }
  };
  fs.writeFileSync(path.join(charAnimDir, 'animations.json'), JSON.stringify(animationsManifest, null, 2));
  charFileCount += 1;

  const manifest = {
    id,
    baseId: char.baseId || id,
    name: char.name,
    category: char.category,
    tags: char.tags || [],
    isAnimal,
    completeSixViews: false,
    verifiedViewsCount: frontChar ? 2 : 1,
    totalRequiredViews: 6,
    views: {
      front: frontMeta,
      'front-side': {
        available: true,
        folder: 'three-quarter-front',
        rigId: id,
        status: 'verified',
        json: `/assets/characters/${id}/three-quarter-front/${id}.json`,
        atlas: `/assets/characters/${id}/three-quarter-front/${id}.atlas`,
        webp: `/assets/characters/${id}/three-quarter-front/${id}.webp`,
        thumbnail: fs.existsSync(pngDest) ? `/assets/characters/${id}/three-quarter-front/Idle.png` : null,
        sharedBank: isAnimal ? '/assets/characters/animations/animal.json' : '/assets/characters/animations/default.json',
        animationsCount: isAnimal ? ANIMAL_ANIMATIONS.length : AUTODRAFT_ANIMATIONS.length
      },
      'left-side': missingViewStub('side', 'Left Side'),
      'right-side': missingViewStub('side', 'Right Side'),
      back: missingViewStub('three-quarter-back', '3/4 Back'),
      'back-2': missingViewStub('back', 'Back')
    }
  };

  fs.writeFileSync(path.join(charDir, 'character.json'), JSON.stringify(manifest, null, 2));
  charFileCount += 1;

  return {
    id,
    name: char.name,
    category: char.category,
    isAnimal,
    hasFront: Boolean(frontChar),
    verifiedViews: frontChar ? ['front', 'front-side'] : ['front-side'],
    missingViews: frontChar ? ['left-side', 'right-side', 'back', 'back-2'] : ['front', 'left-side', 'right-side', 'back', 'back-2'],
    completeSixViews: false,
    filesCount: charFileCount,
    bytes: charBytes
  };
}, 8);

for (const e of registryEntries) {
  totalFiles += e.filesCount;
  totalBytes += e.bytes;
}

const registry = {
  generatedAt: new Date().toISOString(),
  source: 'https://assets.autodraft.kr/canvas-animations/characters/V10 (public unauthenticated CDN)',
  totalBaseCharacters: registryEntries.length,
  dualAngleFrontAndThreeQuarterCount: registryEntries.filter((e) => e.hasFront).length,
  completeSixViewCharacters: 0,
  totalSharedBankFiles: sharedBanks.length,
  totalMigratedFiles: totalFiles,
  totalMigratedMB: Number((totalBytes / (1024 * 1024)).toFixed(2)),
  characters: registryEntries
};

fs.writeFileSync(path.join(ROOT_DIR, 'registry.json'), JSON.stringify(registry, null, 2));
console.log(`DONE! Migrated ${registryEntries.length} characters (${registry.dualAngleFrontAndThreeQuarterCount} with Front+3/4Front), ${totalFiles} files, ${registry.totalMigratedMB} MB.`);
