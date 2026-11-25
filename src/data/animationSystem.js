// AutoDraft Animation System - Data-driven Engine
// Reverse-engineered and verified directly from autodraft.in (eMt & Jqe components)

import { BUILTIN_ANIMATIONS } from './charactersData.js';
import { 
  AUTODRAFT_ANIMATIONS, 
  getAnimationCategory, 
  getAnimationMotionType,
  getAnimationTrackType
} from './autodraftAnimations.js';

export const ANGLE_FILTERS = [
  { pose: "all", label: "ALL VIEWS" },
  { pose: "front", label: "FRONT" },
  { pose: "front-side", label: "3/4 FRONT" },
  { pose: "side", label: "SIDE" },
  { pose: "back", label: "3/4 BACK" },
  { pose: "back-2", label: "BACK" }
];

export const ANIMAL_BASE_IDS = [
  'Tiger', 'Lion', 'Cow', 'Cow_2', 'Cow_3', 'Pig', 'Deer', 'Fox', 
  'Zebra', 'Cheetah', 'Camel', 'Donkey', 'Donkey_2', 'Goat', 'Goat_2', 
  'Horse', 'Elephant', 'Cat'
];

export const ANIMAL_ANIMATIONS = [
  {
    id: "Idle",
    name: "Idle",
    category: "Daily Life & Gestures",
    icon: "🐾",
    motionType: "idle",
    speed: 1.0,
    amplitude: 6,
    fps: 30,
    durationSec: 2.5,
    supportedAngles: ["front", "front-side", "side"]
  },
  {
    id: "Walk",
    name: "Walk",
    category: "Locomotion & Walking",
    icon: "🐾",
    motionType: "walk",
    speed: 1.0,
    amplitude: 14,
    fps: 30,
    durationSec: 2.0,
    supportedAngles: ["front", "front-side", "side"]
  },
  {
    id: "Run",
    name: "Run",
    category: "Locomotion & Walking",
    icon: "⚡",
    motionType: "run",
    speed: 1.5,
    amplitude: 22,
    fps: 30,
    durationSec: 1.4,
    supportedAngles: ["front", "front-side", "side"]
  },
  {
    id: "Jumping",
    name: "Jumping",
    category: "Locomotion & Walking",
    icon: "🦘",
    motionType: "action_loop",
    speed: 1.2,
    amplitude: 20,
    fps: 30,
    durationSec: 1.6,
    supportedAngles: ["front", "front-side", "side"]
  },
  {
    id: "Roar",
    name: "Roar",
    category: "Dialogue & LipSync",
    icon: "🦁",
    motionType: "talking",
    speed: 1.0,
    amplitude: 12,
    fps: 30,
    durationSec: 2.0,
    supportedAngles: ["front", "front-side", "side"]
  },
  {
    id: "Talking",
    name: "Talking",
    category: "Dialogue & LipSync",
    icon: "🗣️",
    motionType: "talking",
    speed: 1.0,
    amplitude: 10,
    fps: 30,
    durationSec: 2.0,
    supportedAngles: ["front", "front-side", "side"]
  },
  {
    id: "Ex/Talking",
    name: "Expressive Talking",
    category: "Dialogue & LipSync",
    icon: "💬",
    motionType: "talking",
    speed: 1.0,
    amplitude: 10,
    fps: 30,
    durationSec: 2.0,
    supportedAngles: ["front", "front-side", "side"]
  },
  {
    id: "Eating",
    name: "Eating",
    category: "Daily Life & Gestures",
    icon: "🌿",
    motionType: "action_loop",
    speed: 1.0,
    amplitude: 10,
    fps: 30,
    durationSec: 2.5,
    supportedAngles: ["front-side", "side"]
  },
  {
    id: "Drinking_Water",
    name: "Drinking Water",
    category: "Daily Life & Gestures",
    icon: "💧",
    motionType: "action_loop",
    speed: 1.0,
    amplitude: 10,
    fps: 30,
    durationSec: 2.5,
    supportedAngles: ["front-side", "side"]
  },
  {
    id: "Attack",
    name: "Attack",
    category: "Action & Combat",
    icon: "⚔️",
    motionType: "combat",
    speed: 1.5,
    amplitude: 24,
    fps: 30,
    durationSec: 1.8,
    supportedAngles: ["front-side", "side"]
  }
];

// Helper to determine available views/structures for any character
export function getCharacterStructures(char) {
  if (!char) return [];
  const baseId = char.baseId || char.id;
  const isAnimal = ANIMAL_BASE_IDS.includes(baseId);

  // Every AutoDraft character has front and side; many have front-side and back
  const structures = [
    { pose: "front-side", label: "3/4 FRONT" },
    { pose: "front", label: "FRONT" },
    { pose: "side", label: "SIDE" }
  ];

  if (!isAnimal) {
    structures.push(
      { pose: "back", label: "3/4 BACK" },
      { pose: "back-2", label: "BACK" }
    );
  }

  return structures;
}

// Extensible helper: returns data-driven animation list for ANY selected character
export function getCharacterAnimations(char) {
  if (!char) return [];
  const baseId = char.baseId || char.id;
  const isAnimal = ANIMAL_BASE_IDS.includes(baseId) || char.category === 'Animals';

  let list = [];

  if (isAnimal) {
    list = [...ANIMAL_ANIMATIONS];
  } else {
    // For human characters, return the verified clean built-in animations (all 394 items)
    list = AUTODRAFT_ANIMATIONS.map(animName => {
      const existing = BUILTIN_ANIMATIONS.find(b => b.id === animName);
      if (existing) {
        return {
          ...existing,
          supportedAngles: existing.supportedAngles || ['front', 'front-side', 'side', 'back', 'back-2']
        };
      }
      const cat = getAnimationCategory(animName);
      const motion = getAnimationMotionType(animName);
      const track = getAnimationTrackType(animName);
      return {
        id: animName,
        name: animName.replace(/_/g, ' '),
        category: cat,
        trackType: track,
        icon: motion === 'walk' ? '🚶' : motion === 'run' ? '🏃' : motion === 'combat' ? '⚔️' : motion === 'dance' ? '💃' : motion === 'talking' ? '🗣️' : motion === 'emotion' ? '😀' : '✨',
        motionType: motion,
        speed: 1.0,
        fps: 30,
        durationSec: 3.0,
        supportedAngles: ['front', 'front-side', 'side', 'back', 'back-2']
      };
    });
  }

  // If character has custom animations assigned, append or override
  if (Array.isArray(char.customAnimations)) {
    list = [...char.customAnimations, ...list];
  }

  return list;
}

// Group animations by category
export function groupAnimationsByCategory(animations) {
  const groups = {};
  animations.forEach(anim => {
    const cat = anim.category || 'Poses & Idle';
    if (!groups[cat]) {
      groups[cat] = [];
    }
    groups[cat].push(anim);
  });
  return groups;
}
