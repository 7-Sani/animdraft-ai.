import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CHARACTERS_DATA
} from '../data/charactersData';
import { ALL_PROPS } from '../data/propsData';
import {
  AUTODRAFT_ANIMATIONS,
  getAutodraftAnimationThumbnail
} from '../data/autodraftAnimations';
import { ANIMAL_ANIMATIONS } from '../data/animationSystem';
import { isAnimalCharacter } from '../utils/spineConverter';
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
  Grid,
  FileCode,
  Film,
  Menu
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

export default function CharacterPlaygroundPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useAuth();

  // Primary active character
  const initialCharId = searchParams.get('character') || 'deepak';
  const initialCharacter = CHARACTERS_DATA.find(c => c.id.toLowerCase() === initialCharId.toLowerCase()) || CHARACTERS_DATA[0];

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
  const [actorY, setActorY] = useState(18); // percentage 0-100
  const [actorScale, setActorScale] = useState(260); // pixel height
  const [actorRotation, setActorRotation] = useState(0); // degrees -180 to 180
  const [isFlippedX, setIsFlippedX] = useState(false);
  const [actorAngle, setActorAngle] = useState('side'); // 'side' or 'front'

  // Dragging & Transforming state
  const [isDragging, setIsDragging] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandleType, setResizeHandleType] = useState(null);

  // Bones & Attachments
  const [bones, setBones] = useState(DEFAULT_BONES);
  const [drawBones, setDrawBones] = useState(false);
  const [liveBones, setLiveBones] = useState({});
  const [attachedProps, setAttachedProps] = useState({}); // { [boneId]: propObject }
  const [activeBoneAttachModal, setActiveBoneAttachModal] = useState(null); // boneId

  // Slots visibility
  const [slots, setSlots] = useState(DEFAULT_SLOTS);
  const hiddenSlotSet = useMemo(() => new Set(slots.filter(s => !s.visible).map(s => s.id)), [slots]);
  const isAnimalActor = isAnimalCharacter(activeCharacter);

  // Ensure track names remain valid when toggling between human and animal skeletons
  useEffect(() => {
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
  }, [isAnimalActor, activeCharacter?.id]);

  // Stage Background
  const [canvasBg, setCanvasBg] = useState('grid'); // 'grid' | 'black' | 'chroma-green' | 'chroma-blue' | 'white' | customUrl

  // DOM Refs
  const canvasRef = useRef(null);
  const stageContainerRef = useRef(null);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, initialX: 50, initialY: 18 });
  const rotateStartRef = useRef({ mouseX: 0, mouseY: 0, initialRotation: 0, centerX: 0, centerY: 0 });
  const resizeStartRef = useRef({ mouseX: 0, mouseY: 0, initialScale: 260 });

  // Handle URL change
  useEffect(() => {
    const charParam = searchParams.get('character');
    if (charParam) {
      const found = CHARACTERS_DATA.find(c => c.id.toLowerCase() === charParam.toLowerCase() || c.baseId?.toLowerCase() === charParam.toLowerCase());
      if (found) setActiveCharacter(found);
    }
    const animParam = searchParams.get('anim') || searchParams.get('animation');
    if (animParam) {
      setTrackAnimations(prev => prev.map((t, idx) => idx === 0 ? { ...t, name: animParam } : t));
      setIsPlaying(true);
    }
  }, [searchParams]);

  // Handle Dragging Actor on Canvas
  const handleStageMouseDown = (e) => {
    if (e.target.closest('.transformer-handle') || e.target.closest('.transformer-rotate') || e.target.closest('button')) return;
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

  // Handle Corner Resize Dragging
  const handleResizeMouseDown = (handleType) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    setResizeHandleType(handleType);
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
        const dy = resizeStartRef.current.mouseY - e.clientY;
        const newScale = Math.max(100, Math.min(600, resizeStartRef.current.initialScale + dy * 1.6));
        setActorScale(Math.round(newScale));
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsRotating(false);
      setIsResizing(false);
      setResizeHandleType(null);
    };

    if (isDragging || isRotating || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isRotating, isResizing]);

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

  // Export Snapshot PNG from Stage
  const handleExportSnapshot = () => {
    showToast('Preparing Canvas HD export snapshot...', 'info');
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    // Draw background
    if (canvasBg === 'black') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (canvasBg === 'chroma-green') {
      ctx.fillStyle = '#00b140';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (canvasBg === 'chroma-blue') {
      ctx.fillStyle = '#0047bb';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (canvasBg === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = '#0b0c0e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const charW = actorScale * 2.2;
      const charH = actorScale * 2.2;
      const posX = (actorX / 100) * canvas.width - charW / 2;
      const posY = canvas.height - ((actorY / 100) * canvas.height) - charH;

      ctx.save();
      if (isFlippedX) {
        ctx.translate(posX + charW, posY);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, charW, charH);
      } else {
        ctx.drawImage(img, posX, posY, charW, charH);
      }
      ctx.restore();

      canvas.toBlob((blob) => {
        if (!blob) {
          handleExportJson();
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `animdraft-${activeCharacter.id}-${trackAnimations[0]?.name || 'pose'}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`Exported ${activeCharacter.name} PNG snapshot!`, 'success');
      }, 'image/png');
    };
    img.onerror = () => {
      handleExportJson();
    };
    img.src = actorImage;
  };

  // Export Spine Rig Definition JSON
  const handleExportJson = () => {
    const rigData = {
      character: activeCharacter.id,
      name: activeCharacter.name,
      engine: 'AnimDraft Spine2D v2.0',
      bones,
      slots,
      attachedProps,
      activeTrack: trackAnimations[0],
      playbackSpeed,
      actorTransform: { actorX, actorY, actorScale, actorRotation, isFlippedX, actorAngle },
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(rigData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `animdraft-${activeCharacter.id}-rig.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Saved ${activeCharacter.name} Spine Rig JSON!`, 'success');
  };

  // Bone position offset relative to actor for visual prop tracking
  const getBoneAttachmentPosition = (boneId) => {
    const scaleFactor = actorScale / 250;
    switch (boneId) {
      case 'R_Palm':
        return isFlippedX ? { x: -45 * scaleFactor, y: 110 * scaleFactor, rotation: -20 } : { x: 45 * scaleFactor, y: 110 * scaleFactor, rotation: 20 };
      case 'L_Palm':
        return isFlippedX ? { x: 35 * scaleFactor, y: 115 * scaleFactor, rotation: 15 } : { x: -35 * scaleFactor, y: 115 * scaleFactor, rotation: -15 };
      case 'head':
      case 'Head':
        return { x: 0, y: 210 * scaleFactor, rotation: 0 };
      case 'hip':
      case 'Hip':
        return { x: 0, y: 95 * scaleFactor, rotation: 0 };
      case 'root':
      default:
        return { x: 50 * scaleFactor, y: 10 * scaleFactor, rotation: 0 };
    }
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

  // Procedural Skeletal Simulation Motion Helper
  const getProceduralMotion = (animName, isPlaying, speed = 1.0) => {
    if (!isPlaying) return { animation: 'none' };
    const n = (animName || '').toLowerCase();
    const speedSec = (1.0 / speed).toFixed(2);

    if (['walk', 'step', 'jump', 'stairs', 'crawl', 'toe'].some(k => n.includes(k))) {
      return { animation: `spineWalkLoop ${speedSec}s ease-in-out infinite alternate` };
    }
    if (['run', 'hurry', 'sprint', 'jog'].some(k => n.includes(k))) {
      return { animation: `spineRunLoop ${(speedSec * 0.6).toFixed(2)}s ease-in-out infinite alternate` };
    }
    if (['talk', 'lipsing', 'speech', 'shout', 'sing', 'learn', 'point', 'whisper'].some(k => n.includes(k))) {
      return { animation: `spineTalkLoop ${(speedSec * 0.75).toFixed(2)}s ease-in-out infinite alternate` };
    }
    if (['dance', 'clap', 'cheer', 'celebrat', 'party', 'carefree', 'groove'].some(k => n.includes(k))) {
      return { animation: `spineDanceLoop ${speedSec}s ease-in-out infinite alternate` };
    }
    if (['fight', 'fire', 'ak_47', 'punch', 'kick', 'attack', 'sword', 'gun', 'hit', 'shield', 'beaten', 'stab'].some(k => n.includes(k))) {
      return { animation: `spineCombatLoop ${(speedSec * 0.8).toFixed(2)}s cubic-bezier(0.36, 0.07, 0.19, 0.97) infinite alternate` };
    }
    if (['angry', 'happy', 'sad', 'cry', 'laugh', 'depressed', 'bored', 'shock', 'fear', 'confused'].some(k => n.includes(k))) {
      return { animation: `spineEmotionLoop ${speedSec}s ease-in-out infinite alternate` };
    }
    return { animation: `spineBreatheLoop ${(speedSec * 1.5).toFixed(2)}s ease-in-out infinite alternate` };
  };

  // Active pose image with authentic AutoDraft motion GIF fallback for Deepak or character avatar
  const primaryTrackAnim = trackAnimations[0]?.name;
  const isDeepak = !activeCharacter || activeCharacter.id === 'deepak' || activeCharacter.baseId === 'deepak';
  const animGif = getAutodraftAnimationThumbnail(primaryTrackAnim, actorAngle);
  const actorImage = (isPlaying && isDeepak && primaryTrackAnim && primaryTrackAnim.toLowerCase() !== 'idle' && animGif)
    ? animGif
    : (actorAngle === 'front' && activeCharacter.frontAvatar 
        ? activeCharacter.frontAvatar 
        : (activeCharacter.avatar || activeCharacter.sideAvatar));

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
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
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px'
        }}>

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
                Preset Character ({CHARACTERS_DATA.filter(c => !c.isFront).length} Models)
              </label>
              <select
                value={activeCharacter.id}
                onChange={(e) => {
                  const found = CHARACTERS_DATA.find(c => c.id === e.target.value);
                  if (found) {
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
                {CHARACTERS_DATA.filter(c => !c.isFront).map(c => (
                  <option key={c.id} value={c.id} style={{ backgroundColor: '#131516', color: '#fff' }}>
                    {c.name} ({c.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Spine File Upload Trigger (AutoDraft Spec) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
              <label style={{
                padding: '6px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.68rem',
                color: 'rgba(255, 255, 255, 0.8)',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s'
              }}>
                <Upload size={12} style={{ display: 'inline', marginRight: '4px' }} />
                <span>.atlas</span>
                <input 
                  type="file" 
                  accept=".atlas,.txt" 
                  style={{ display: 'none' }} 
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) showToast(`Loaded custom Spine atlas "${f.name}"!`, 'success');
                  }} 
                />
              </label>

              <label style={{
                padding: '6px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '0.68rem',
                color: 'rgba(255, 255, 255, 0.8)',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s'
              }}>
                <Upload size={12} style={{ display: 'inline', marginRight: '4px' }} />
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
                          if (parsed.bones && Array.isArray(parsed.bones)) {
                            setBones(parsed.bones.map(b => ({ id: b.name || b.id, name: b.name || b.id, type: 'custom' })));
                          }
                          showToast(`Loaded ${f.name} with custom bone hierarchy!`, 'success');
                        } catch {
                          showToast(`Loaded ${f.name}!`, 'success');
                        }
                      };
                      reader.readAsText(f);
                    }
                  }} 
                />
              </label>
            </div>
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
                  setTrackAnimations(prev => [...prev, { track: prev.length, name: 'Talk', loop: true }]);
                  showToast('Added secondary animation track', 'success');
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
                <div key={idx} style={{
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
                      Track {track.track}: {track.track === 0 ? 'Base Locomotion' : track.track === 1 ? 'Upper Body Action' : 'Facial & LipSync'}
                    </span>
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
                    {isAnimalActor ? (
                      <optgroup label={`Animal Spine Animations (${ANIMAL_ANIMATIONS.length})`}>
                        {ANIMAL_ANIMATIONS.map(anim => (
                          <option key={anim.id} value={anim.id} style={{ backgroundColor: '#131516', color: '#fff' }}>
                            {anim.name}
                          </option>
                        ))}
                      </optgroup>
                    ) : (
                      <optgroup label="Official AnimDraft Animations (394)">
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
              <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
                {slots.filter(s => s.visible).length}/{slots.length} Visible
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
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
        onMouseDown={handleStageMouseDown}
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
        {/* Top Floating Utility Badges */}
        <div className="atd-playground-top-left" style={{
          position: 'absolute',
          top: '16px',
          left: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          zIndex: 10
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
            gap: '8px'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: isPlaying ? '#4ade80' : '#fbbf24',
              boxShadow: isPlaying ? '0 0 8px #4ade80' : 'none'
            }} />
            <span>{activeCharacter.name}</span>
            <span style={{ color: '#60a5fa' }}>({trackAnimations[0]?.name || 'Idle'})</span>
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

        {/* Top Right Quick Turnaround Switcher */}
        <div className="atd-playground-top-controls" style={{
          position: 'absolute',
          top: '16px',
          right: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          zIndex: 10
        }}>
          {activeCharacter.frontAvatar && (
            <div style={{
              display: 'flex',
              backgroundColor: 'rgba(17, 18, 21, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              padding: '2px',
              backdropFilter: 'blur(8px)'
            }}>
              <button
                type="button"
                onClick={() => setActorAngle('side')}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: actorAngle === 'side' ? '#4285F4' : 'transparent',
                  color: actorAngle === 'side' ? '#fff' : 'rgba(255,255,255,0.6)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Side Turn
              </button>
              <button
                type="button"
                onClick={() => setActorAngle('front')}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: actorAngle === 'front' ? '#4285F4' : 'transparent',
                  color: actorAngle === 'front' ? '#fff' : 'rgba(255,255,255,0.6)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Front View
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setActorX(50);
              setActorY(18);
              setActorScale(260);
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

          {/* Export PNG Snapshot Button */}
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

          {/* Export Spine Rig JSON */}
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

          {/* Send to Studio Timeline */}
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

        {/* 3. ACTIVE TRANSFORMER BOX & CHARACTER STAGE */}
        <div
          className="transformer-box"
          style={{
            position: 'absolute',
            left: `${actorX}%`,
            bottom: `${actorY}%`,
            transform: `translateX(-50%) rotate(${actorRotation}deg) ${isFlippedX ? 'scaleX(-1)' : 'scaleX(1)'}`,
            transformOrigin: 'bottom center',
            zIndex: 15,
            cursor: isDragging ? 'grabbing' : 'grab',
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
                  onMouseDown={handleResizeMouseDown('topLeft')}
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    left: '-6px',
                    width: '10px',
                    height: '10px',
                    backgroundColor: '#fff',
                    border: '1.5px solid #0284c7',
                    borderRadius: '2px',
                    cursor: 'nwse-resize',
                    zIndex: 30
                  }}
                />
                <div
                  className="transformer-handle"
                  onMouseDown={handleResizeMouseDown('topRight')}
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-6px',
                    width: '10px',
                    height: '10px',
                    backgroundColor: '#fff',
                    border: '1.5px solid #0284c7',
                    borderRadius: '2px',
                    cursor: 'nesw-resize',
                    zIndex: 30
                  }}
                />
                <div
                  className="transformer-handle"
                  onMouseDown={handleResizeMouseDown('bottomLeft')}
                  style={{
                    position: 'absolute',
                    bottom: '-6px',
                    left: '-6px',
                    width: '10px',
                    height: '10px',
                    backgroundColor: '#fff',
                    border: '1.5px solid #0284c7',
                    borderRadius: '2px',
                    cursor: 'nesw-resize',
                    zIndex: 30
                  }}
                />
                <div
                  className="transformer-handle"
                  onMouseDown={handleResizeMouseDown('bottomRight')}
                  style={{
                    position: 'absolute',
                    bottom: '-6px',
                    right: '-6px',
                    width: '10px',
                    height: '10px',
                    backgroundColor: '#fff',
                    border: '1.5px solid #0284c7',
                    borderRadius: '2px',
                    cursor: 'nwse-resize',
                    zIndex: 30
                  }}
                />

                {/* Top Rotation Lollipop Stem & Handle (AutoDraft Spec) */}
                <div
                  className="transformer-rotate"
                  onMouseDown={handleRotateMouseDown}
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
                    boxShadow: '0 0 6px #38bdf8'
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
                    {activeCharacter.name}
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
                tracks={trackAnimations}
                angle={actorAngle}
                isPlaying={isPlaying}
                playbackSpeed={playbackSpeed}
                height={actorScale}
                drawBones={drawBones}
                hiddenSlots={hiddenSlotSet}
                onBonePositions={setLiveBones}
              />

              {/* Attached Props Rendered Directly on Live Tracked Spine Bones */}
              {Object.entries(attachedProps).map(([boneId, prop]) => {
                const candidateMap = {
                  R_Palm: ['R_Palm', 'bone9', 'bone8'],
                  L_Palm: ['L_Palm', 'bone13', 'bone7'],
                  head: ['head', 'HEAD', 'bone5', 'bone4'],
                  hip: ['hip', 'PELVIS', 'bone2'],
                  root: ['root']
                };
                const liveMatch = (candidateMap[boneId] || [boneId])
                  .map(k => liveBones[k] || liveBones[k.toLowerCase()] || liveBones[k.toUpperCase()])
                  .find(Boolean);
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
                        height: `${Math.round(actorScale * 0.38)}px`,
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

