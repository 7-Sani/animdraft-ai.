/**
 * Spine 3.8 -> 4.2 Runtime Converter, CDN Asset Loader & Multi-Track Animation Resolver.
 * Enables authentic AnimDraft AI skeletal animation playback across all 134+ characters
 * and 394+ shared animations from the official CDN using @esotericsoftware/spine-webgl 4.2.
 */

import { CHARACTERS_DATA } from '../data/charactersData.js';

const V10_BASE = 'https://assets.autodraft.kr/canvas-animations/characters/V10';
const GAMMA_BASE = 'https://assets.autodraft.kr/canvas-animations/characters/gamma';
const LOCAL_CHAR_BASE = '/assets/characters';

export const SHARED_ANIMATION_URLS = {
  human: `${LOCAL_CHAR_BASE}/animations/default.json`,
  front: `${LOCAL_CHAR_BASE}/animations/front.json`,
  animal: `${LOCAL_CHAR_BASE}/animations/animal.json`
};

const CDN_SHARED_ANIMATION_URLS = {
  human: `${V10_BASE}/animations/default.json`,
  front: `${V10_BASE}/animations/front.json`,
  animal: `${V10_BASE}/animations/animal.json`
};

// Semantic & legacy animation ID aliases -> canonical Spine animation keys
const ANIMATION_ALIASES = {
  walking: 'Walk',
  walking_loop: 'Walk',
  idle_breathing: 'Idle',
  running: 'Run',
  running_loop: 'Run',
  talk: 'Talking',
  talk_lipsync: 'Talking',
  talking_loop: 'Talking',
  dancing: 'Dance2',
  dance_loop: 'Dance2',
  fight: 'Kick',
  fighting: 'Kick',
  wave: 'Bye_Bye',
  waving: 'Bye_Bye',
  greeting: 'Namaskar_Loop',
  angry_talk: 'Angry_Lipsing_Loop',
  sad: 'Depressed',
  happy: 'Cheering',
  animal_idle: 'Idle',
  animal_idle_alert: 'Idle',
  animal_walk: 'Walk',
  animal_run: 'Run',
  animal_roar_call: 'Roar',
  animal_eat: 'Eating',
  animal_sit_rest: 'Idle',
  animal_attack_pounce: 'Attack',
  animal_tail_wag: 'Jumping',
  animal_drink: 'Drinking_Water'
};

const ANIMAL_CATEGORIES = new Set(['Animals']);
const ANIMAL_IDS = new Set([
  'Cow', 'Cow_2', 'Cow_3', 'Pig', 'Tiger', 'Zebra', 'Deer',
  'Cheetah', 'Fox', 'Lion', 'Camel', 'Donkey', 'Donkey_2',
  'Goat', 'Goat_2', 'Horse'
]);

const bundleCache = new Map();
const manifestCache = new Map();
const animationBankCache = new Map();

const isPlainObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const asObject = (v) => (isPlainObject(v) ? v : undefined);
const asArrayOfObjects = (v) => (Array.isArray(v) ? v.filter(isPlainObject) : undefined);
const numOrDefault = (obj, key, fallback) => (typeof obj[key] === 'number' ? obj[key] : fallback);
const cloneDeep = (v) => JSON.parse(JSON.stringify(v));

function renameKey(obj, fromKey, toKey) {
  if (fromKey !== toKey && fromKey in obj) {
    obj[toKey] = obj[fromKey];
    delete obj[fromKey];
  }
}

function parseHexChannel(obj, key, index, fallbackHex) {
  const hex = typeof obj[key] === 'string' ? obj[key] : fallbackHex;
  const val = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  return Number.isNaN(val) ? 1 : val / 255;
}

const V38_SECTION_KEYS = new Set([
  'slots', 'bones', 'ik', 'transform', 'path',
  'deform', 'attachments', 'draworder', 'drawOrder', 'events'
]);

const V38_VALUE_KEYS = new Set([
  'draworder', 'color', 'twoColor', 'angle', 'c2', 'c3', 'c4',
  'rotateMix', 'translateMix', 'scaleMix', 'shearMix', 'deform'
]);

function hasV38AnimationMarkers(val) {
  if (Array.isArray(val)) return val.some(hasV38AnimationMarkers);
  if (!isPlainObject(val)) return false;
  for (const [k, v] of Object.entries(val)) {
    if (V38_VALUE_KEYS.has(k) || hasV38AnimationMarkers(v)) return true;
  }
  return false;
}

/** Convert Spine 3.8 Bezier curve keys (`curve`, `c2`, `c3`, `c4`) into Spine 4.2 flattened arrays. */
function convertCurves(keyframes, extractStart, removeCurves, extractEnd = extractStart) {
  for (let i = 0; i < keyframes.length; i += 1) {
    const curr = keyframes[i];
    const bezierRaw = [
      curr.curve,
      typeof curr.c2 === 'number' ? curr.c2 : 0,
      typeof curr.c3 === 'number' ? curr.c3 : 1,
      typeof curr.c4 === 'number' ? curr.c4 : 1
    ];
    delete curr.c2;
    delete curr.c3;
    delete curr.c4;

    if (removeCurves) {
      delete curr.curve;
      continue;
    }
    if (curr.curve === 'stepped' || Array.isArray(curr.curve)) continue;
    if (typeof curr.curve !== 'number') {
      delete curr.curve;
      continue;
    }

    const next = keyframes[i + 1];
    if (!next) {
      curr.curve = bezierRaw;
      continue;
    }

    const t0 = numOrDefault(curr, 'time', 0);
    const t1 = numOrDefault(next, 'time', 0);
    const curveOut = [];
    for (let c = 0; c < extractStart.length; c += 1) {
      const v0 = extractStart[c](curr);
      const v1 = extractEnd[c](next);
      curveOut.push(
        t0 + bezierRaw[0] * (t1 - t0),
        v0 + bezierRaw[1] * (v1 - v0),
        t0 + bezierRaw[2] * (t1 - t0),
        v0 + bezierRaw[3] * (v1 - v0)
      );
    }
    curr.curve = curveOut;
  }
}

function convertMultiPropTimeline(keyframes, renamesAndDefaults, removeCurves) {
  if (!keyframes) return;
  for (const frame of keyframes) {
    for (const [oldKey, newKey] of renamesAndDefaults) {
      renameKey(frame, oldKey, newKey);
    }
  }
  convertCurves(
    keyframes,
    renamesAndDefaults.map(([, key, defVal]) => (frame) => numOrDefault(frame, key, defVal)),
    removeCurves
  );
}

/** Unwrap Spine 3.8 rotation deltas across shortest arc for Spine 4.2 cumulative rotate values. */
function unwrapRotateAngles(rotateFrames) {
  if (!rotateFrames || rotateFrames.length < 2) return;
  let running = numOrDefault(rotateFrames[0], 'value', 0);
  let lastDir = 0;
  for (let i = 1; i < rotateFrames.length; i += 1) {
    const prevAngle = numOrDefault(rotateFrames[i - 1], 'value', 0);
    const nextAngle = numOrDefault(rotateFrames[i], 'value', 0);
    let delta = ((nextAngle - prevAngle) % 360 + 360) % 360;
    if (delta > 180) delta -= 360;
    if (Math.abs(Math.abs(delta) - 180) <= 1e-4) {
      delta = lastDir < 0 ? -180 : 180;
    }
    running += delta;
    rotateFrames[i].value = running;
    if (Math.abs(delta) > 1e-4) lastDir = delta;
  }
}

function convertSlotTimelines(slotsMap, removeCurves) {
  for (const slotMap of Object.values(slotsMap || {})) {
    const sObj = asObject(slotMap);
    if (!sObj) continue;
    renameKey(sObj, 'color', 'rgba');
    renameKey(sObj, 'twoColor', 'rgba2');

    const rgbaFrames = asArrayOfObjects(sObj.rgba);
    if (rgbaFrames) {
      for (const f of rgbaFrames) {
        if (typeof f.color !== 'string') f.color = 'ffffffff';
      }
      convertCurves(
        rgbaFrames,
        [0, 1, 2, 3].map((ch) => (f) => parseHexChannel(f, 'color', ch, 'ffffffff')),
        removeCurves
      );
    }

    const rgba2Frames = asArrayOfObjects(sObj.rgba2);
    if (rgba2Frames) {
      for (const f of rgba2Frames) {
        if (typeof f.light !== 'string') f.light = 'ffffffff';
        if (typeof f.dark !== 'string') f.dark = 'ffffff';
      }
      convertCurves(
        rgba2Frames,
        [
          ...[0, 1, 2, 3].map((ch) => (f) => parseHexChannel(f, 'light', ch, 'ffffffff')),
          ...[0, 1, 2].map((ch) => (f) => parseHexChannel(f, 'dark', ch, 'ffffff'))
        ],
        removeCurves
      );
    }
  }
}

function convertBoneTimelines(bonesMap, removeCurves) {
  for (const boneMap of Object.values(bonesMap || {})) {
    const bObj = asObject(boneMap);
    if (!bObj) continue;

    const rotateFrames = asArrayOfObjects(bObj.rotate);
    if (rotateFrames) {
      for (const frame of rotateFrames) renameKey(frame, 'angle', 'value');
      unwrapRotateAngles(rotateFrames);
      convertCurves(rotateFrames, [(f) => numOrDefault(f, 'value', 0)], removeCurves);
    }

    convertMultiPropTimeline(asArrayOfObjects(bObj.translate), [['x', 'x', 0], ['y', 'y', 0]], removeCurves);
    convertMultiPropTimeline(asArrayOfObjects(bObj.scale), [['x', 'x', 1], ['y', 'y', 1]], removeCurves);
    convertMultiPropTimeline(asArrayOfObjects(bObj.shear), [['x', 'x', 0], ['y', 'y', 0]], removeCurves);
  }
}

function convertConstraintTimelines(animObj, removeCurves) {
  for (const ikFramesRaw of Object.values(asObject(animObj.ik) || {})) {
    convertMultiPropTimeline(
      asArrayOfObjects(ikFramesRaw),
      [['mix', 'mix', 1], ['softness', 'softness', 0]],
      removeCurves
    );
  }

  for (const tfFramesRaw of Object.values(asObject(animObj.transform) || {})) {
    const tfFrames = asArrayOfObjects(tfFramesRaw);
    if (!tfFrames) continue;
    for (const f of tfFrames) {
      const translateMix = numOrDefault(f, 'translateMix', 1);
      const scaleMix = numOrDefault(f, 'scaleMix', 1);
      f.mixRotate = numOrDefault(f, 'rotateMix', 1);
      f.mixX = translateMix;
      f.mixY = translateMix;
      f.mixScaleX = scaleMix;
      f.mixScaleY = scaleMix;
      f.mixShearY = numOrDefault(f, 'shearMix', 1);
      delete f.rotateMix;
      delete f.translateMix;
      delete f.scaleMix;
      delete f.shearMix;
    }
    convertCurves(
      tfFrames,
      ['mixRotate', 'mixX', 'mixY', 'mixScaleX', 'mixScaleY', 'mixShearY'].map(
        (k) => (f) => numOrDefault(f, k, 1)
      ),
      removeCurves
    );
  }

  for (const pathObjRaw of Object.values(asObject(animObj.path) || {})) {
    const pathObj = asObject(pathObjRaw);
    if (!pathObj) continue;
    convertMultiPropTimeline(asArrayOfObjects(pathObj.position), [['position', 'value', 0]], removeCurves);
    convertMultiPropTimeline(asArrayOfObjects(pathObj.spacing), [['spacing', 'value', 0]], removeCurves);
    const mixFrames = asArrayOfObjects(pathObj.mix);
    if (mixFrames) {
      for (const f of mixFrames) {
        const translateMix = numOrDefault(f, 'translateMix', 1);
        f.mixRotate = numOrDefault(f, 'rotateMix', 1);
        f.mixX = translateMix;
        f.mixY = translateMix;
        delete f.rotateMix;
        delete f.translateMix;
      }
      convertCurves(
        mixFrames,
        ['mixRotate', 'mixX', 'mixY'].map((k) => (f) => numOrDefault(f, k, 1)),
        removeCurves
      );
    }
  }
}

function convertDeformToAttachments(animObj, removeCurves) {
  const deformMap = asObject(animObj.deform);
  if (!deformMap) return;
  const attachmentsOut = {};
  for (const [skinName, slotsMap] of Object.entries(deformMap)) {
    const outSlots = {};
    for (const [slotName, attMap] of Object.entries(asObject(slotsMap) || {})) {
      const outAtts = {};
      for (const [attName, framesRaw] of Object.entries(asObject(attMap) || {})) {
        const frames = asArrayOfObjects(framesRaw);
        if (frames) {
          convertCurves(frames, [() => 0], removeCurves, [() => 1]);
          outAtts[attName] = { deform: frames };
        }
      }
      outSlots[slotName] = outAtts;
    }
    attachmentsOut[skinName] = outSlots;
  }
  animObj.attachments = attachmentsOut;
  delete animObj.deform;
}

export function convertSingleAnimation38To42(animMap, removeCurves = false) {
  if (!isPlainObject(animMap)) return animMap;
  renameKey(animMap, 'draworder', 'drawOrder');
  if (animMap.slots) convertSlotTimelines(asObject(animMap.slots), removeCurves);
  if (animMap.bones) convertBoneTimelines(asObject(animMap.bones), removeCurves);
  convertConstraintTimelines(animMap, removeCurves);
  convertDeformToAttachments(animMap, removeCurves);
  return animMap;
}

/**
 * Convert an entire Spine 3.8 skeleton JSON (bones, constraints, skins, animations)
 * into Spine 4.2.43 format compatible with @esotericsoftware/spine-webgl@4.2.
 */
export function convertSkeletonJson38To42(rawJson, { targetVersion = '4.2.43', removeCurves = false } = {}) {
  const json = cloneDeep(rawJson);
  const skeleton = asObject(json.skeleton);
  if (!skeleton) throw new Error('Invalid Spine JSON: missing skeleton object.');

  // Support legacy object-keyed skins if encountered
  if (isPlainObject(json.skins)) {
    json.skins = Object.entries(json.skins).map(([name, attachments]) => ({ name, attachments }));
  }

  const ver = skeleton.spine;
  if (typeof ver === 'string' && ver.startsWith('4.2.')) return json;
  skeleton.spine = targetVersion;

  const bones = Array.isArray(json.bones) ? json.bones.filter(isPlainObject) : [];
  for (const b of bones) renameKey(b, 'transform', 'inherit');

  // Preserve Spine 3.8 noScale IK behavior on L_Hand / R_Hand constraints
  const handIkNames = new Set(['L_Hand', 'R_Hand']);
  const boneMap = new Map(bones.filter((b) => typeof b.name === 'string').map((b) => [b.name, b]));
  const ikList = Array.isArray(json.ik) ? json.ik.filter(isPlainObject) : [];
  const tfList = Array.isArray(json.transform) ? json.transform : [];
  if (!Array.isArray(json.transform)) json.transform = tfList;

  const existingOrders = [json.ik, json.transform, json.path, json.physics]
    .flatMap((arr) => (Array.isArray(arr) ? arr.filter(isPlainObject) : []))
    .map((c) => numOrDefault(c, 'order', 0));
  let nextOrder = (existingOrders.length ? Math.max(...existingOrders) : -1) + 1;

  for (const ik of ikList) {
    if (typeof ik.name !== 'string' || !handIkNames.has(ik.name)) continue;
    const ikBones = Array.isArray(ik.bones) ? ik.bones.filter((n) => typeof n === 'string') : [];
    if (ikBones.length !== 2) continue;
    const endBoneName = ikBones[1];
    const proxyName = `${endBoneName}__ik42`;
    const endBone = boneMap.get(endBoneName);
    if (!endBone || boneMap.has(proxyName) || (endBone.inherit !== 'noScale' && endBone.inherit !== 'noScaleOrReflection')) {
      continue;
    }
    const proxy = cloneDeep(endBone);
    proxy.name = proxyName;
    proxy.inherit = 'normal';
    bones.push(proxy);
    boneMap.set(proxyName, proxy);
    ik.bones = [ikBones[0], proxyName];
    tfList.push({
      name: `${endBoneName}__ik42_follow`,
      order: nextOrder++,
      bones: [endBoneName],
      target: proxyName,
      rotateMix: 1,
      translateMix: 0,
      scaleMix: 0,
      shearMix: 0
    });
  }

  for (const tf of Array.isArray(json.transform) ? json.transform.filter(isPlainObject) : []) {
    const tMix = numOrDefault(tf, 'translateMix', 1);
    const sMix = numOrDefault(tf, 'scaleMix', 1);
    tf.mixRotate = numOrDefault(tf, 'rotateMix', 1);
    tf.mixX = tMix;
    tf.mixY = tMix;
    tf.mixScaleX = sMix;
    tf.mixScaleY = sMix;
    tf.mixShearY = numOrDefault(tf, 'shearMix', 1);
    delete tf.rotateMix;
    delete tf.translateMix;
    delete tf.scaleMix;
    delete tf.shearMix;
  }

  for (const path of Array.isArray(json.path) ? json.path.filter(isPlainObject) : []) {
    const tMix = numOrDefault(path, 'translateMix', 1);
    path.mixRotate = numOrDefault(path, 'rotateMix', 1);
    path.mixX = tMix;
    path.mixY = tMix;
    delete path.rotateMix;
    delete path.translateMix;
  }

  for (const skin of Array.isArray(json.skins) ? json.skins.filter(isPlainObject) : []) {
    for (const slotObj of Object.values(asObject(skin.attachments) || {})) {
      for (const attObj of Object.values(asObject(slotObj) || {})) {
        const att = asObject(attObj);
        if (att?.type === 'linkedmesh') renameKey(att, 'deform', 'timelines');
      }
    }
  }

  for (const anim of Object.values(asObject(json.animations) || {})) {
    if (isPlainObject(anim)) convertSingleAnimation38To42(anim, removeCurves);
  }

  return json;
}

/**
 * Determine if a character belongs to the quadruped/animal rig family.
 */
export function isAnimalCharacter(character) {
  if (!character) return false;
  return ANIMAL_CATEGORIES.has(character.category) || ANIMAL_IDS.has(character.baseId || character.id);
}

/**
 * Return the local migrated 3/4-Front preview portrait path under `public/assets/characters`.
 */
export function getLocalCharacterPortraitUrl(character) {
  const rawBase = character?.baseId || character?.id || 'deepak';
  return `${LOCAL_CHAR_BASE}/${rawBase}/three-quarter-front/Idle.png`;
}

/**
 * Fetch and cache a character's migrated local `character.json` 6-view manifest when present.
 */
export function loadCharacterManifest(character) {
  const rawBase = character?.baseId || character?.id || 'deepak';
  const manifestUrl = `${LOCAL_CHAR_BASE}/${rawBase}/character.json`;
  if (!manifestCache.has(manifestUrl)) {
    const promise = fetchWithRetry(manifestUrl, 'json').catch(() => null);
    manifestCache.set(manifestUrl, promise);
  }
  return manifestCache.get(manifestUrl);
}

/**
 * Resolve Spine asset URLs (atlas, json, webp) for any character + view angle,
 * preferring migrated local bundles under `public/assets/characters/<id>/<view>/`
 * with CDN fallback if a local file is absent.
 */
export function resolveCharacterSpineUrls(character, angle = 'front-side', manifest = null) {
  const rawBase = character?.baseId || character?.id || 'deepak';
  let resolvedId = character?.id || rawBase;
  if (resolvedId.endsWith('_Front') && angle !== 'front') {
    resolvedId = rawBase;
  }

  const manifestView = manifest?.views?.[angle];
  if (manifestView?.available && manifestView.atlas && manifestView.json && manifestView.webp) {
    const cdnId = manifestView.rigId || resolvedId;
    return {
      resolvedId: cdnId,
      isFrontSkeleton: angle === 'front' || cdnId.endsWith('_Front'),
      isAnimal: isAnimalCharacter(character),
      atlasUrl: manifestView.atlas,
      jsonUrl: manifestView.json,
      webpUrl: manifestView.webp,
      fallbackAtlasUrl: `${V10_BASE}/${cdnId}/${cdnId}.atlas`,
      fallbackJsonUrl: `${V10_BASE}/${cdnId}/${cdnId}.json`,
      fallbackWebpUrl: `${V10_BASE}/${cdnId}/${cdnId}.webp`
    };
  }

  if (angle === 'front' && !resolvedId.endsWith('_Front')) {
    const frontMatch = CHARACTERS_DATA.find(
      (c) => c.id === `${rawBase}_Front` || (c.baseId === rawBase && c.isFront)
    );
    if (frontMatch) resolvedId = frontMatch.id;
  }

  const viewFolder = resolvedId.endsWith('_Front') ? 'front' : 'three-quarter-front';
  const localPrefix = `${LOCAL_CHAR_BASE}/${rawBase}/${viewFolder}/${resolvedId}`;
  const cdnV10Prefix = `${V10_BASE}/${resolvedId}/${resolvedId}`;
  const cdnGammaPrefix = `${GAMMA_BASE}/${rawBase}/${rawBase}`;

  return {
    resolvedId,
    isFrontSkeleton: resolvedId.endsWith('_Front'),
    isAnimal: isAnimalCharacter(character),
    atlasUrl: `${localPrefix}.atlas`,
    jsonUrl: `${localPrefix}.json`,
    webpUrl: `${localPrefix}.webp`,
    fallbackAtlasUrl: `${cdnV10Prefix}.atlas`,
    fallbackJsonUrl: `${cdnV10Prefix}.json`,
    fallbackWebpUrl: `${cdnV10Prefix}.webp`,
    gammaAtlasUrl: `${cdnGammaPrefix}.atlas`,
    gammaJsonUrl: `${cdnGammaPrefix}.json`,
    gammaWebpUrl: `${cdnGammaPrefix}.webp`
  };
}

async function fetchWithRetry(url, type = 'json') {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return type === 'text' ? await res.text() : await res.json();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

/**
 * Fetch and cache shared Spine animation banks (`default.json`, `front.json`, `animal.json`),
 * reading from `public/assets/characters/animations/` first with CDN fallback.
 */
export function fetchSharedAnimationBank(bankType = 'human') {
  const localUrl = SHARED_ANIMATION_URLS[bankType] || SHARED_ANIMATION_URLS.human;
  const cdnUrl = CDN_SHARED_ANIMATION_URLS[bankType] || CDN_SHARED_ANIMATION_URLS.human;
  if (!animationBankCache.has(localUrl)) {
    const promise = fetchWithRetry(localUrl, 'json')
      .catch(() => fetchWithRetry(cdnUrl, 'json'))
      .catch((err) => {
        animationBankCache.delete(localUrl);
        throw err;
      });
    animationBankCache.set(localUrl, promise);
  }
  return animationBankCache.get(localUrl);
}

/**
 * Fetch and cache a character's Spine atlas text, converted 4.2 skeleton-only JSON
 * (without heavy baked animations so initialization is fast), raw built-in animations map,
 * and texture WebP URL.
 */
export function loadCharacterSpineBundle(character, angle = 'front-side') {
  const rawBase = character?.baseId || character?.id || 'deepak';
  const cacheKey = `${rawBase}::${angle}`;

  if (!bundleCache.has(cacheKey)) {
    const promise = (async () => {
      const manifest = await loadCharacterManifest(character);
      const urls = resolveCharacterSpineUrls(character, angle, manifest);
      const fetchPair = async (atlasUrl, jsonUrl, webpUrl) => {
        const [atlasText, rawJson] = await Promise.all([
          fetchWithRetry(atlasUrl, 'text'),
          fetchWithRetry(jsonUrl, 'json')
        ]);
        return { atlasText, rawJson, webpUrl };
      };

      let loaded;
      try {
        loaded = await fetchPair(urls.atlasUrl, urls.jsonUrl, urls.webpUrl);
      } catch {
        try {
          loaded = await fetchPair(urls.fallbackAtlasUrl, urls.fallbackJsonUrl, urls.fallbackWebpUrl);
        } catch {
          loaded = await fetchPair(urls.gammaAtlasUrl || urls.fallbackAtlasUrl, urls.gammaJsonUrl || urls.fallbackJsonUrl, urls.gammaWebpUrl || urls.fallbackWebpUrl);
        }
      }

      const builtInAnims38 = loaded.rawJson.animations || {};
      const skeletonOnly38 = { ...loaded.rawJson, animations: {} };
      const skeletonJson42 = convertSkeletonJson38To42(skeletonOnly38);

      return {
        resolvedId: urls.resolvedId,
        isFrontSkeleton: urls.isFrontSkeleton,
        isAnimal: urls.isAnimal,
        atlasText: loaded.atlasText,
        webpUrl: loaded.webpUrl,
        skeletonJson42,
        builtInAnims38
      };
    })().catch((err) => {
      bundleCache.delete(cacheKey);
      throw err;
    });

    bundleCache.set(cacheKey, promise);
  }

  return bundleCache.get(cacheKey);
}

/**
 * Build a Spine 4.2 runtime bundle directly from user-uploaded custom
 * `.atlas` text, `.json` skeleton/animation object, and texture URL.
 */
export function buildCustomSpineBundle({ atlasText, jsonData, textureUrl }) {
  if (!atlasText || !jsonData || !textureUrl) {
    throw new Error('Custom Spine bundle requires .atlas, .json, and texture image.');
  }
  const builtInAnims38 = isPlainObject(jsonData.animations) ? jsonData.animations : {};
  const skeletonOnly38 = { ...jsonData, animations: {} };
  const skeletonJson42 = convertSkeletonJson38To42(skeletonOnly38);

  return {
    resolvedId: jsonData?.skeleton?.name || 'custom-rig',
    isFrontSkeleton: false,
    isAnimal: false,
    isCustom: true,
    atlasText,
    webpUrl: textureUrl,
    skeletonJson42,
    builtInAnims38
  };
}

/**
 * Normalize an animation request (string or object) and resolve semantic aliases
 * against available animation maps on the target skeleton and shared bank.
 */
export function resolveAnimationKey(animInput, builtInMap = {}, sharedMap = {}, frontMap = {}) {
  const raw = typeof animInput === 'string'
    ? animInput
    : (animInput?.id || animInput?.name || 'Idle');
  const trimmed = String(raw || 'Idle').trim();
  const candidates = [];

  if (trimmed) {
    candidates.push(trimmed);
    candidates.push(trimmed.replace(/\s+/g, '_'));
    const lowerKey = trimmed.toLowerCase().replace(/[\s-]+/g, '_');
    if (ANIMATION_ALIASES[lowerKey]) candidates.push(ANIMATION_ALIASES[lowerKey]);
    const noSpacesKey = trimmed.toLowerCase().replace(/[\s_-]+/g, '');
    if (ANIMATION_ALIASES[noSpacesKey]) candidates.push(ANIMATION_ALIASES[noSpacesKey]);
  }

  const maps = [builtInMap, sharedMap, frontMap];

  // 1. Exact key lookup in priority order (built-in character > shared bank > front)
  for (const map of maps) {
    if (!map) continue;
    for (const c of candidates) {
      if (Object.prototype.hasOwnProperty.call(map, c)) {
        return { key: c, rawAnim: map[c] };
      }
    }
  }

  // 2. Case-insensitive / separator-insensitive fallback lookup
  const norm = (s) => s.toLowerCase().replace(/[\s_-]+/g, '');
  const candNorms = candidates.map(norm);
  for (const map of maps) {
    if (!map) continue;
    const keys = Object.keys(map);
    for (const cn of candNorms) {
      const hit = keys.find((k) => norm(k) === cn);
      if (hit) return { key: hit, rawAnim: map[hit] };
    }
  }

  // 3. Partial prefix/keyword match (e.g., "Walk" or "Idle")
  for (const map of maps) {
    if (!map) continue;
    const keys = Object.keys(map);
    for (const c of candidates) {
      const lc = c.toLowerCase().replace(/_/g, ' ');
      const hit = keys.find((k) => k.toLowerCase().replace(/_/g, ' ').includes(lc));
      if (hit) return { key: hit, rawAnim: map[hit] };
    }
  }

  // 4. Safe Idle fallback
  for (const map of maps) {
    if (map?.Idle) return { key: 'Idle', rawAnim: map.Idle };
  }
  const firstBuiltIn = Object.keys(builtInMap || {})[0];
  if (firstBuiltIn) return { key: firstBuiltIn, rawAnim: builtInMap[firstBuiltIn] };
  return null;
}

/**
 * Sanitize and convert a Spine 3.8 animation object so every bone, slot, constraint,
 * attachment deform, drawOrder, and event timeline matches `skeletonData` without parser errors.
 */
export function prepareAnimationForSkeleton(rawAnim38, skeletonData) {
  if (!isPlainObject(rawAnim38) || !skeletonData) return {};
  const anim = cloneDeep(rawAnim38);

  const hasBone = (name) => Boolean(skeletonData.findBone(name));
  const hasSlot = (name) => Boolean(skeletonData.findSlot(name));
  const hasEvent = (name) => skeletonData.events.some((e) => e.name === name);

  // Remap "bone10" wrapper timelines to "bone8" (preserving root 0.3 scale) before falling back to "root"
  if (anim.bones && anim.bones.bone10 && !hasBone('bone10')) {
    if (hasBone('bone8')) {
      if (!anim.bones.bone8) {
        anim.bones.bone8 = anim.bones.bone10;
      } else {
        for (const [k, v] of Object.entries(anim.bones.bone10)) {
          if (!anim.bones.bone8[k]) anim.bones.bone8[k] = v;
        }
      }
    } else if (!anim.bones.root && hasBone('root')) {
      anim.bones.root = anim.bones.bone10;
    }
    delete anim.bones.bone10;
  }

  // Filter missing bones
  if (anim.bones) {
    for (const boneName of Object.keys(anim.bones)) {
      if (!hasBone(boneName)) delete anim.bones[boneName];
    }
  }

  // Filter missing slots
  if (anim.slots) {
    for (const slotName of Object.keys(anim.slots)) {
      if (!hasSlot(slotName)) delete anim.slots[slotName];
    }
  }

  // Filter missing IK, transform, path, physics constraints
  if (anim.ik) {
    for (const ikName of Object.keys(anim.ik)) {
      if (!skeletonData.findIkConstraint(ikName)) delete anim.ik[ikName];
    }
  }
  if (anim.transform) {
    for (const tfName of Object.keys(anim.transform)) {
      if (!skeletonData.findTransformConstraint(tfName)) delete anim.transform[tfName];
    }
  }
  if (anim.path) {
    for (const pathName of Object.keys(anim.path)) {
      if (!skeletonData.findPathConstraint(pathName)) delete anim.path[pathName];
    }
  }

  // Convert 3.8 markers -> 4.2 format (including deform -> attachments)
  if (hasV38AnimationMarkers(anim) || anim.deform || anim.draworder) {
    convertSingleAnimation38To42(anim, false);
  }

  // Filter deform / sequence attachment timelines against actual skeleton skins & attachments
  if (anim.attachments) {
    for (const skinName of Object.keys(anim.attachments)) {
      const skin = skeletonData.findSkin(skinName) || skeletonData.defaultSkin || skeletonData.skins[0];
      if (!skin) {
        delete anim.attachments[skinName];
        continue;
      }
      // Remap skin key if animation keyed "default" or "0" differently from character's primary skin
      const actualSkinName = skin.name;
      if (skinName !== actualSkinName) {
        if (!anim.attachments[actualSkinName]) anim.attachments[actualSkinName] = anim.attachments[skinName];
        delete anim.attachments[skinName];
      }
      const slotsObj = anim.attachments[actualSkinName];
      for (const slotName of Object.keys(slotsObj || {})) {
        const slot = skeletonData.findSlot(slotName);
        if (!slot) {
          delete slotsObj[slotName];
          continue;
        }
        const attsObj = slotsObj[slotName];
        for (const attName of Object.keys(attsObj || {})) {
          const att = skin.getAttachment(slot.index, attName);
          if (!att || (attsObj[attName]?.deform && !att.vertices)) {
            delete attsObj[attName];
          }
        }
        if (Object.keys(attsObj).length === 0) delete slotsObj[slotName];
      }
      if (Object.keys(slotsObj).length === 0) delete anim.attachments[actualSkinName];
    }
  }

  // Filter drawOrder missing slots
  if (Array.isArray(anim.drawOrder)) {
    anim.drawOrder = anim.drawOrder.filter((entry) => {
      if (Array.isArray(entry.offsets)) {
        entry.offsets = entry.offsets.filter((o) => hasSlot(o.slot));
      }
      return true;
    });
  }

  // Filter unregistered events
  if (Array.isArray(anim.events)) {
    anim.events = anim.events.filter((e) => hasEvent(e.name));
    if (anim.events.length === 0) delete anim.events;
  }

  return anim;
}

/**
 * Determine whether a Spine skeleton atlas has exact pixel dimensions matching the texture image,
 * normalizing page `size:` and rewriting page filename to the WebP image name cleanly.
 */
export function normalizeAtlasTextForImage(atlasText, imageWidth, imageHeight) {
  if (!atlasText) return atlasText;
  const lines = atlasText.replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    // Only update unindented page-level `size:` headers; preserve indented per-region `  size: w, h`!
    if (/^size\s*:/i.test(lines[i]) && imageWidth > 0 && imageHeight > 0) {
      lines[i] = `size: ${imageWidth}, ${imageHeight}`;
    }
  }
  return lines.join('\n');
}
