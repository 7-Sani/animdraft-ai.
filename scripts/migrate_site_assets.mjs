import fs from 'node:fs';
import path from 'node:path';
import { BACKGROUND_PRESETS } from '../src/data/backgroundsData.js';
import { templatesData } from '../src/data/templatesData.js';
import { ALL_PROPS } from '../src/data/propsData.js';
import { channelsData } from '../src/data/channelsData.js';
import ANIM_THUMBS from '../src/data/autodraftAnimationThumbnails.js';
import { AUTODRAFT_FRONT_ANIMATIONS } from '../src/data/autodraftAnimations.js';

const PUBLIC_ASSETS = path.resolve('public', 'assets');

function slugifyChannel(name, ext = '.jpg') {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${clean || 'channel'}${ext}`;
}

function isValidMediaBuffer(buf, ext) {
  if (!buf || buf.length < 32) return false;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isWebp = buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
  const hdr6 = buf.subarray(0, 6).toString('ascii');
  const isGif = hdr6 === 'GIF89a' || hdr6 === 'GIF87a';

  if (ext === '.png' || ext === '.webp' || ext === '.jpg' || ext === '.jpeg') {
    // Some CDN images with .png/.jpg extensions actually serve optimized WebP payloads
    return isPng || isWebp || isJpg;
  }
  if (ext === '.gif') {
    return isGif;
  }
  if (ext === '.ico') {
    return (buf[0] === 0x00 && buf[1] === 0x00 && (buf[2] === 0x01 || buf[2] === 0x02)) || isPng;
  }
  if (ext === '.webm') {
    return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  }
  if (ext === '.mp4') {
    return buf.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  return true;
}

async function fetchWithFailover(urls, destPath) {
  const ext = path.extname(destPath).toLowerCase();
  if (fs.existsSync(destPath)) {
    const existing = fs.readFileSync(destPath);
    if (isValidMediaBuffer(existing, ext)) {
      return { bytes: existing.length, cached: true, url: urls[0] };
    }
  }

  let lastErr;
  for (const rawUrl of urls) {
    const encoded = rawUrl.includes('%') ? rawUrl : encodeURI(rawUrl);
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const res = await fetch(encoded);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (!isValidMediaBuffer(buf, ext)) {
          throw new Error(`Invalid magic header for ${ext} (${buf.length} bytes)`);
        }
        fs.mkdirSync(path.dirname(destPath), { recursive: true });
        fs.writeFileSync(destPath, buf);
        return { bytes: buf.length, cached: false, url: rawUrl };
      } catch (err) {
        lastErr = err;
      }
    }
  }
  throw lastErr || new Error(`Failed to fetch ${urls.join(', ')}`);
}

async function runPool(items, concurrency, worker) {
  let idx = 0;
  let completed = 0;
  const results = new Array(items.length);
  const workers = Array.from({ length: concurrency }, async () => {
    while (idx < items.length) {
      const i = idx++;
      try {
        results[i] = { ok: true, item: items[i], ...(await worker(items[i], i)) };
      } catch (err) {
        results[i] = { ok: false, item: items[i], error: err.message };
      }
      completed += 1;
      if (completed % 100 === 0 || completed === items.length) {
        console.log(`Progress: ${completed}/${items.length}`);
      }
    }
  });
  await Promise.all(workers);
  return results;
}

async function main() {
  const jobs = [];
  const urlToLocal = {};
  const addJob = (category, urls, relLocalPath, canonicalOriginalUrls = urls) => {
    const list = Array.isArray(urls) ? urls : [urls];
    const normalizedRel = `/assets/${relLocalPath.replace(/\\/g, '/')}`;
    jobs.push({
      category,
      urls: list,
      destPath: path.join(PUBLIC_ASSETS, relLocalPath),
      localUrl: normalizedRel,
      canonicals: [...new Set(canonicalOriginalUrls)]
    });
  };

  // 1. Original Landing Assets from autodraft.in (full resolution, no ?width query scaling)
  const landingFiles = [
    'action-controls-bg.webp',
    'expression-bg.webp',
    'props-bg.webp',
    'bg-ai-char.webp',
    'bg-blue-light.webp',
    'community-gradient.webp',
    'community-ppl.png',
    'footer-glow.webp',
    'globe.webp',
    'gradient-2.webp',
    'grid.png',
    'iphone.webp',
    'macbook.webp',
    'multiplatform.webp',
    'ring-bg-1.webp',
    'gifs/new/ai-voice.webm',
    'gifs/new/bg-creator.webm',
    'gifs/new/ai-char.webm',
    'gifs/new/video-edit.webm',
    'gifs/new/action-controls.webm',
    'gifs/new/expression.webm',
    'gifs/new/props.webm',
    'gifs/ai-voice.webm',
    'gifs/bg-creator.webm',
    'gifs/ai-char.mp4',
    'gifs/video-edit.webm',
    'gifs/action-controls.mp4',
    'gifs/expression.mp4',
    'gifs/props.mp4'
  ];

  for (const rel of landingFiles) {
    const ovh = `https://ovh-assets.autodraft.kr/images/landing/${rel}`;
    const cdn = `https://assets.autodraft.kr/images/landing/${rel}`;
    addJob('landing', [ovh, cdn], `landing/${rel}`, [ovh, cdn, `${ovh}?width=512`, `${cdn}?width=512`, `${ovh}?width=256`, `${cdn}?width=256`]);
  }
  addJob('landing', ['https://autodraft.in/favicon.ico'], 'favicon.ico', ['https://autodraft.in/favicon.ico']);

  // 2. Creator Channels Showcase (19/19)
  const channelMap = {};
  for (const ch of channelsData) {
    const ext = path.extname(ch.avatar.trim()) || '.jpg';
    const file = slugifyChannel(ch.name, ext);
    const altUrl = ch.avatar.replace('https://assets.autodraft.kr', 'https://ovh-assets.autodraft.kr');
    const canonicals = [ch.avatar, altUrl];
    addJob('channels', [altUrl, ch.avatar], `channels/${file}`, canonicals);
    channelMap[ch.name] = `/assets/channels/${file}`;
  }

  // 3. UI / Tool / About / Affiliate / Blog / Gallery / Cinema Videos
  const pageMedia = [
    ['icons/ai-image.png', ['https://az-assets.autodraft.kr/icons/ai-image.png']],
    ['icons/ai-story.png', ['https://az-assets.autodraft.kr/icons/ai-story.png']],
    ['icons/AI-video.png', ['https://az-assets.autodraft.kr/icons/AI-video.png']],
    ['icons/ai-voice.png', ['https://az-assets.autodraft.kr/icons/ai-voice.png']],
    ['videos/animation-studio.mp4', ['https://az-assets.autodraft.kr/internal-assets/animation-studio.mp4']],
    ['videos/cimema-studio.mp4', ['https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4']],
    ['videos/whitebaord-c.mp4', ['https://az-assets.autodraft.kr/internal-assets/whitebaord-c.mp4']],
    ['videos/ad-studio-preview-1.3x.mp4', ['https://ovh-assets.autodraft.kr/ad-studio-preview-1.3x.mp4']],
    ['about/carousel-1.webp', ['https://assets.autodraft.kr/images/about/carousel-1.webp']],
    ['about/carousel-2.webp', ['https://assets.autodraft.kr/images/about/carousel-2.webp']],
    ['about/carousel-3.webp', ['https://assets.autodraft.kr/images/about/carousel-3.webp']],
    ['about/jay.webp', ['https://assets.autodraft.kr/images/about/jay.webp']],
    ['about/kaustubh.webp', ['https://assets.autodraft.kr/images/about/kaustubh.webp']],
    ['about/objective.webm', ['https://assets.autodraft.kr/images/about/objective.webm']],
    ['about/objective.webp', ['https://assets.autodraft.kr/images/about/objective.webp']],
    ['about/profile.webp', ['https://assets.autodraft.kr/images/about/profile.webp']],
    ['animation-toolkit/ai-background.webp', ['https://assets.autodraft.kr/images/animation-toolkit/ai-background.webp']],
    ['animation-toolkit/ai-character.webp', ['https://assets.autodraft.kr/images/animation-toolkit/ai-character.webp']],
    ['animation-toolkit/ai-voiceoverr.webp', ['https://assets.autodraft.kr/images/animation-toolkit/ai-voiceoverr.webp']],
    ['animation-toolkit/bg.webp', ['https://assets.autodraft.kr/images/animation-toolkit/bg.webp']],
    ['animation-toolkit/custom-ai.webp', ['https://assets.autodraft.kr/images/animation-toolkit/custom-ai.webp']],
    ['animation-toolkit/editing-tools.webp', ['https://assets.autodraft.kr/images/animation-toolkit/editing-tools.webp']],
    ['animation-toolkit/hero.webp', ['https://assets.autodraft.kr/images/animation-toolkit/hero.webp']],
    ['animation-toolkit/library.webp', ['https://assets.autodraft.kr/images/animation-toolkit/library.webp']],
    ['animation-toolkit/template.webp', ['https://assets.autodraft.kr/images/animation-toolkit/template.webp']],
    ['animation-toolkit/video-maker.webp', ['https://assets.autodraft.kr/images/animation-toolkit/video-maker.webp']],
    ['templates/aesthetic_anime.webp', ['https://assets.autodraft.kr/templates/aesthetic_anime.webp']],
    ['templates/cartoon_backgrounds.webp', ['https://assets.autodraft.kr/templates/cartoon_backgrounds.webp']],
    ['templates/kids_animation.webp', ['https://assets.autodraft.kr/templates/kids_animation.webp']],
    ['templates/painting_anime.webp', ['https://assets.autodraft.kr/templates/painting_anime.webp']],
    ['templates/thriller_and_horror.webp', ['https://assets.autodraft.kr/templates/thriller_and_horror.webp']],
    ['templates/village_backgrounds.webp', ['https://assets.autodraft.kr/templates/village_backgrounds.webp']],
    ['templates/webtoon_3d.webp', ['https://assets.autodraft.kr/templates/webtoon_3d.webp']],
    ['templates/western_animation.webp', ['https://assets.autodraft.kr/templates/western_animation.webp']],
    ['blogs/71e0350e-1237-4ca9-b200-a89ee47b2e32.png', ['https://assets.autodraft.kr/blogs/thumbnails/71e0350e-1237-4ca9-b200-a89ee47b2e32.png']],
    ['blogs/bbc5b07e-7987-42d8-bf12-aa1c61736860.png', ['https://assets.autodraft.kr/blogs/thumbnails/bbc5b07e-7987-42d8-bf12-aa1c61736860.png']],
    ['blogs/eaa5d316-3cbf-48e5-aba4-a05535148872.png', ['https://assets.autodraft.kr/blogs/thumbnails/eaa5d316-3cbf-48e5-aba4-a05535148872.png']],
    ['userAssets/5c19174d-0dff-4b35-95e1-a32e10885c4f.png', ['https://assets.autodraft.kr/userAssets/5c19174d-0dff-4b35-95e1-a32e10885c4f.png']],
    ['userAssets/971bce75-64aa-4f1f-9f33-52696fdd5e96.png', ['https://assets.autodraft.kr/userAssets/971bce75-64aa-4f1f-9f33-52696fdd5e96.png']],
    ['userAssets/a8edadd9-c603-46f8-a1c5-db8c222410d8.png', ['https://assets.autodraft.kr/userAssets/a8edadd9-c603-46f8-a1c5-db8c222410d8.png']],
    ['thumbnails/thumbnail.png', ['https://assets.autodraft.kr/thumbnails/thumbnail.png']]
  ];
  for (const [rel, urls] of pageMedia) {
    addJob('media', urls, `media/${rel}`, urls);
  }

  // 4. All 240 High-Res Props
  const seenUrls = new Set();
  for (const prop of ALL_PROPS) {
    if (!prop.url || seenUrls.has(prop.url)) continue;
    seenUrls.add(prop.url);
    const fname = path.basename(new URL(prop.url).pathname);
    addJob('props', [prop.url], `props/${fname}`, [prop.url]);
  }

  // 5. All Backgrounds & Style Model Plates (deduped)
  for (const arr of Object.values(BACKGROUND_PRESETS)) {
    for (const bgUrl of arr) {
      if (seenUrls.has(bgUrl)) continue;
      seenUrls.add(bgUrl);
      const cleanPath = new URL(bgUrl).pathname.replace(/^\/custom-models\//, '');
      addJob('backgrounds', [bgUrl], `backgrounds/${cleanPath}`, [bgUrl]);
    }
  }
  for (const tpl of templatesData) {
    for (const u of [tpl.thumbnail, ...(tpl.samples || [])]) {
      if (!u || seenUrls.has(u)) continue;
      seenUrls.add(u);
      const cleanPath = new URL(u).pathname.replace(/^\/custom-models\//, '');
      addJob('backgrounds', [u], `backgrounds/${cleanPath}`, [u]);
    }
  }

  // 6. Animation Preview GIFs (3/4 base dictionary + Front rig GIFs + Back/Side available)
  for (const u of Object.values(ANIM_THUMBS)) {
    if (!u || seenUrls.has(u)) continue;
    seenUrls.add(u);
    const cleanPath = new URL(u).pathname.replace(/^\/canvas-animations\/thumbnails\//, '');
    addJob('animation_gifs', [u], `animations/thumbnails/${cleanPath}`, [u]);
  }
  const extraFrontGifKeys = [...new Set([...AUTODRAFT_FRONT_ANIMATIONS, 'Dance2', 'Fear'])];
  for (const k of extraFrontGifKeys) {
    const u = `https://assets.autodraft.kr/canvas-animations/thumbnails/front/${k}.gif`;
    if (seenUrls.has(u)) continue;
    seenUrls.add(u);
    addJob('animation_gifs', [u], `animations/thumbnails/front/${k}.gif`, [u]);
  }

  console.log(`Queued ${jobs.length} original full-resolution assets across landing, channels, media, props, backgrounds, and animations.`);
  const results = await runPool(jobs, 14, (job) => fetchWithFailover(job.urls, job.destPath));

  const succeeded = results.filter((r) => r.ok);
  const failed = results.filter((r) => !r.ok);
  const byCategory = {};
  let totalBytes = 0;
  for (const r of results) {
    const c = r.item.category;
    if (!byCategory[c]) byCategory[c] = { ok: 0, failed: 0, bytes: 0 };
    if (r.ok) {
      byCategory[c].ok += 1;
      byCategory[c].bytes += r.bytes || 0;
      totalBytes += r.bytes || 0;
      for (const orig of r.item.canonicals) {
        urlToLocal[orig] = r.item.localUrl;
      }
    } else {
      byCategory[c].failed += 1;
    }
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalJobs: jobs.length,
    succeeded: succeeded.length,
    failedCount: failed.length,
    totalMB: Number((totalBytes / (1024 * 1024)).toFixed(2)),
    byCategory,
    failed: failed.map((f) => ({ localUrl: f.item.localUrl, urls: f.item.urls, error: f.error })),
    urlToLocal
  };

  fs.mkdirSync(PUBLIC_ASSETS, { recursive: true });
  fs.writeFileSync(path.join(PUBLIC_ASSETS, 'site-assets-manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('SUMMARY:', JSON.stringify({
    totalJobs: manifest.totalJobs,
    succeeded: manifest.succeeded,
    failedCount: manifest.failedCount,
    totalMB: manifest.totalMB,
    byCategory: manifest.byCategory
  }, null, 2));
  if (failed.length > 0) {
    console.log('FAILED ITEMS (non-fatal if upstream key absent):', JSON.stringify(manifest.failed.slice(0, 20), null, 2));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
