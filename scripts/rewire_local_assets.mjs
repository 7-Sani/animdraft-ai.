import fs from 'node:fs';
import path from 'node:path';

const manifest = JSON.parse(fs.readFileSync(path.resolve('public', 'assets', 'site-assets-manifest.json'), 'utf8'));
const charRegistry = JSON.parse(fs.readFileSync(path.resolve('public', 'assets', 'characters', 'registry.json'), 'utf8'));

const replacements = new Map(Object.entries(manifest.urlToLocal));

// Build exact CDN -> local character URLs for charactersData.js & UI pages
for (const c of charRegistry.characters) {
  const portraitLocal = `/assets/characters/${c.id}/three-quarter-front/Idle.png`;
  replacements.set(`https://assets.autodraft.kr/canvas-animations/characters/${c.id}/Idle.png`, portraitLocal);
  replacements.set(`https://assets.autodraft.kr/canvas-animations/characters/V10/${c.id}/${c.id}.atlas`, `/assets/characters/${c.id}/three-quarter-front/${c.id}.atlas`);
  replacements.set(`https://assets.autodraft.kr/canvas-animations/characters/V10/${c.id}/${c.id}.json`, `/assets/characters/${c.id}/three-quarter-front/${c.id}.json`);
  replacements.set(`https://assets.autodraft.kr/canvas-animations/characters/V10/${c.id}/${c.id}.webp`, `/assets/characters/${c.id}/three-quarter-front/${c.id}.webp`);
  if (c.hasFront) {
    const fid = `${c.id}_Front`;
    replacements.set(`https://assets.autodraft.kr/canvas-animations/characters/${fid}/Idle.png`, portraitLocal);
    replacements.set(`https://assets.autodraft.kr/canvas-animations/characters/V10/${fid}/${fid}.atlas`, `/assets/characters/${c.id}/front/${fid}.atlas`);
    replacements.set(`https://assets.autodraft.kr/canvas-animations/characters/V10/${fid}/${fid}.json`, `/assets/characters/${c.id}/front/${fid}.json`);
    replacements.set(`https://assets.autodraft.kr/canvas-animations/characters/V10/${fid}/${fid}.webp`, `/assets/characters/${c.id}/front/${fid}.webp`);
  }
}

// Replace Talking2_Hand_Part.gif with verified local Talking.gif
replacements.set('https://assets.autodraft.kr/canvas-animations/thumbnails/Talking2_Hand_Part.gif', '/assets/animations/thumbnails/Talking.gif');

// Sort longest keys first so URLs with query strings match before clean prefixes
const sortedPairs = [...replacements.entries()]
  .filter(([orig, local]) => orig && local && fs.existsSync(path.resolve('public', local.replace(/^\//, ''))))
  .sort((a, b) => b[0].length - a[0].length);

const SKIP_FILES = new Set([
  path.normalize('src/utils/spineConverter.js') // preserve fallback CDN URLs in failover helper
]);

let filesUpdated = 0;
let totalReplacements = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!/\.(js|jsx|json|css|html)$/.test(entry.name)) continue;
    const rel = path.normalize(path.relative(process.cwd(), full));
    if (SKIP_FILES.has(rel)) continue;

    let content = fs.readFileSync(full, 'utf8');
    let next = content;
    let fileCount = 0;
    for (const [orig, local] of sortedPairs) {
      if (next.includes(orig)) {
        const parts = next.split(orig);
        fileCount += parts.length - 1;
        next = parts.join(local);
      }
    }
    if (next !== content) {
      fs.writeFileSync(full, next, 'utf8');
      filesUpdated += 1;
      totalReplacements += fileCount;
      console.log(`Rewired ${fileCount} refs in ${rel}`);
    }
  }
}

walk('src');
console.log(`DONE! Rewired ${totalReplacements} URL references across ${filesUpdated} files.`);

const remaining = [];
function auditRemaining(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) auditRemaining(full);
    else if (/\.(js|jsx|css|json)$/.test(entry.name)) {
      const rel = path.normalize(path.relative(process.cwd(), full));
      if (SKIP_FILES.has(rel)) continue;
      const t = fs.readFileSync(full, 'utf8');
      for (const m of t.matchAll(/https?:\/\/[^"'`)\s<>\\]*autodraft[^"'`)\s<>\\]*/g)) {
        remaining.push(`${rel}: ${m[0]}`);
      }
    }
  }
}
auditRemaining('src');
console.log(`REMAINING_CDN_REFS: ${remaining.length}`);
if (remaining.length > 0) console.log(remaining.slice(0, 60));
