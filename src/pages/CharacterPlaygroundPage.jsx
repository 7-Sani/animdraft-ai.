import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CHARACTERS_DATA } from '../data/charactersData';
import { ALL_PROPS } from '../data/propsData';
import { AUTODRAFT_ANIMATIONS } from '../data/autodraftAnimations';
import { ANIMAL_ANIMATIONS } from '../data/animationSystem';
import { isAnimalCharacter } from '../utils/spineConverter';
import {
  getCharacterAllSixViews,
  resolveSupportedPose
} from '../utils/sceneAnimationMath';
import SpineCanvasActor from '../components/studio/SpineCanvasActor';
import {
  Play,
  Pause,
  RotateCcw,
  FlipHorizontal,
  Eye,
  EyeOff,
  Plus,
  X,
  ChevronRight,
  Download,
  Sparkles,
  Upload,
  FileCode,
  Film,
  Menu,
  Image as ImageIcon
} from 'lucide-react';

const SIDEBAR_WIDTH = 260;

// Official AutoDraft Skeleton Bone Anatomy
const DEFAULT_BONES = [
  { id: 'root', name: 'Root', type: 'root' },
  { id: 'hip', name: 'Hip', type: 'body' },
  { id: 'torso', name: 'Torso', type: 'body' },
  { id: 'neck', name: 'Neck', type: 'head' },
  { id: 'head', name: 'Head', type: 'head' },
  { id: 'EB', name: 'Eyebrows (EB)', type: 'face' },
  { id: 'Eyeball_L', name: 'Left Eyeball', type: 'face' },
  { id: 'Eyeball_R', name: 'Right Eyeball', type: 'face' },
  { id: 'mouth', name: 'Mouth / Lips', type: 'face' },
  { id: 'arm_L', name: 'Left Arm', type: 'arm' },
  { id: 'L_Palm', name: 'Left Hand (L_Palm)', type: 'arm' },
  { id: 'arm_R', name: 'Right Arm', type: 'arm' },
  { id: 'R_Palm', name: 'Right Hand (R_Palm)', type: 'arm' },
  { id: 'leg_L', name: 'Left Leg', type: 'leg' },
  { id: 'L_Shoes', name: 'Left Foot (L_Shoes)', type: 'leg' },
  { id: 'leg_R', name: 'Right Leg', type: 'leg' },
  { id: 'R_Shoes', name: 'Right Foot (R_Shoes)', type: 'leg' }
];

// Official AutoDraft Slot Anatomy
const DEFAULT_SLOTS = [
  { id: 'Body', name: 'Body Mesh', visible: true },
  { id: 'Head', name: 'Head & Face', visible: true },
  { id: 'EB', name: 'Eyebrows (EB)', visible: true },
  { id: 'Eyeball_L', name: 'Left Eye (Eyeball_L)', visible: true },
  { id: 'Eyeball_R', name: 'Right Eye (Eyeball_R)', visible: true },
  { id: 'Mouth', name: 'Mouth / Phonemes', visible: true },
  { id: 'L_Palm', name: 'Left Palm & Hand', visible: true },
  { id: 'R_Palm', name: 'Right Palm & Hand', visible: true },
  { id: 'L_Shoes', name: 'Left Shoes', visible: true },
  { id: 'R_Shoes', name: 'Right Shoes', visible: true }
];

const getTrackLabel = (trackIdx) => {
  if (trackIdx === 0) return 'Base Locomotion';
  if (trackIdx === 1) return 'Upper Body Action';
  if (trackIdx === 2) return 'Facial & LipSync';
  return `Overlay Layer ${trackIdx + 1}`;
};

export default function CharacterPlaygroundPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useAuth();

  // Primary active character (exclude auxiliary _Front rig rows from preset picker)
  const presetCharacters = useMemo(() => CHARACTERS_DATA.filter(c => !c.isFront), []);
  const initialCharId = searchParams.get('character') || 'deepak';
  const initialCharacter = presetCharacters.find(
    c => c.id.toLowerCase() === initialCharId.toLowerCase() || (c.baseId || '').toLowerCase() === initialCharId.toLowerCase()
  ) || presetCharacters[0];

  const [activeCharacter, setActiveCharacter] = useState(initialCharacter);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0); // 0.5x, 1x, 2x, 4x
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Multi-Track Animations
  const [trackAnimations, setTrackAnimations] = useState([
    { track: 0, name: 'Walk', loop: true },
    { track: 1, name: 'None', loop: true },
    { track: 2, name: 'None', loop: true }
  ]);
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);

  // Transformer Gizmo state (position, scale, rotation)
  const [actorX, setActorX] = useState(50); // percentage 0-100
  const [actorY, setActorY] = useState(14); // percentage 0-100
  const [actorScale, setActorScale] = useState(() => (typeof window !== 'undefined' && window.innerWidth <= 640 ? 240 : 340)); // pixel height
  const [actorRotation, setActorRotation] = useState(0); // degrees -180 to 180
  const [isFlippedX, setIsFlippedX] = useState(false);
  const [actorAngle, setActorAngle] = useState(() => resolveSupportedPose(initialCharacter, 'front-side'));

  // Custom uploaded Spine bundle (.atlas + .json + texture image)
  const [customUpload, setCustomUpload] = useState({ atlasText: null, jsonData: null, textureUrl: null, name: null, id: 0 });
  const isCustomBundleReady = Boolean(customUpload.atlasText && customUpload.jsonData && customUpload.textureUrl);

  // Dragging & Transforming state
  const [isDragging, setIsDragging] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const resizeHandleTypeRef = useRef('topRight');

  // Bones, Slots & Skeleton Metadata
  const [bones, setBones] = useState(DEFAULT_BONES);
  const [drawBones, setDrawBones] = useState(false);
  const [liveBones, setLiveBones] = useState({});
  const [attachedProps, setAttachedProps] = useState({}); // { [boneId]: propObject }
  const [activeBoneAttachModal, setActiveBoneAttachModal] = useState(null); // boneId
  const [customAnimations, setCustomAnimations] = useState([]);

  // Slots visibility
  const [slots, setSlots] = useState(DEFAULT_SLOTS);
  const hiddenSlotSet = useMemo(() => new Set(slots.filter(s => !s.visible).map(s => s.id)), [slots]);
  const isAnimalActor = !isCustomBundleReady && isAnimalCharacter(activeCharacter);
  const sixViews = useMemo(() => getCharacterAllSixViews(activeCharacter), [activeCharacter]);
  const resolvedActorAngle = useMemo(() => resolveSupportedPose(activeCharacter, actorAngle), [activeCharacter, actorAngle]);

  // Keep track names valid when switching between human, animal, or custom skeletons
  useEffect(() => {
    if (isCustomBundleReady && customAnimations.length > 0) {
      const customSet = new Set(customAnimations.map(a => a.toLowerCase()));
      setTrackAnimations(prev => prev.map((t, idx) => {
        if (idx === 0 && !customSet.has((t.name || '').toLowerCase())) {
          return { ...t, name: customAnimations[0] };
        }
        if (idx > 0 && t.name !== 'None' && !customSet.has((t.name || '').toLowerCase())) {
          return { ...t, name: 'None' };
        }
        return t;
      }));
      return;
    }

    if (isAnimalActor) {
      const animalIds = new Set(ANIMAL_ANIMATIONS.map(a => a.id.toLowerCase()));
      setTrackAnimations(prev => prev.map((t, idx) => {
        if (idx === 0 && !animalIds.has((t.name || '').toLowerCase())) {
          return { ...t, name: 'Walk' };
        }
        if (idx > 0 && t.name !== 'None' && !animalIds.has((t.name || '').toLowerCase())) {
          return { ...t, name: 'None' };
        }
        return t;
      }));
    }
  }, [isAnimalActor, activeCharacter?.id, isCustomBundleReady, customAnimations]);

  // Keep actorAngle valid whenever character changes
  useEffect(() => {
    const validPose = resolveSupportedPose(activeCharacter, actorAngle);
    if (validPose !== actorAngle) {
      setActorAngle(validPose);
    }
  }, [activeCharacter, actorAngle]);

  // Stage Background
  const [canvasBg, setCanvasBg] = useState('grid'); // 'grid' | 'black' | 'chroma-green' | 'chroma-blue' | 'white'

  // DOM Refs
  const stageContainerRef = useRef(null);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, initialX: 50, initialY: 14 });
  const rotateStartRef = useRef({ initialRotation: 0, centerX: 0, centerY: 0 });
  const resizeStartRef = useRef({ mouseX: 0, mouseY: 0, initialScale: 340 });

  // Revoke any object URL on unmount or texture replacement
  useEffect(() => {
    const url = customUpload.textureUrl;
    return () => {
      if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    };
  }, [customUpload.textureUrl]);

  // Populate real skeleton bones, slots & animations whenever Spine rig loads
  const handleSkeletonReady = useCallback((meta) => {
    if (!meta) return;
    if (Array.isArray(meta.bones) && meta.bones.length > 0) {
      setBones(meta.bones);
    }
    if (Array.isArray(meta.slots) && meta.slots.length > 0) {
      setSlots(meta.slots);
    }
    if (meta.isCustom && Array.isArray(meta.animations)) {
      setCustomAnimations(meta.animations);
    }
  }, []);

  // Handle URL change
  useEffect(() => {
    const charParam = searchParams.get('character');
    if (charParam) {
      const found = presetCharacters.find(
        c => c.id.toLowerCase() === charParam.toLowerCase() || c.baseId?.toLowerCase() === charParam.toLowerCase()
      );
      if (found) setActiveCharacter(found);
    }
    const animParam = searchParams.get('anim') || searchParams.get('animation');
    if (animParam) {
      setTrackAnimations(prev => prev.map((t, idx) => idx === 0 ? { ...t, name: animParam } : t));
      setIsPlaying(true);
    }
  }, [searchParams, presetCharacters]);

  // Handle Dragging Actor via its bounding transformer box
  const handleActorMouseDown = (e) => {
    if (e.target.closest('.transformer-handle') || e.target.closest('.transformer-rotate') || e.target.closest('button')) return;
    e.stopPropagation();
    setIsDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialX: actorX,
      initialY: actorY
    };
  };

  // Handle Rotation Stem Dragging
  const handleRotateMouseDown = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsRotating(true);
    const box = e.currentTarget.closest('.transformer-box')?.getBoundingClientRect();
    const centerX = box ? box.left + box.width / 2 : e.clientX;
    const centerY = box ? box.top + box.height / 2 : e.clientY;
    rotateStartRef.current = {
      centerX,
      centerY,
      initialRotation: actorRotation
    };
  };

  // Handle Corner Resize Dragging with accurate corner polarity
  const handleResizeMouseDown = (handleType) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    resizeHandleTypeRef.current = handleType;
    resizeStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialScale: actorScale
    };
  };

  // Global mousemove / mouseup listeners for transformation
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging && stageContainerRef.current) {
        const rect = stageContainerRef.current.getBoundingClientRect();
        const dxPercent = ((e.clientX - dragStartRef.current.mouseX) / rect.width) * 100;
        const dyPercent = ((dragStartRef.current.mouseY - e.clientY) / rect.height) * 100;
        setActorX(Math.max(5, Math.min(95, Number((dragStartRef.current.initialX + dxPercent).toFixed(1)))));
        setActorY(Math.max(0, Math.min(85, Number((dragStartRef.current.initialY + dyPercent).toFixed(1)))));
      }

      if (isRotating) {
        const dx = e.clientX - rotateStartRef.current.centerX;
        const dy = e.clientY - rotateStartRef.current.centerY;
        const angleRad = Math.atan2(dy, dx);
        const angleDeg = Math.round((angleRad * (180 / Math.PI)) + 90);
        setActorRotation(angleDeg);
      }

      if (isResizing) {
        const handle = resizeHandleTypeRef.current || 'topRight';
        const isBottom = handle.startsWith('bottom');
        const dy = isBottom
          ? (e.clientY - resizeStartRef.current.mouseY)
          : (resizeStartRef.current.mouseY - e.clientY);
        const isLeft = handle.endsWith('Left');
        const rawDx = isLeft
          ? (resizeStartRef.current.mouseX - e.clientX)
          : (e.clientX - resizeStartRef.current.mouseX);
        const dx = isFlippedX ? -rawDx : rawDx;
        const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
        const newScale = Math.max(120, Math.min(580, resizeStartRef.current.initialScale + delta * 1.5));
        setActorScale(Math.round(newScale));
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsRotating(false);
      setIsResizing(false);
    };

    if (isDragging || isRotating || isResizing) {
      window.addEventListener('pointermove', handleMouseMove);
      window.addEventListener('pointerup', handleMouseUp);
      window.addEventListener('pointercancel', handleMouseUp);
    }

    return () => {
      window.removeEventListener('pointermove', handleMouseMove);
      window.removeEventListener('pointerup', handleMouseUp);
      window.removeEventListener('pointercancel', handleMouseUp);
    };
  }, [isDragging, isRotating, isResizing, isFlippedX]);

  // Toggle Slot visibility
  const toggleSlot = (slotId) => {
    setSlots(prev => prev.map(s => s.id === slotId ? { ...s, visible: !s.visible } : s));
  };

  // Attach Prop to Bone
  const handleAttachProp = (boneId, prop) => {
    setAttachedProps(prev => ({
      ...prev,
      [boneId]: prop
    }));
    setActiveBoneAttachModal(null);
    showToast(`Attached ${prop.name} to ${boneId}!`, 'success');
  };

  const handleDetachProp = (boneId) => {
    setAttachedProps(prev => {
      const copy = { ...prev };
      delete copy[boneId];
      return copy;
    });
    showToast(`Detached prop from ${boneId}`, 'info');
  };

  // Export Live 1080p PNG Snapshot from Stage (capturing live WebGL Spine frame + props + background)
  const handleExportSnapshot = async () => {
    showToast('Rendering HD PNG snapshot from Animation Canvas...', 'info');
    const outCanvas = document.createElement('canvas');
    outCanvas.width = 1920;
    outCanvas.height = 1080;
    const ctx = outCanvas.getContext('2d');

    if (canvasBg === 'black') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    } else if (canvasBg === 'chroma-green') {
      ctx.fillStyle = '#00b140';
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    } else if (canvasBg === 'chroma-blue') {
      ctx.fillStyle = '#0047bb';
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    } else if (canvasBg === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    } else {
      ctx.fillStyle = '#0b0c0e';
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let gx = 20; gx < outCanvas.width; gx += 36) {
        for (let gy = 20; gy < outCanvas.height; gy += 36) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const stageRect = stageContainerRef.current?.getBoundingClientRect();
    const scaleRatio = stageRect?.height ? outCanvas.height / stageRect.height : 1.5;
    const spineCanvas = stageContainerRef.current?.querySelector('canvas[data-spine-actor="true"]');

    if (spineCanvas && spineCanvas.width > 0 && spineCanvas.height > 0) {
      const boxRect = spineCanvas.getBoundingClientRect();
      const targetH = (boxRect.height || actorScale) * scaleRatio;
      const aspect = spineCanvas.width / spineCanvas.height;
      const targetW = targetH * aspect;
      const anchorX = (actorX / 100) * outCanvas.width;
      const anchorY = outCanvas.height - (actorY / 100) * outCanvas.height;

      ctx.save();
      ctx.translate(anchorX, anchorY);
      ctx.rotate((actorRotation * Math.PI) / 180);
      if (isFlippedX) ctx.scale(-1, 1);
      ctx.drawImage(spineCanvas, -targetW / 2, -targetH, targetW, targetH);

      // Composite any bone-attached props accurately onto the exported frame
      const propEntries = Object.entries(attachedProps);
      for (const [boneId, prop] of propEntries) {
        if (!prop?.url) continue;
        try {
          const propImg = await new Promise((resolve, reject) => {
            const im = new Image();
            im.crossOrigin = 'anonymous';
            im.onload = () => resolve(im);
            im.onerror = reject;
            im.src = prop.url;
          });
          const liveMatch = findLiveBone(boneId);
          const fallbackPos = getBoneAttachmentPosition(boneId);
          const px = liveMatch ? ((liveMatch.xPct / 100) - 0.5) * targetW : fallbackPos.x * scaleRatio;
          const py = liveMatch ? -(liveMatch.yPct / 100) * targetH : -fallbackPos.y * scaleRatio;
          const rot = liveMatch ? liveMatch.rotation : fallbackPos.rotation;
          const propSize = Math.round(targetH * 0.36);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate((rot * Math.PI) / 180);
          ctx.drawImage(propImg, -propSize / 2, -propSize / 2, propSize, propSize);
          ctx.restore();
        } catch {
          // Skip unloadable prop image without blocking snapshot export
        }
      }
      ctx.restore();
    }

    outCanvas.toBlob((blob) => {
      if (!blob) {
        showToast('Could not encode PNG snapshot in browser', 'error');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `animdraft-${isCustomBundleReady ? 'custom' : activeCharacter.id}-${trackAnimations[0]?.name || 'pose'}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Exported ${activeCharacter.name} HD PNG snapshot!`, 'success');
    }, 'image/png');
  };

  // Export Spine Rig Definition JSON
  const handleExportJson = () => {
    const rigData = {
      character: isCustomBundleReady ? (customUpload.name || 'custom-rig') : activeCharacter.id,
      name: isCustomBundleReady ? (customUpload.name || 'Custom Spine Rig') : activeCharacter.name,
      engine: 'AnimDraft Spine2D v4.2',
      angle: resolvedActorAngle,
      bones,
      slots,
      attachedProps,
      tracks: trackAnimations,
      playbackSpeed,
      actorTransform: { actorX, actorY, actorScale, actorRotation, isFlippedX, actorAngle: resolvedActorAngle },
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(rigData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `animdraft-${isCustomBundleReady ? 'custom' : activeCharacter.id}-rig.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Saved ${activeCharacter.name} Spine Rig JSON!`, 'success');
  };

  // Resolve any bone ID directly from live Spine world coordinates with smart alias mapping
  const findLiveBone = (boneId) => {
    const aliasMap = {
      R_Palm: ['R_Palm', 'bone9', 'bone8'],
      L_Palm: ['L_Palm', 'bone13', 'bone7'],
      head: ['HEAD', 'head', 'Face', 'bone5', 'bone4'],
      hip: ['PELVIS', 'hip', 'Body', 'bone2'],
      torso: ['TORSO', 'TORSO2', 'Body', 'torso'],
      neck: ['NECK', 'neck'],
      root: ['root']
    };
    const candidates = [boneId, ...(aliasMap[boneId] || [])];
    for (const c of candidates) {
      const hit = liveBones[c] || liveBones[c.toLowerCase()] || liveBones[c.toUpperCase()];
      if (hit) return hit;
    }
    return null;
  };

  // Bone position offset fallback relative to actor
  const getBoneAttachmentPosition = (boneId) => {
    const scaleFactor = actorScale / 250;
    const b = (boneId || '').toLowerCase();
    if (b.includes('r_palm') || b.includes('arm_r') || b.includes('forearm_r')) {
      return isFlippedX ? { x: -45 * scaleFactor, y: 110 * scaleFactor, rotation: -20 } : { x: 45 * scaleFactor, y: 110 * scaleFactor, rotation: 20 };
    }
    if (b.includes('l_palm') || b.includes('arm_l') || b.includes('forearm_l')) {
      return isFlippedX ? { x: 35 * scaleFactor, y: 115 * scaleFactor, rotation: 15 } : { x: -35 * scaleFactor, y: 115 * scaleFactor, rotation: -15 };
    }
    if (b.includes('head') || b.includes('face') || b.includes('mouth') || b.includes('eyeball') || b.includes('eyebrow') || b.includes('nose')) {
      return { x: 0, y: 210 * scaleFactor, rotation: 0 };
    }
    if (b.includes('torso') || b.includes('pelvis') || b.includes('hip') || b.includes('body')) {
      return { x: 0, y: 120 * scaleFactor, rotation: 0 };
    }
    if (b.includes('shoe') || b.includes('leg') || b.includes('thigh') || b.includes('calf')) {
      return { x: 15 * scaleFactor, y: 24 * scaleFactor, rotation: 0 };
    }
    return { x: 0, y: 20 * scaleFactor, rotation: 0 };
  };

  // Background visual styling
  const getStageBackgroundStyle = () => {
    switch (canvasBg) {
      case 'grid':
        return {
          backgroundColor: '#0B0C0E',
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.16) 1.2px, transparent 1.2px)',
          backgroundSize: '20px 20px'
        };
      case 'black':
        return { backgroundColor: '#000' };
      case 'chroma-green':
        return { backgroundColor: '#00b140' };
      case 'chroma-blue':
        return { backgroundColor: '#0047bb' };
      case 'white':
        return { backgroundColor: '#ffffff' };
      default:
        return {
          backgroundImage: `url(${canvasBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        };
    }
  };

  return (
    <div style={{
      width: '100vw',
      height: '100dvh',
      display: 'flex',
      backgroundColor: '#0B0C0E',
      color: '#fff',
      overflow: 'hidden',
      fontFamily: "'Satoshi', Inter, -apple-system, sans-serif",
      position: 'relative'
    }}>
      {/* Dynamic Keyframes for Bone & Actor Procedural Movement */}
      <style>{`
        @keyframes spineBreatheLoop {
          0% { transform: translateY(0px) scale(1, 1); }
          50% { transform: translateY(-5px) scale(1.015, 1.02); }
          100% { transform: translateY(0px) scale(1, 1); }
        }
        @keyframes spineWalkLoop {
          0% { transform: translateY(0px) rotate(-2deg); }
          25% { transform: translateY(-10px) rotate(0deg); }
          50% { transform: translateY(0px) rotate(2deg); }
          75% { transform: translateY(-10px) rotate(0deg); }
          100% { transform: translateY(0px) rotate(-2deg); }
        }
        @keyframes spineRunLoop {
          0% { transform: translateY(4px) rotate(-4deg); }
          50% { transform: translateY(-16px) rotate(1deg); }
          100% { transform: translateY(4px) rotate(4deg); }
        }
        @keyframes spineTalkLoop {
          0% { transform: translateY(0px) scale(1, 1) rotate(0deg); }
          50% { transform: translateY(-4px) scale(1.02, 1.01) rotate(-1.5deg); }
          100% { transform: translateY(-2px) scale(1.01, 1.02) rotate(1.5deg); }
        }
        @keyframes spineDanceLoop {
          0% { transform: translateY(0px) rotate(-4deg) scale(1, 1); }
          50% { transform: translateY(-14px) rotate(0deg) scale(1.05, 0.96); }
          100% { transform: translateY(0px) rotate(4deg) scale(0.98, 1.04); }
        }
        @keyframes spineCombatLoop {
          0% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          30% { transform: translateY(-8px) translateX(-6px) rotate(-3deg); }
          70% { transform: translateY(2px) translateX(12px) rotate(3deg); }
          100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
        }
        @keyframes spineEmotionLoop {
          0% { transform: translateY(0px) scale(1, 1); }
          50% { transform: translateY(-6px) scale(1.03, 1.03) rotate(-1.5deg); }
          100% { transform: translateY(0px) scale(1, 1) rotate(1.5deg); }
        }
        @keyframes boneDebugPulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>

      {/* 1. LEFT SIDEBAR (WIDTH 260px) - AutoDraft Specification */}
      <div className={`atd-playground-backdrop ${mobileSidebarOpen ? 'open' : ''}`} onClick={() => setMobileSidebarOpen(false)} />
      <aside className={`atd-playground-aside ${mobileSidebarOpen ? 'open' : ''}`} style={{
        height: '100%',
        backgroundColor: '#111215',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '4px 0 24px rgba(0, 0, 0, 0.5)'
      }}>
        {/* Top Header & Breadcrumb */}
        <div style={{
          padding: '16px 18px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              backgroundColor: '#4285F4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(66, 133, 244, 0.4)'
            }}>
              <Sparkles size={16} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>
                AnimDraft AI
              </div>
              <div style={{ fontSize: '0.65rem', color: '#60a5fa', fontWeight: 600 }}>
                Animation Canvas
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link
              to="/studio?mode=timeline"
              title="Open in Timeline Studio"
              style={{
                padding: '5px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: '0.7rem',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>Studio</span>
              <ChevronRight size={12} />
            </Link>
            <button
              type="button"
              className="atd-playground-close-btn"
              onClick={() => setMobileSidebarOpen(false)}
              title="Close panel"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable Toolbox Content */}
        <div
          className="atd-playground-sections"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px'
          }}
        >

          {/* SECTION 1: ADD SPINE / SELECT CHARACTER */}
          <div style={{
            paddingBottom: '16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Add Spine Model
              </span>
              <span style={{ fontSize: '0.65rem', color: '#4ade80', fontWeight: 700, backgroundColor: 'rgba(74, 222, 128, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                Spine 2D
              </span>
            </div>

            {/* Character Preset Picker */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                Preset Character ({presetCharacters.length} Models)
              </label>
              <select
                value={activeCharacter.id}
                onChange={(e) => {
                  const found = presetCharacters.find(c => c.id === e.target.value);
                  if (found) {
                    setCustomUpload({ atlasText: null, jsonData: null, textureUrl: null, name: null, id: 0 });
                    setCustomAnimations([]);
                    setActiveCharacter(found);
                    showToast(`Loaded ${found.name} onto Canvas`, 'success');
                  }
                }}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {presetCharacters.map(c => (
                  <option key={c.id} value={c.id} style={{ backgroundColor: '#131516', color: '#fff' }}>
                    {c.name} ({c.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Spine File Upload Trigger (.atlas + .json + texture) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px' }}>
              <label style={{
                padding: '6px 6px',
                borderRadius: '6px',
                backgroundColor: customUpload.atlasText ? 'rgba(74, 222, 128, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                border: customUpload.atlasText ? '1px solid rgba(74, 222, 128, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.66rem',
                color: customUpload.atlasText ? '#4ade80' : 'rgba(255, 255, 255, 0.8)',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s'
              }}>
                <Upload size={11} style={{ display: 'inline', marginRight: '3px' }} />
                <span>.atlas</span>
                <input
                  type="file"
                  accept=".atlas,.txt"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        setCustomUpload(prev => ({ ...prev, atlasText: String(evt.target.result || ''), name: f.name.replace(/\.atlas$/i, ''), id: prev.id + 1 }));
                        showToast(`Loaded Spine atlas "${f.name}"`, 'success');
                      };
                      reader.readAsText(f);
                    }
                    e.target.value = '';
                  }}
                />
              </label>

              <label style={{
                padding: '6px 6px',
                borderRadius: '6px',
                backgroundColor: customUpload.jsonData ? 'rgba(74, 222, 128, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                border: customUpload.jsonData ? '1px solid rgba(74, 222, 128, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.66rem',
                color: customUpload.jsonData ? '#4ade80' : 'rgba(255, 255, 255, 0.8)',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s'
              }}>
                <Upload size={11} style={{ display: 'inline', marginRight: '3px' }} />
                <span>.json</span>
                <input
                  type="file"
                  accept=".json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        try {
                          const parsed = JSON.parse(evt.target.result);
                          if (!parsed || !parsed.skeleton || !Array.isArray(parsed.bones)) {
                            showToast(`"${f.name}" is missing Spine skeleton/bones metadata`, 'error');
                            return;
                          }
                          setCustomUpload(prev => ({
                            ...prev,
                            jsonData: parsed,
                            name: parsed.skeleton?.name || f.name.replace(/\.json$/i, ''),
                            id: prev.id + 1
                          }));
                          setBones(parsed.bones.map(b => ({ id: b.name || b.id, name: b.name || b.id, type: 'custom' })));
                          showToast(`Loaded Spine skeleton "${f.name}"!`, 'success');
                        } catch {
                          showToast(`Invalid JSON file "${f.name}"`, 'error');
                        }
                      };
                      reader.readAsText(f);
                    }
                    e.target.value = '';
                  }}
                />
              </label>

              <label style={{
                padding: '6px 6px',
                borderRadius: '6px',
                backgroundColor: customUpload.textureUrl ? 'rgba(74, 222, 128, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                border: customUpload.textureUrl ? '1px solid rgba(74, 222, 128, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.66rem',
                color: customUpload.textureUrl ? '#4ade80' : 'rgba(255, 255, 255, 0.8)',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s'
              }}>
                <ImageIcon size={11} style={{ display: 'inline', marginRight: '3px' }} />
                <span>.png</span>
                <input
                  type="file"
                  accept=".png,.webp,image/png,image/webp"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const texUrl = URL.createObjectURL(f);
                      setCustomUpload(prev => ({ ...prev, textureUrl: texUrl, id: prev.id + 1 }));
                      showToast(`Loaded texture "${f.name}"`, 'success');
                    }
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            {(customUpload.atlasText || customUpload.jsonData || customUpload.textureUrl) && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.64rem', color: isCustomBundleReady ? '#4ade80' : '#fbbf24' }}>
                <span>
                  {isCustomBundleReady
                    ? `Custom Rig Active: ${customUpload.name || 'Custom'}`
                    : 'Upload all 3 (.atlas + .json + .png/.webp) to render custom rig'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCustomUpload({ atlasText: null, jsonData: null, textureUrl: null, name: null, id: 0 });
                    setCustomAnimations([]);
                  }}
                  style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.64rem', fontWeight: 700, padding: 0 }}
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {/* SECTION 2: ANIMATIONS & MULTI-TRACK CONTROLS */}
          <div style={{
            paddingBottom: '16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Animations
              </span>
              <button
                type="button"
                onClick={() => {
                  const defaultNext = isCustomBundleReady && customAnimations.length > 0
                    ? customAnimations[0]
                    : (isAnimalActor ? (ANIMAL_ANIMATIONS[0]?.id || 'Idle') : 'Talk');
                  setTrackAnimations(prev => [...prev, { track: prev.length, name: defaultNext, loop: true }]);
                  showToast('Added animation overlay track', 'success');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#60a5fa',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                  fontSize: '0.7rem',
                  fontWeight: 700
                }}
              >
                <Plus size={12} />
                <span>Track</span>
              </button>
            </div>

            {/* Tracks List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {trackAnimations.map((track, idx) => (
                <div key={track.track} style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  backgroundColor: activeTrackIndex === idx ? 'rgba(66, 133, 244, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                  border: activeTrackIndex === idx ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.68rem', fontWeight: 700, color: activeTrackIndex === idx ? '#60a5fa' : 'rgba(255,255,255,0.6)' }}>
                      Track {track.track}: {getTrackLabel(track.track)}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => setActiveTrackIndex(idx)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: activeTrackIndex === idx ? '#60a5fa' : 'rgba(255,255,255,0.4)',
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {activeTrackIndex === idx ? 'ACTIVE' : 'SELECT'}
                      </button>
                      {idx >= 3 && (
                        <button
                          type="button"
                          onClick={() => {
                            setTrackAnimations(prev => prev
                              .filter((_, tIdx) => tIdx !== idx)
                              .map((item, newIdx) => ({ ...item, track: newIdx })));
                            setActiveTrackIndex(prevIdx => (prevIdx >= idx ? Math.max(0, prevIdx - 1) : prevIdx));
                          }}
                          title="Remove Track"
                          style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: 0, display: 'flex' }}
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  </div>

                  <select
                    value={track.name}
                    onChange={(e) => {
                      const newName = e.target.value;
                      setTrackAnimations(prev => prev.map((t, i) => i === idx ? { ...t, name: newName } : t));
                      if (newName !== 'None') setIsPlaying(true);
                    }}
                    style={{
                      width: '100%',
                      padding: '6px 8px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      outline: 'none'
                    }}
                  >
                    {track.track > 0 && (
                      <option value="None" style={{ backgroundColor: '#131516', color: '#9ca3af' }}>
                        None (Disabled)
                      </option>
                    )}
                    {isCustomBundleReady && customAnimations.length > 0 ? (
                      <optgroup label={`Custom Rig Animations (${customAnimations.length})`}>
                        {customAnimations.map(animName => (
                          <option key={animName} value={animName} style={{ backgroundColor: '#131516', color: '#fff' }}>
                            {animName.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </optgroup>
                    ) : isAnimalActor ? (
                      <optgroup label={`Animal Spine Animations (${ANIMAL_ANIMATIONS.length})`}>
                        {ANIMAL_ANIMATIONS.map(anim => (
                          <option key={anim.id} value={anim.id} style={{ backgroundColor: '#131516', color: '#fff' }}>
                            {anim.name}
                          </option>
                        ))}
                      </optgroup>
                    ) : (
                      <optgroup label={`Official AnimDraft Animations (${AUTODRAFT_ANIMATIONS.length})`}>
                        {AUTODRAFT_ANIMATIONS.map(anim => {
                          const raw = typeof anim === 'string' ? anim : (anim.id || anim.name);
                          return (
                            <option key={raw} value={raw} style={{ backgroundColor: '#131516', color: '#fff' }}>
                              {raw.replace(/_/g, ' ')}
                            </option>
                          );
                        })}
                      </optgroup>
                    )}
                  </select>
                </div>
              ))}
            </div>

            {/* Playback Speed scale selector */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
              <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                Playback Rate
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[0.5, 1.0, 2.0, 4.0].map(speed => (
                  <button
                    key={speed}
                    type="button"
                    onClick={() => setPlaybackSpeed(speed)}
                    style={{
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: playbackSpeed === speed ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                      backgroundColor: playbackSpeed === speed ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                      color: '#fff',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 3: BONES & PROP ATTACHMENTS (AutoDraft Spec) */}
          <div style={{
            paddingBottom: '16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Bones &amp; Rigging
              </span>
              <button
                type="button"
                onClick={() => setDrawBones(!drawBones)}
                title="Toggle Bone Wireframes"
                style={{
                  background: 'none',
                  border: 'none',
                  color: drawBones ? '#60a5fa' : 'rgba(255,255,255,0.4)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.68rem',
                  fontWeight: 700
                }}
              >
                {drawBones ? <Eye size={13} /> : <EyeOff size={13} />}
                <span>{drawBones ? 'Wireframe ON' : 'Wireframe OFF'}</span>
              </button>
            </div>

            {/* Bones List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '180px', overflowY: 'auto' }}>
              {bones.map((b) => {
                const attached = attachedProps[b.id];
                return (
                  <div
                    key={b.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '5px 8px',
                      borderRadius: '6px',
                      backgroundColor: attached ? 'rgba(66, 133, 244, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                      fontSize: '0.72rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: attached ? '#4ade80' : '#4285F4'
                      }} />
                      <span style={{ color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {b.name}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {attached ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ fontSize: '0.62rem', color: '#60a5fa', fontWeight: 700 }}>
                            {attached.name.split(' ')[0]}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDetachProp(b.id)}
                            title="Detach Prop"
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveBoneAttachModal(b.id)}
                          style={{
                            padding: '2px 6px',
                            borderRadius: '4px',
                            backgroundColor: 'rgba(66, 133, 244, 0.15)',
                            border: '1px solid rgba(66, 133, 244, 0.3)',
                            color: '#60a5fa',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          attach
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 4: SLOTS VISIBILITY (AutoDraft Spec) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Slots &amp; Anatomy
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {hiddenSlotSet.size > 0 && (
                  <button
                    type="button"
                    onClick={() => setSlots(prev => prev.map(s => ({ ...s, visible: true })))}
                    style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', fontSize: '0.62rem', fontWeight: 700, padding: 0 }}
                  >
                    Show All
                  </button>
                )}
                <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                  {slots.filter(s => s.visible).length}/{slots.length}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '200px', overflowY: 'auto' }}>
              {slots.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '5px 8px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    fontSize: '0.72rem'
                  }}
                >
                  <span style={{ color: s.visible ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.3)' }}>
                    {s.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleSlot(s.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: s.visible ? '#60a5fa' : 'rgba(255,255,255,0.25)',
                      cursor: 'pointer',
                      padding: 0
                    }}
                  >
                    {s.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Stage Switcher (Backdrops) */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
            Canvas Background
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setCanvasBg('grid')}
              title="Dot Grid"
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '4px',
                backgroundColor: '#111215',
                border: canvasBg === 'grid' ? '2px solid #4285F4' : '1px solid rgba(255,255,255,0.2)',
                cursor: 'pointer'
              }}
            />
            <button
              type="button"
              onClick={() => setCanvasBg('chroma-green')}
              title="Chroma Green"
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '4px',
                backgroundColor: '#00b140',
                border: canvasBg === 'chroma-green' ? '2px solid #4285F4' : '1px solid transparent',
                cursor: 'pointer'
              }}
            />
            <button
              type="button"
              onClick={() => setCanvasBg('chroma-blue')}
              title="Chroma Blue"
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '4px',
                backgroundColor: '#0047bb',
                border: canvasBg === 'chroma-blue' ? '2px solid #4285F4' : '1px solid transparent',
                cursor: 'pointer'
              }}
            />
            <button
              type="button"
              onClick={() => setCanvasBg('black')}
              title="Studio Black"
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '4px',
                backgroundColor: '#000000',
                border: canvasBg === 'black' ? '2px solid #4285F4' : '1px solid rgba(255,255,255,0.2)',
                cursor: 'pointer'
              }}
            />
          </div>
        </div>

      </aside>

      {/* 2. MAIN ANIMATION CANVAS & STAGE */}
      <main
        ref={stageContainerRef}
        style={{
          flex: 1,
          height: '100%',
          position: 'relative',
          ...getStageBackgroundStyle(),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          cursor: isDragging ? 'grabbing' : 'default',
          userSelect: 'none'
        }}
      >
        {/* Top Responsive Stage Toolbar Bar (wraps cleanly without overlap on Mobile/Tablet/PC) */}
        <div
          className="atd-playground-topbar"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            pointerEvents: 'none'
          }}
        >
          <div className="atd-playground-top-left" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            pointerEvents: 'auto'
          }}>
            <button
              type="button"
              className="atd-playground-toggle-btn"
              onClick={() => setMobileSidebarOpen(true)}
              title="Open Rigging & Spine Panel"
            >
              <Menu size={18} />
            </button>
            <div style={{
              padding: '6px 12px',
              borderRadius: '10px',
              backgroundColor: 'rgba(17, 18, 21, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(8px)',
              fontSize: '0.75rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              maxWidth: 'calc(100vw - 84px)',
              overflow: 'hidden'
            }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: isPlaying ? '#4ade80' : '#fbbf24',
                boxShadow: isPlaying ? '0 0 8px #4ade80' : 'none',
                flexShrink: 0
              }} />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {isCustomBundleReady ? (customUpload.name || 'Custom Rig') : activeCharacter.name}
              </span>
              <span style={{ color: '#60a5fa', whiteSpace: 'nowrap', flexShrink: 0 }}>({trackAnimations[0]?.name || 'Idle'})</span>
            </div>

            <div className="atd-playground-fps-badge" style={{
              padding: '6px 12px',
              borderRadius: '10px',
              backgroundColor: 'rgba(17, 18, 21, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(8px)',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: 'rgba(255, 255, 255, 0.7)'
            }}>
              100 FPS Canvas Engine
            </div>
          </div>

          <div className="atd-playground-top-controls" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'wrap',
            pointerEvents: 'auto'
          }}>
            {!isCustomBundleReady && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '2px',
                backgroundColor: 'rgba(17, 18, 21, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '8px',
                padding: '2px',
                backdropFilter: 'blur(8px)'
              }}>
                {sixViews.filter(v => v.pose === 'front-side' || v.pose === 'front' || v.available).map(v => {
                  const isActive = resolvedActorAngle === v.pose;
                  return (
                    <button
                      key={v.pose}
                      type="button"
                      disabled={!v.available}
                      onClick={() => v.available && setActorAngle(v.pose)}
                      title={v.available
                        ? `Switch to genuine ${v.shortLabel} Spine rig`
                        : `${activeCharacter.name} does not have a dedicated ${v.shortLabel} rig`}
                      style={{
                        padding: '4px 9px',
                        borderRadius: '6px',
                        border: 'none',
                        backgroundColor: isActive ? '#4285F4' : 'transparent',
                        color: isActive ? '#fff' : (v.available ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.28)'),
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        cursor: v.available ? 'pointer' : 'not-allowed',
                        opacity: v.available ? 1 : 0.6
                      }}
                    >
                      {v.shortLabel}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setActorX(50);
                setActorY(14);
                setActorScale(typeof window !== 'undefined' && window.innerWidth <= 640 ? 240 : 340);
                setActorRotation(0);
                setIsFlippedX(false);
                showToast('Reset stage position & rotation', 'info');
              }}
              title="Reset Transform"
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                backgroundColor: 'rgba(17, 18, 21, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#fff',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backdropFilter: 'blur(8px)'
              }}
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleExportSnapshot}
              title="Export PNG snapshot of canvas"
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: '#4285F4',
                border: 'none',
                color: '#fff',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 10px rgba(66, 133, 244, 0.4)'
              }}
            >
              <Download size={13} />
              <span>Export PNG</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              title="Export full Spine2D Rig Definition JSON"
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                backgroundColor: 'rgba(17, 18, 21, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#60a5fa',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backdropFilter: 'blur(8px)'
              }}
            >
              <FileCode size={12} />
              <span>Rig JSON</span>
            </button>

            <Link
              to={`/studio?mode=timeline&character=${activeCharacter.id}`}
              title="Open character with current animation in Studio"
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#fff',
                fontSize: '0.72rem',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Film size={12} />
              <span>Studio</span>
            </Link>
          </div>
        </div>

        {/* 3. ACTIVE TRANSFORMER BOX & CHARACTER STAGE */}
        <div
          className="transformer-box"
          onPointerDown={handleActorMouseDown}
          style={{
            position: 'absolute',
            left: `${actorX}%`,
            bottom: `${actorY}%`,
            transform: `translateX(-50%) rotate(${actorRotation}deg) ${isFlippedX ? 'scaleX(-1)' : 'scaleX(1)'}`,
            transformOrigin: 'bottom center',
            zIndex: 15,
            cursor: isDragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            transition: isDragging || isRotating || isResizing ? 'none' : 'bottom 0.1s ease, left 0.1s ease, transform 0.1s ease'
          }}
        >
          {/* AutoDraft Transformer Selection Box */}
          <div style={{
            position: 'relative',
            border: isPlaying ? 'none' : '2px solid #38bdf8',
            borderRadius: '4px',
            padding: '4px',
            backgroundColor: isPlaying ? 'transparent' : 'rgba(56, 189, 248, 0.03)'
          }}>

            {/* Transform Handles (Visible when NOT playing) */}
            {!isPlaying && (
              <>
                {/* 4 Corner Scale Handles */}
                <div
                  className="transformer-handle"
                  onPointerDown={handleResizeMouseDown('topLeft')}
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    left: '-6px',
                    width: '12px',
                    height: '12px',
                    backgroundColor: '#fff',
                    border: '1.5px solid #0284c7',
                    borderRadius: '3px',
                    cursor: 'nwse-resize',
                    touchAction: 'none',
                    zIndex: 30
                  }}
                />
                <div
                  className="transformer-handle"
                  onPointerDown={handleResizeMouseDown('topRight')}
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-6px',
                    width: '12px',
                    height: '12px',
                    backgroundColor: '#fff',
                    border: '1.5px solid #0284c7',
                    borderRadius: '3px',
                    cursor: 'nesw-resize',
                    touchAction: 'none',
                    zIndex: 30
                  }}
                />
                <div
                  className="transformer-handle"
                  onPointerDown={handleResizeMouseDown('bottomLeft')}
                  style={{
                    position: 'absolute',
                    bottom: '-6px',
                    left: '-6px',
                    width: '12px',
                    height: '12px',
                    backgroundColor: '#fff',
                    border: '1.5px solid #0284c7',
                    borderRadius: '3px',
                    cursor: 'nesw-resize',
                    touchAction: 'none',
                    zIndex: 30
                  }}
                />
                <div
                  className="transformer-handle"
                  onPointerDown={handleResizeMouseDown('bottomRight')}
                  style={{
                    position: 'absolute',
                    bottom: '-6px',
                    right: '-6px',
                    width: '12px',
                    height: '12px',
                    backgroundColor: '#fff',
                    border: '1.5px solid #0284c7',
                    borderRadius: '3px',
                    cursor: 'nwse-resize',
                    touchAction: 'none',
                    zIndex: 30
                  }}
                />

                {/* Top Rotation Lollipop Stem & Handle (AutoDraft Spec) */}
                <div
                  className="transformer-rotate"
                  onPointerDown={handleRotateMouseDown}
                  title="Drag to rotate character"
                  style={{
                    position: 'absolute',
                    top: '-24px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '2px',
                    height: '24px',
                    backgroundColor: '#38bdf8',
                    cursor: 'grab',
                    touchAction: 'none',
                    zIndex: 30
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: '-6px',
                    left: '-4px',
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#38bdf8',
                    border: '1.5px solid #fff',
                    boxShadow: '0 0 6px #38bdf8',
                    pointerEvents: 'none',
                    touchAction: 'none'
                  }} />
                </div>

                {/* Floating Selection Badge above Actor */}
                <div style={{
                  position: 'absolute',
                  top: '-46px',
                  left: '50%',
                  transform: `translateX(-50%) ${isFlippedX ? 'scaleX(-1)' : 'scaleX(1)'}`,
                  backgroundColor: 'rgba(15, 23, 42, 0.95)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  padding: '3px 10px',
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.6)',
                  whiteSpace: 'nowrap',
                  zIndex: 35
                }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#38bdf8' }}>
                    {isCustomBundleReady ? (customUpload.name || 'Custom Rig') : activeCharacter.name}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setIsFlippedX(!isFlippedX); }}
                    title="Flip Horizontal (Flip X)"
                    style={{ background: 'none', border: 'none', color: isFlippedX ? '#38bdf8' : 'rgba(255,255,255,0.7)', cursor: 'pointer', padding: 0 }}
                  >
                    <FlipHorizontal size={12} />
                  </button>
                  <span style={{ fontSize: '0.65rem', color: '#4ade80', fontWeight: 700, borderLeft: '1px solid rgba(255,255,255,0.15)', paddingLeft: '6px' }}>
                    {trackAnimations[0]?.name || 'Idle'}
                  </span>
                </div>
              </>
            )}

            {/* Live Real-Time Spine 2D Skeletal Mesh / Multi-layer Animation */}
            <div style={{
              height: `${actorScale}px`,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              position: 'relative',
              filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.6))'
            }}>
              <SpineCanvasActor
                character={activeCharacter}
                customBundle={isCustomBundleReady ? customUpload : null}
                tracks={trackAnimations}
                angle={resolvedActorAngle}
                isPlaying={isPlaying}
                playbackSpeed={playbackSpeed}
                height={actorScale}
                drawBones={drawBones}
                hiddenSlots={hiddenSlotSet}
                onBonePositions={setLiveBones}
                onSkeletonReady={handleSkeletonReady}
              />

              {/* Attached Props Rendered Directly on Live Tracked Spine Bones */}
              {Object.entries(attachedProps).map(([boneId, prop]) => {
                const liveMatch = findLiveBone(boneId);
                const fallbackPos = getBoneAttachmentPosition(boneId);
                return (
                  <div
                    key={boneId}
                    style={{
                      position: 'absolute',
                      left: liveMatch ? `${liveMatch.xPct}%` : `calc(50% + ${fallbackPos.x}px)`,
                      bottom: liveMatch ? `${liveMatch.yPct}%` : `${fallbackPos.y}px`,
                      transform: `translate(-50%, 50%) rotate(${liveMatch ? liveMatch.rotation : fallbackPos.rotation}deg)`,
                      transformOrigin: 'center center',
                      zIndex: 25,
                      pointerEvents: 'none'
                    }}
                  >
                    <img
                      src={prop.url}
                      alt={prop.name}
                      style={{
                        height: `${Math.round(actorScale * 0.36)}px`,
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.5))'
                      }}
                    />
                  </div>
                );
              })}

            </div>

          </div>
        </div>

        {/* 4. AUTO DRAFT FLOATING CENTER-BOTTOM PLAY / PAUSE BUTTON (de spec) */}
        <div style={{
          position: 'absolute',
          bottom: '2rem',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 30,
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(!isPlaying);
              showToast(isPlaying ? 'Paused Animation' : 'Playing Animation (100 FPS)', 'info');
            }}
            title={isPlaying ? 'Pause (Space)' : 'Play Animation'}
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '0.5rem',
              backgroundColor: isPlaying ? '#4285F4' : '#131516',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7)',
              transition: 'all 0.15s ease'
            }}
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} style={{ marginLeft: '2px' }} />}
          </button>
        </div>

      </main>

      {/* 5. ATTACH PROP MODAL POPOVER (AutoDraft spec) */}
      {activeBoneAttachModal && (
        <div
          onClick={() => setActiveBoneAttachModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '20px',
              maxWidth: '560px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: '#fff' }}>
                  Attach Prop to Bone: <span style={{ color: '#60a5fa' }}>{activeBoneAttachModal}</span>
                </h3>
                <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)' }}>
                  Select an official weapon, accessory, or tool to follow this bone's motion
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveBoneAttachModal(null)}
                style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{
              padding: '16px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
              gap: '10px',
              maxHeight: '380px',
              overflowY: 'auto'
            }}>
              {ALL_PROPS.slice(0, 48).map(prop => (
                <div
                  key={prop.id}
                  onClick={() => handleAttachProp(activeBoneAttachModal, prop)}
                  style={{
                    padding: '8px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'border-color 0.15s, transform 0.15s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#4285F4';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <img src={prop.url} alt={prop.name} style={{ width: '42px', height: '42px', objectFit: 'contain' }} />
                  <span style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.8)', textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
                    {prop.name.replace(/ #\d+/, '')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

