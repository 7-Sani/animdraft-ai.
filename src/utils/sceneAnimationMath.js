/**
 * Shared math, presets, and evaluation helpers for On-Canvas Motion Paths
 * and AutoDraft-style Camera Framing (Frame A -> Frame B, Pan/Zoom/Angle).
 */

import { CHARACTERS_DATA } from '../data/charactersData';

export const EASING_OPTIONS = [
  { id: 'linear', label: 'Linear' },
  { id: 'ease-in-out', label: 'Smooth (Ease In-Out)' },
  { id: 'ease-in', label: 'Accelerate (Ease In)' },
  { id: 'ease-out', label: 'Decelerate (Ease Out)' }
];

export const CAMERA_SHOT_PRESETS = [
  {
    id: 'wide',
    label: 'Wide Shot',
    nodeBEnabled: false,
    frameA: { x: 50, y: 50, zoom: 1.0, tilt: 0, pitch: 0 },
    frameB: { x: 50, y: 50, zoom: 1.0, tilt: 0, pitch: 0 }
  },
  {
    id: 'medium',
    label: 'Medium',
    nodeBEnabled: false,
    frameA: { x: 50, y: 52, zoom: 1.35, tilt: 0, pitch: 0 },
    frameB: { x: 50, y: 52, zoom: 1.35, tilt: 0, pitch: 0 }
  },
  {
    id: 'closeup',
    label: 'Close-Up',
    nodeBEnabled: false,
    frameA: { x: 50, y: 45, zoom: 1.85, tilt: 0, pitch: 0 },
    frameB: { x: 50, y: 45, zoom: 1.85, tilt: 0, pitch: 0 }
  },
  {
    id: 'zoom-in',
    label: 'Zoom In (A→B)',
    nodeBEnabled: true,
    frameA: { x: 50, y: 50, zoom: 1.0, tilt: 0, pitch: 0 },
    frameB: { x: 50, y: 46, zoom: 1.65, tilt: 0, pitch: 0 }
  },
  {
    id: 'zoom-out',
    label: 'Zoom Out (A→B)',
    nodeBEnabled: true,
    frameA: { x: 50, y: 46, zoom: 1.7, tilt: 0, pitch: 0 },
    frameB: { x: 50, y: 50, zoom: 1.0, tilt: 0, pitch: 0 }
  },
  {
    id: 'pan-lr',
    label: 'Pan L → R',
    nodeBEnabled: true,
    frameA: { x: 32, y: 50, zoom: 1.45, tilt: 0, pitch: 0 },
    frameB: { x: 68, y: 50, zoom: 1.45, tilt: 0, pitch: 0 }
  },
  {
    id: 'pan-rl',
    label: 'Pan R → L',
    nodeBEnabled: true,
    frameA: { x: 68, y: 50, zoom: 1.45, tilt: 0, pitch: 0 },
    frameB: { x: 32, y: 50, zoom: 1.45, tilt: 0, pitch: 0 }
  }
];

export const CAMERA_ANGLE_PRESETS = [
  { id: 'eye-level', label: 'Eye Level', pitch: 0, tilt: 0 },
  { id: 'low-angle', label: 'Low Angle', pitch: 14, tilt: 0 },
  { id: 'high-angle', label: 'High Angle', pitch: -14, tilt: 0 },
  { id: 'dutch-left', label: 'Dutch -9°', pitch: 0, tilt: -9 },
  { id: 'dutch-right', label: 'Dutch +9°', pitch: 0, tilt: 9 }
];

export const DEFAULT_CAMERA_STATE = {
  enabled: true,
  previewLive: true,
  showFrames: false,
  shotPreset: 'wide',
  anglePreset: 'eye-level',
  nodeBEnabled: false,
  startTime: 0,
  duration: 5.0,
  easing: 'ease-in-out',
  frameA: { x: 50, y: 50, zoom: 1.0, tilt: 0, pitch: 0 },
  frameB: { x: 50, y: 46, zoom: 1.55, tilt: 0, pitch: 0 }
};

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function applyEasing(u, easing = 'ease-in-out') {
  const t = clamp(u, 0, 1);
  switch (easing) {
    case 'ease-in':
      return t * t;
    case 'ease-out':
      return t * (2 - t);
    case 'ease-in-out':
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    case 'linear':
    default:
      return t;
  }
}

/**
 * Create a clean default quadratic-Bezier Motion Path starting near `(x, y)`.
 */
export function createDefaultMotionPath(x = 30, y = 12, duration = 3.5) {
  const startX = clamp(Number.isFinite(x) ? x : 30, 8, 92);
  const startY = clamp(Number.isFinite(y) ? y : 12, 2, 82);
  const endX = startX > 55 ? 22 : 78;
  const endY = startY;
  return {
    enabled: true,
    startX,
    startY,
    controlX: Number(((startX + endX) / 2).toFixed(1)),
    controlY: Number(clamp(startY + 6, 4, 82).toFixed(1)),
    endX,
    endY,
    startTime: 0,
    duration: clamp(duration, 0.5, 5.0),
    easing: 'ease-in-out',
    autoOrient: true
  };
}

/**
 * Create named preset motion trajectories across the stage.
 */
export function buildMotionPathPreset(presetId, currentX = 50, currentY = 12) {
  const baseY = clamp(currentY ?? 12, 4, 76);
  switch (presetId) {
    case 'walk-lr':
      return {
        enabled: true,
        startX: 16,
        startY: baseY,
        controlX: 50,
        controlY: baseY,
        endX: 84,
        endY: baseY,
        startTime: 0,
        duration: 4.0,
        easing: 'linear',
        autoOrient: true
      };
    case 'walk-rl':
      return {
        enabled: true,
        startX: 84,
        startY: baseY,
        controlX: 50,
        controlY: baseY,
        endX: 16,
        endY: baseY,
        startTime: 0,
        duration: 4.0,
        easing: 'linear',
        autoOrient: true
      };
    case 'arc-jump':
      return {
        enabled: true,
        startX: clamp(currentX - 24, 12, 75),
        startY: baseY,
        controlX: clamp(currentX, 18, 82),
        controlY: clamp(baseY + 34, 12, 76),
        endX: clamp(currentX + 24, 25, 88),
        endY: baseY,
        startTime: 0,
        duration: 2.5,
        easing: 'ease-in-out',
        autoOrient: true
      };
    case 'enter-left':
      return {
        enabled: true,
        startX: 6,
        startY: baseY,
        controlX: 28,
        controlY: baseY,
        endX: 50,
        endY: baseY,
        startTime: 0,
        duration: 2.5,
        easing: 'ease-out',
        autoOrient: true
      };
    default:
      return createDefaultMotionPath(currentX, currentY);
  }
}

/**
 * Evaluate Quadratic Bezier Motion Path at `currentTime` (seconds).
 * Returns interpolated `(x, y)`, normalized progress `0..1`, horizontal derivative `dx`,
 * and whether the item should auto-flip left (`shouldFlipLeft`).
 */
export function evaluateMotionPath(motionPath, currentTime = 0, fallbackX = 50, fallbackY = 12) {
  if (!motionPath || !motionPath.enabled) {
    return { active: false, x: fallbackX, y: fallbackY, progress: 0, dx: 0, shouldFlipLeft: null };
  }

  const sX = Number.isFinite(motionPath.startX) ? motionPath.startX : fallbackX;
  const sY = Number.isFinite(motionPath.startY) ? motionPath.startY : fallbackY;
  const cX = Number.isFinite(motionPath.controlX) ? motionPath.controlX : (sX + (motionPath.endX ?? fallbackX)) / 2;
  const cY = Number.isFinite(motionPath.controlY) ? motionPath.controlY : (sY + (motionPath.endY ?? fallbackY)) / 2;
  const eX = Number.isFinite(motionPath.endX) ? motionPath.endX : fallbackX;
  const eY = Number.isFinite(motionPath.endY) ? motionPath.endY : fallbackY;

  const startTime = Math.max(0, Number(motionPath.startTime) || 0);
  const dur = Math.max(0.1, Number(motionPath.duration) || 3.5);
  const rawU = clamp((currentTime - startTime) / dur, 0, 1);
  const t = applyEasing(rawU, motionPath.easing || 'ease-in-out');
  const inv = 1 - t;

  const x = inv * inv * sX + 2 * inv * t * cX + t * t * eX;
  const y = inv * inv * sY + 2 * inv * t * cY + t * t * eY;
  // Derivative dx/dt for travel direction detection
  const dx = 2 * inv * (cX - sX) + 2 * t * (eX - cX);
  const dirSample = Math.abs(dx) > 0.05 ? dx : (eX - sX);

  return {
    active: true,
    x: clamp(Number(x.toFixed(2)), 2, 98),
    y: clamp(Number(y.toFixed(2)), 0, 92),
    progress: rawU,
    dx: dirSample,
    shouldFlipLeft: motionPath.autoOrient !== false && Math.abs(dirSample) > 0.4 ? dirSample < 0 : null
  };
}

/**
 * Interpolate active AutoDraft Scene Camera Frame A -> Frame B at `currentTime`.
 */
export function evaluateCameraFrame(cameraState, currentTime = 0) {
  const cam = cameraState || DEFAULT_CAMERA_STATE;
  const fA = cam.frameA || DEFAULT_CAMERA_STATE.frameA;
  const fB = cam.frameB || fA;

  if (!cam.enabled) {
    return {
      active: false,
      x: 50,
      y: 50,
      zoom: 1,
      tilt: 0,
      pitch: 0,
      progress: 0,
      cssTransform: 'none'
    };
  }

  let t = 0;
  if (cam.nodeBEnabled) {
    const startTime = Math.max(0, Number(cam.startTime) || 0);
    const dur = Math.max(0.1, Number(cam.duration) || 5.0);
    const rawU = clamp((currentTime - startTime) / dur, 0, 1);
    t = applyEasing(rawU, cam.easing || 'ease-in-out');
  }

  const x = lerp(fA.x ?? 50, fB.x ?? 50, t);
  const y = lerp(fA.y ?? 50, fB.y ?? 50, t);
  const zoom = clamp(lerp(fA.zoom ?? 1, fB.zoom ?? 1, t), 0.7, 3.0);
  const tilt = lerp(fA.tilt ?? 0, fB.tilt ?? 0, t);
  const pitch = lerp(fA.pitch ?? 0, fB.pitch ?? 0, t);

  const tx = Number((50 - x).toFixed(2));
  const ty = Number((50 - y).toFixed(2));
  const pitchScale = Math.abs(pitch) > 0 || Math.abs(tilt) > 0 ? 1.07 : 1.0;
  const effectiveZoom = Number((zoom * pitchScale).toFixed(3));

  const isNeutral =
    Math.abs(effectiveZoom - 1) < 0.005 &&
    Math.abs(tx) < 0.1 &&
    Math.abs(ty) < 0.1 &&
    Math.abs(tilt) < 0.1 &&
    Math.abs(pitch) < 0.1;

  const cssTransform = isNeutral
    ? 'none'
    : `perspective(1100px) rotateX(${pitch.toFixed(1)}deg) rotateZ(${tilt.toFixed(1)}deg) scale(${effectiveZoom}) translate(${tx}%, ${ty}%)`;

  return {
    active: !isNeutral,
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    zoom: Number(zoom.toFixed(2)),
    tilt: Number(tilt.toFixed(1)),
    pitch: Number(pitch.toFixed(1)),
    progress: t,
    cssTransform
  };
}

/**
 * Determine if a character has a dedicated `_Front` Spine rig in CHARACTERS_DATA.
 */
export function hasDedicatedFrontRig(character) {
  if (!character) return false;
  const baseId = character.baseId || character.id;
  return CHARACTERS_DATA.some(
    (c) => c.id === `${baseId}_Front` || (c.baseId === baseId && c.isFront)
  );
}

/**
 * Compute subtle non-destructive visual camera-angle perspective cue for characters
 * across the 5 AutoDraft turnaround angles (`front`, `front-side`, `side`, `back`, `back-2`).
 */
export function getCharacterAngleTransform(angle = 'side', hasFrontSkeleton = false) {
  switch (angle) {
    case 'front':
      return hasFrontSkeleton ? '' : ' perspective(650px) rotateY(-12deg)';
    case 'front-side':
      return ' perspective(650px) rotateY(-6deg)';
    case 'back':
      return ' perspective(650px) rotateY(14deg)';
    case 'back-2':
      return ' perspective(650px) rotateY(22deg)';
    case 'side':
    default:
      return '';
  }
}
