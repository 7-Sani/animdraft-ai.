import React, { useEffect, useRef, useState } from 'react';
import {
  ManagedWebGLRenderingContext,
  SceneRenderer,
  TextureAtlas,
  AtlasAttachmentLoader,
  SkeletonJson,
  Skeleton,
  AnimationState,
  AnimationStateData,
  GLTexture,
  Physics
} from '@esotericsoftware/spine-webgl';
import {
  loadCharacterSpineBundle,
  fetchSharedAnimationBank,
  prepareAnimationForSkeleton,
  resolveAnimationKey,
  normalizeAtlasTextForImage,
  isAnimalCharacter
} from '../../utils/spineConverter';
import { getAnimationTrackType } from '../../data/autodraftAnimations';

/**
 * Load a CORS-enabled HTMLImageElement for a Spine spritesheet texture.
 */
function loadCorsImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Determine which Spine track index (0..3) an animation should occupy in single-selection mode.
 * Partial tracks layer cleanly over Track 0 (Base Body).
 */
function getTrackForAnimationName(animKey, isAnimal) {
  if (isAnimal) return 0;
  const trackType = getAnimationTrackType(animKey);
  if (trackType === 'hand_part') return 1;
  if (trackType === 'leg_part') return 2;
  if (trackType === 'expression') return 3;
  return 0;
}

/**
 * Real-time Spine 2D WebGL Skeletal Actor Renderer (@esotericsoftware/spine-webgl 4.2).
 * Renders authentic character skeletons with full 394+ shared and built-in animations,
 * multi-track layering, live scrubbing, speed control, debug bones, and slot toggles.
 */
export default function SpineCanvasActor({
  character,
  animation = 'Idle',
  tracks = null,
  angle = 'side',
  isPlaying = true,
  playbackSpeed = 1.0,
  isLooping = true,
  scrubTime = null,
  height = 250,
  drawBones = false,
  hiddenSlots = null,
  onAnimationDuration = null,
  onBonePositions = null,
  onLoadStateChange = null,
  style = {},
  className = ''
}) {
  const canvasRef = useRef(null);
  const runtimeRef = useRef(null);
  const webglRef = useRef(null);
  const [boxDims, setBoxDims] = useState({
    width: Math.round(height * 0.8),
    height
  });
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  // Mutable live refs for the requestAnimationFrame loop without re-initializing WebGL
  const livePropsRef = useRef({
    isPlaying,
    playbackSpeed,
    isLooping,
    scrubTime,
    drawBones,
    hiddenSlots,
    onBonePositions,
    height
  });
  livePropsRef.current = {
    isPlaying,
    playbackSpeed,
    isLooping,
    scrubTime,
    drawBones,
    hiddenSlots,
    onBonePositions,
    height
  };

  const charKey = `${character?.id || 'deepak'}::${angle === 'front' ? 'front' : 'base'}`;

  // Fallback portrait while Spine assets stream in or if WebGL is unavailable
  const fallbackPortrait =
    (angle === 'front' && character?.frontAvatar)
      ? character.frontAvatar
      : (character?.avatar || character?.sideAvatar || `https://assets.autodraft.kr/canvas-animations/characters/${character?.baseId || character?.id || 'deepak'}/Idle.png`);

  // Keep pixel height synced whenever user drags resize slider
  useEffect(() => {
    const rt = runtimeRef.current;
    const aspect = rt?.boxAspect || (isAnimalCharacter(character) ? 1.45 : 0.8);
    setBoxDims({
      width: Math.max(120, Math.round(height * aspect)),
      height: Math.max(80, Math.round(height))
    });
  }, [height, character]);

  // 1. Initialize WebGL context & load Spine character skeleton + texture atlas
  useEffect(() => {
    if (!character || !canvasRef.current) return;
    let cancelled = false;
    setStatus('loading');
    if (onLoadStateChange) onLoadStateChange('loading');

    const canvas = canvasRef.current;
    let localAtlas = null;
    let localTexture = null;

    // Synchronously mark previous runtime disposed so any queued rAF stops touching it
    if (runtimeRef.current) {
      runtimeRef.current.disposed = true;
      try { runtimeRef.current.cleanupResources(); } catch {}
      runtimeRef.current = null;
    }

    (async () => {
      try {
        const bankType = isAnimalCharacter(character)
          ? 'animal'
          : angle === 'front'
          ? 'front'
          : 'human';

        const [bundle, sharedBank, fallbackHumanBank] = await Promise.all([
          loadCharacterSpineBundle(character, angle),
          fetchSharedAnimationBank(bankType).catch(() => ({})),
          bankType === 'front' ? fetchSharedAnimationBank('human').catch(() => ({})) : Promise.resolve({})
        ]);

        if (cancelled) return;

        let img;
        try {
          img = await loadCorsImage(bundle.webpUrl);
        } catch {
          const baseBundle = await loadCharacterSpineBundle(character, 'side');
          img = await loadCorsImage(baseBundle.webpUrl);
        }
        if (cancelled) return;

        // Initialize shared WebGL context + SceneRenderer once per canvas element
        if (!webglRef.current || webglRef.current.canvas !== canvas || webglRef.current.context.gl?.isContextLost?.()) {
          if (webglRef.current) {
            try { webglRef.current.renderer?.dispose(); } catch {}
            webglRef.current = null;
          }
          const ctx = new ManagedWebGLRenderingContext(canvas, {
            alpha: true,
            premultipliedAlpha: true,
            antialias: true,
            preserveDrawingBuffer: true
          });
          if (!ctx.gl) throw new Error('WebGL context unavailable');
          const renderer = new SceneRenderer(canvas, ctx, true);
          renderer.skeletonRenderer.premultipliedAlpha = true;
          // Keep bone wireframe clean: only draw bone hierarchy joints & origins, not noisy mesh triangles
          if (renderer.skeletonDebugRenderer) {
            renderer.skeletonDebugRenderer.drawBones = true;
            renderer.skeletonDebugRenderer.drawRegionAttachments = false;
            renderer.skeletonDebugRenderer.drawBoundingBoxes = false;
            renderer.skeletonDebugRenderer.drawMeshHull = false;
            renderer.skeletonDebugRenderer.drawMeshTriangles = false;
            renderer.skeletonDebugRenderer.drawPaths = false;
            renderer.skeletonDebugRenderer.drawClipping = false;
            renderer.skeletonDebugRenderer.scale = 1.6;
          }
          webglRef.current = { canvas, context: ctx, renderer };
        }

        const localContext = webglRef.current.context;
        const localRenderer = webglRef.current.renderer;
        const gl = localContext.gl;

        // Enable premultiplied alpha upload so Spine edges render cleanly with zero dark fringes
        GLTexture.DISABLE_UNPACK_PREMULTIPLIED_ALPHA_WEBGL = false;
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        localTexture = new GLTexture(localContext, img, true);

        const normalizedAtlasText = normalizeAtlasTextForImage(bundle.atlasText, img.width, img.height);
        localAtlas = new TextureAtlas(normalizedAtlasText);
        for (const page of localAtlas.pages) {
          page.setTexture(localTexture);
          page.pma = true;
        }

        const attachmentLoader = new AtlasAttachmentLoader(localAtlas);
        const skeletonJson = new SkeletonJson(attachmentLoader);
        const skeletonData = skeletonJson.readSkeletonData(bundle.skeletonJson42);

        const skeleton = new Skeleton(skeletonData);
        const skin = skeletonData.defaultSkin || skeletonData.skins[0];
        if (skin) {
          skeleton.setSkin(skin);
          skeleton.setSlotsToSetupPose();
        }
        skeleton.updateWorldTransform(Physics.update);

        // Compute generous camera viewport bounds from the character's setup pose
        const bounds = skeleton.getBoundsRect();
        const bW = Math.max(200, bounds.width || 460);
        const bH = Math.max(200, bounds.height || 860);
        const padX = bundle.isAnimal ? bW * 0.18 : Math.max(bW * 0.55, 220);
        const padTop = bH * 0.24;
        const padBottom = bH * 0.1;

        const worldW = bW + padX * 2;
        const worldH = bH + padTop + padBottom;
        const worldCenterX = bounds.x + bW / 2;
        const worldCenterY = bounds.y - padBottom + worldH / 2;
        const boxAspect = Math.max(0.72, Math.min(2.0, worldW / worldH));

        const stateData = new AnimationStateData(skeletonData);
        stateData.defaultMix = 0.18;
        const state = new AnimationState(stateData);

        const cleanupResources = () => {
          try {
            localAtlas?.dispose();
          } catch {}
          try {
            localTexture?.dispose();
          } catch {}
        };

        const rt = {
          disposed: false,
          bundle,
          sharedBank,
          fallbackHumanBank,
          context: localContext,
          renderer: localRenderer,
          skeletonData,
          skeletonJson,
          skeleton,
          state,
          worldW,
          worldH,
          worldCenterX,
          worldCenterY,
          boxAspect,
          lastAppliedKey: '',
          lastScrub: null,
          lastFrameBoneEmit: 0,
          cleanupResources
        };

        runtimeRef.current = rt;

        setBoxDims({
          width: Math.max(90, Math.round(livePropsRef.current.height * boxAspect)),
          height: Math.max(72, Math.round(livePropsRef.current.height))
        });

        setStatus('ready');
        if (onLoadStateChange) onLoadStateChange('ready');
      } catch (err) {
        if (!cancelled) {
          console.error('SpineCanvasActor load error:', err);
          setStatus('error');
          if (onLoadStateChange) onLoadStateChange('error');
        }
      }
    })();

    return () => {
      cancelled = true;
      if (runtimeRef.current) {
        runtimeRef.current.disposed = true;
        runtimeRef.current.cleanupResources();
        runtimeRef.current = null;
      } else {
        try { localAtlas?.dispose(); } catch {}
        try { localTexture?.dispose(); } catch {}
      }
    };
  }, [charKey]);

  // Dispose shared WebGL SceneRenderer once on full component unmount
  useEffect(() => {
    return () => {
      if (webglRef.current) {
        try { webglRef.current.renderer?.dispose(); } catch {}
        webglRef.current = null;
      }
    };
  }, []);

  // 2. Apply animation changes (single-track smart layering OR multi-track array)
  useEffect(() => {
    const rt = runtimeRef.current;
    if (status !== 'ready' || !rt) return;

    const { skeletonData, skeletonJson, skeleton, state, bundle, sharedBank, fallbackHumanBank } = rt;

    const resolveAndRead = (reqAnim) => {
      const resolved = resolveAnimationKey(
        reqAnim,
        bundle.builtInAnims38,
        sharedBank,
        fallbackHumanBank
      );
      if (!resolved) return null;
      if (!skeletonData.findAnimation(resolved.key)) {
        const prepared = prepareAnimationForSkeleton(resolved.rawAnim, skeletonData);
        skeletonJson.readAnimation(prepared, resolved.key, skeletonData);
      }
      return skeletonData.findAnimation(resolved.key) || null;
    };

    try {
      if (Array.isArray(tracks) && tracks.length > 0) {
        // Multi-track playground mode
        const activeTrackIndices = new Set();
        const isPaused = !livePropsRef.current.isPlaying;
        for (const tr of tracks) {
          if (!tr || !tr.name || tr.name === 'None') continue;
          const animObj = resolveAndRead(tr.name);
          if (!animObj) continue;
          activeTrackIndices.add(tr.track);
          const currentEntry = state.getCurrent(tr.track);
          const wantLoop = tr.loop !== false;
          if (!currentEntry || currentEntry.animation.name !== animObj.name) {
            if (tr.track === 0) {
              skeleton.setToSetupPose();
            } else {
              skeleton.setSlotsToSetupPose();
            }
            const entry = state.setAnimation(tr.track, animObj.name, wantLoop);
            entry.mixDuration = isPaused ? 0 : 0.14;
          } else {
            currentEntry.loop = wantLoop;
          }
        }
        // Clear inactive tracks cleanly
        let clearedAny = false;
        for (let i = 0; i < state.tracks.length; i += 1) {
          if (state.tracks[i] && !activeTrackIndices.has(i)) {
            state.clearTrack(i);
            clearedAny = true;
          }
        }
        if (clearedAny) {
          skeleton.setToSetupPose();
        }
        const t0 = state.getCurrent(0);
        if (t0 && onAnimationDuration) onAnimationDuration(t0.animation.duration || 2.5);
      } else {
        // Studio / Modal single selection mode with intelligent partial-track support
        const animObj = resolveAndRead(animation || 'Idle');
        if (!animObj) return;

        const isPaused = !livePropsRef.current.isPlaying;
        const targetTrack = getTrackForAnimationName(animObj.name, bundle.isAnimal);
        if (targetTrack === 0) {
          // Full-body motion replaces partial layers so limbs don't conflict
          for (const pt of [1, 2, 3]) {
            if (state.getCurrent(pt)) state.clearTrack(pt);
          }
          const curr0 = state.getCurrent(0);
          if (!curr0 || curr0.animation.name !== animObj.name) {
            skeleton.setToSetupPose();
            const entry = state.setAnimation(0, animObj.name, isLooping);
            entry.mixDuration = isPaused ? 0 : 0.16;
          } else {
            curr0.loop = isLooping;
          }
        } else {
          // Ensure base Idle track exists underneath hand/leg/face layers
          if (!state.getCurrent(0)) {
            const idleAnim = resolveAndRead('Idle');
            if (idleAnim) {
              const baseEntry = state.setAnimation(0, idleAnim.name, true);
              baseEntry.mixDuration = 0;
            }
          }
          const currTrack = state.getCurrent(targetTrack);
          if (!currTrack || currTrack.animation.name !== animObj.name) {
            skeleton.setSlotsToSetupPose();
            const entry = state.setAnimation(targetTrack, animObj.name, isLooping);
            entry.mixDuration = isPaused ? 0 : 0.12;
          } else {
            currTrack.loop = isLooping;
          }
        }

        if (onAnimationDuration) {
          onAnimationDuration(animObj.duration || 2.5);
        }
      }

      rt.lastScrub = null;

      // Immediately pose a frame so paused previews reflect the newly chosen pose!
      if (!livePropsRef.current.isPlaying) {
        const scrub = livePropsRef.current.scrubTime;
        const curr0 = state.getCurrent(0);
        const dur = curr0?.animation?.duration || 2.0;
        const poseTime = typeof scrub === 'number' ? scrub : Math.min(0.28, dur * 0.3);
        for (const entry of state.tracks) {
          if (entry) {
            const d = entry.animation?.duration || 1;
            entry.trackTime = d > 0 ? (poseTime % d) : 0;
          }
        }
        skeleton.setToSetupPose();
        state.update(0);
        state.apply(skeleton);
        skeleton.updateWorldTransform(Physics.update);
      }
    } catch (err) {
      console.error('Spine animation apply error:', err);
    }
  }, [status, animation, tracks, isLooping]);

  // 3. Dedicated requestAnimationFrame WebGL render loop
  useEffect(() => {
    const rt = runtimeRef.current;
    const canvas = canvasRef.current;
    if (status !== 'ready' || !rt || !canvas) return;

    let rafId = 0;
    let lastNow = performance.now();

    const renderFrame = (now) => {
      if (rt.disposed || rt !== runtimeRef.current) return;
      rafId = requestAnimationFrame(renderFrame);

      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      const {
        isPlaying: playing,
        playbackSpeed: speed,
        scrubTime: scrub,
        drawBones: debugBones,
        hiddenSlots: hidden,
        onBonePositions: emitBones
      } = livePropsRef.current;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round((canvas.clientWidth || boxDims.width) * dpr));
      const targetH = Math.max(1, Math.round((canvas.clientHeight || boxDims.height) * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const { gl } = rt.context;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      // Update Spine AnimationState
      rt.skeleton.setToSetupPose();
      if (playing) {
        rt.state.update(dt * speed);
        rt.lastScrub = null;
      } else if (typeof scrub === 'number' && rt.lastScrub !== scrub) {
        rt.lastScrub = scrub;
        for (const entry of rt.state.tracks) {
          if (entry) {
            const dur = entry.animation?.duration || 1;
            entry.trackTime = dur > 0 ? (scrub % dur) : 0;
          }
        }
        rt.state.update(0);
      }

      rt.state.apply(rt.skeleton);

      // Apply user slot visibility overrides (CharacterPlayground slots drawer)
      if (hidden && (hidden.size > 0 || hidden.length > 0)) {
        const hiddenLower = new Set(
          Array.from(hidden instanceof Set ? hidden : hidden).map(s => String(s).toLowerCase())
        );
        for (const slot of rt.skeleton.slots) {
          const clean = slot.data.name.replace(/^(Boy|Girl|Man|Woman)\//i, '').toLowerCase();
          const shouldHide =
            hiddenLower.has(clean) ||
            hiddenLower.has(slot.data.name.toLowerCase()) ||
            Array.from(hiddenLower).some(h => clean === h || clean.startsWith(`${h}/`) || clean.endsWith(`/${h}`) || (h === 'body' && (clean.includes('torso') || clean.includes('pelvis') || clean.includes('hip') || clean.includes('body'))));
          if (shouldHide) {
            slot.attachment = null;
          }
        }
      }

      rt.skeleton.updateWorldTransform(Physics.update);

      // Position camera to cleanly frame full skeleton
      const { renderer, worldW, worldH, worldCenterX, worldCenterY } = rt;
      renderer.camera.setViewport(worldW, worldH);
      renderer.camera.position.set(worldCenterX, worldCenterY, 0);
      renderer.camera.update();

      renderer.begin();
      renderer.drawSkeleton(rt.skeleton, true);
      if (debugBones) {
        renderer.drawSkeletonDebug(rt.skeleton, true);
      }
      renderer.end();

      // Emit real world bone positions (throttled ~30fps when prop tracking needed)
      if (emitBones && now - rt.lastFrameBoneEmit > 32) {
        rt.lastFrameBoneEmit = now;
        const map = {};
        for (const b of rt.skeleton.bones) {
          const nx = (b.worldX - (worldCenterX - worldW / 2)) / worldW;
          const ny = (b.worldY - (worldCenterY - worldH / 2)) / worldH;
          map[b.data.name] = {
            xPct: nx * 100,
            yPct: ny * 100,
            rotation: -(b.worldRotationX || 0)
          };
        }
        emitBones(map);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [status, boxDims.width, boxDims.height]);

  if (status === 'error') {
    return (
      <img
        src={fallbackPortrait}
        alt={character?.name || 'Actor'}
        style={{
          height: `${height}px`,
          objectFit: 'contain',
          pointerEvents: 'none',
          userSelect: 'none',
          display: 'block',
          ...style
        }}
      />
    );
  }

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: `${boxDims.width}px`,
        height: `${boxDims.height}px`,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        pointerEvents: 'none',
        userSelect: 'none',
        ...style
      }}
    >
      {status === 'loading' && (
        <img
          src={fallbackPortrait}
          alt={character?.name || 'Actor'}
          style={{
            position: 'absolute',
            bottom: '4%',
            height: '82%',
            objectFit: 'contain',
            opacity: 0.72,
            pointerEvents: 'none'
          }}
        />
      )}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          opacity: status === 'ready' ? 1 : 0,
          transition: 'opacity 0.15s ease'
        }}
      />
    </div>
  );
}
