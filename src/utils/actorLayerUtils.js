import {
  AUTODRAFT_ANIMATIONS,
  AUTODRAFT_FRONT_ANIMATIONS,
  getAnimationTrackType,
  getAnimationCategory,
  getAnimationMotionType
} from '../data/autodraftAnimations';
import { ANIMAL_ANIMATIONS } from '../data/animationSystem';
import { isAnimalCharacter } from './spineConverter';
import { hasDedicatedFrontRig } from './sceneAnimationMath';

export const SPEAKING_STYLE_OPTIONS = [
  { id: 'Lipsing_Loop_No_Movement', label: 'Natural Talk' },
  { id: 'Talking_Face_Expression', label: 'Expressive Talk' },
  { id: 'Angry_Lipsing_Expression', label: 'Angry Talk' },
  { id: 'Sad_Lipsing_Loop_Expression', label: 'Sad Talk' }
];

export const BLEND_MODE_OPTIONS = [
  { id: 'normal', label: 'Normal' },
  { id: 'multiply', label: 'Multiply' },
  { id: 'screen', label: 'Screen' },
  { id: 'overlay', label: 'Overlay' },
  { id: 'darken', label: 'Darken' },
  { id: 'lighten', label: 'Lighten' }
];

export const CHARACTER_FILTER_PRESETS = [
  { id: 'none', label: 'Natural', css: '' },
  { id: 'warm', label: 'Warm', css: 'brightness(1.03) saturate(1.18) sepia(0.14)' },
  { id: 'cool', label: 'Cool', css: 'brightness(0.94) contrast(1.06) saturate(0.88) hue-rotate(14deg)' },
  { id: 'vivid', label: 'Vivid', css: 'saturate(1.32) contrast(1.08)' },
  { id: 'noir', label: 'Noir B&W', css: 'grayscale(1) contrast(1.16)' },
  { id: 'silhouette', label: 'Shadow', css: 'brightness(0.08) contrast(1.4)' }
];

export function formatAnimLabel(rawName = '') {
  return String(rawName || 'Idle')
    .replace(/_Hand_Part2?$/i, '')
    .replace(/_Hand_part$/i, '')
    .replace(/_Leg_Part$/i, '')
    .replace(/_Face_Expression$/i, '')
    .replace(/_Expression$/i, '')
    .replace(/_/g, ' ')
    .trim();
}

export function getActorBaseAnimKey(actor) {
  if (!actor) return 'Idle';
  if (typeof actor.animation === 'string') return actor.animation || 'Idle';
  return actor.animation?.id || actor.animation?.name || 'Idle';
}

export function resolveFrontSpeakingClip(clipId, actor) {
  const isFront = actor?.angle === 'front' && hasDedicatedFrontRig(actor?.character);
  if (!isFront) return clipId || 'Lipsing_Loop_No_Movement';
  if (clipId === 'Talking_Face_Expression') return 'Talking_Expression_Part';
  return clipId || 'Lipsing_Loop_No_Movement';
}

/**
 * Returns categorized animation options compatible with a given actor & track role.
 */
export function getTrackOptionsForActor(actor, role = 'full_body') {
  const isAnimal = isAnimalCharacter(actor?.character);
  if (isAnimal) {
    if (role !== 'full_body') return [];
    return ANIMAL_ANIMATIONS.map((a) => ({
      id: a.id,
      name: a.name || a.id.replace(/_/g, ' '),
      category: a.category || 'Animal'
    }));
  }

  const isFront = actor?.angle === 'front' && hasDedicatedFrontRig(actor?.character);
  const sourceList = isFront ? AUTODRAFT_FRONT_ANIMATIONS : AUTODRAFT_ANIMATIONS;

  return sourceList
    .filter((item) => {
      const key = typeof item === 'string' ? item : (item.id || item.name);
      return getAnimationTrackType(key) === role;
    })
    .map((item) => {
      const key = typeof item === 'string' ? item : (item.id || item.name);
      return {
        id: key,
        name: key.replace(/_/g, ' '),
        label: formatAnimLabel(key),
        category: getAnimationCategory(key)
      };
    });
}

/**
 * Builds an ordered Spine AnimationState tracks array (Track 0..5) for simultaneous layering:
 * 0 = Base Full Body
 * 1 = Hand Gesture (_Hand_Part)
 * 2 = Leg Pose (_Leg_Part)
 * 3 = Facial Expression / Eye Gaze
 * 4 = Speaking Lip-Sync (Lipsing_Loop_No_Movement / tone variants)
 * 5 = Auto Eye Blink (Eyeblink)
 */
export function buildActorSpineTracks(actor, isLooping = true) {
  if (!actor || !actor.character) return null;
  if (actor.customBundle) return null;

  const isAnimal = isAnimalCharacter(actor.character);
  const rawBase = getActorBaseAnimKey(actor);
  if (isAnimal) {
    return null;
  }

  const baseType = getAnimationTrackType(rawBase);
  const handClip = actor.handAnimation && actor.handAnimation !== 'None'
    ? actor.handAnimation
    : (baseType === 'hand_part' ? rawBase : null);
  const legClip = actor.legAnimation && actor.legAnimation !== 'None'
    ? actor.legAnimation
    : (baseType === 'leg_part' ? rawBase : null);
  const exprClip = actor.expressionAnimation && actor.expressionAnimation !== 'None'
    ? actor.expressionAnimation
    : (baseType === 'expression' ? rawBase : null);

  const isSpeaking = Boolean(actor.isSpeaking);
  const suppressBlink = /^(Sleeping|Fainting)/i.test(rawBase);
  const autoBlink = actor.autoBlink !== false && !suppressBlink;

  const hasMultiLayer = Boolean(handClip || legClip || exprClip || isSpeaking || autoBlink);
  if (!hasMultiLayer && baseType === 'full_body') {
    return null;
  }

  const baseName = baseType === 'full_body' ? rawBase : 'Idle';
  const tracks = [{ track: 0, name: baseName, loop: isLooping }];

  if (handClip) tracks.push({ track: 1, name: handClip, loop: isLooping });
  if (legClip) tracks.push({ track: 2, name: legClip, loop: isLooping });
  if (exprClip) tracks.push({ track: 3, name: exprClip, loop: isLooping });
  if (isSpeaking) {
    tracks.push({
      track: 4,
      name: resolveFrontSpeakingClip(actor.speakingStyle || 'Lipsing_Loop_No_Movement', actor),
      loop: true
    });
  }
  if (autoBlink) {
    tracks.push({ track: 5, name: 'Eyeblink', loop: true });
  }

  return tracks;
}

/**
 * Computes an immutable actor patch when selecting an animation from the Studio library.
 * - Full-body animations update Track 0 and clear limb overrides while preserving facial/speaking/blink layers.
 * - Partial animations (_Hand_Part, _Leg_Part, _Expression) layer cleanly onto Track 1/2/3 without disturbing Track 0.
 */
export function getActorLayerPatchForAnimation(anim) {
  const animId = typeof anim === 'string' ? anim : (anim?.id || anim?.name || 'Idle');
  const trackType = getAnimationTrackType(animId);

  if (trackType === 'hand_part') {
    return { trackType, patch: { handAnimation: animId } };
  }
  if (trackType === 'leg_part') {
    return { trackType, patch: { legAnimation: animId } };
  }
  if (trackType === 'expression') {
    return { trackType, patch: { expressionAnimation: animId } };
  }

  const normalizedAnim = typeof anim === 'object' && anim !== null
    ? anim
    : {
        id: animId,
        name: animId.replace(/_/g, ' '),
        category: getAnimationCategory(animId),
        motionType: getAnimationMotionType(animId),
        durationSec: 2.5
      };

  return {
    trackType: 'full_body',
    patch: {
      animation: normalizedAnim,
      handAnimation: null,
      legAnimation: null
    }
  };
}

export function getActorFilterCss(actor, includeDropShadow = true) {
  const parts = [];
  if (includeDropShadow && actor?.dropShadow !== false) {
    parts.push('drop-shadow(0 16px 26px rgba(0, 0, 0, 0.58))');
  }
  const presetId = actor?.colorPreset || 'none';
  const preset = CHARACTER_FILTER_PRESETS.find((p) => p.id === presetId);
  if (preset?.css) {
    parts.push(preset.css);
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}
