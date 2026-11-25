import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Film,
  Search,
  Move,
  Video,
  Eye
} from 'lucide-react';
import {
  CHARACTERS_DATA,
  BUILTIN_ANIMATIONS
} from '../data/charactersData';
import CharacterPanel from '../components/studio/CharacterPanel';
import AnimationLibrary from '../components/studio/AnimationLibrary';
import CharacterSelector from '../components/studio/CharacterSelector';
import CharacterPreview from '../components/studio/CharacterPreview';
import AnimationPlayer from '../components/studio/AnimationPlayer';
import StudioTimeline from '../components/studio/StudioTimeline';
import { getCharacterAnimations } from '../data/animationSystem';
import EditorHeader from '../components/editor/EditorHeader';
import EditorLeftDock from '../components/editor/EditorLeftDock';
import EditorDrawer from '../components/editor/EditorDrawer';
import EditorInspector from '../components/editor/EditorInspector';
import ExportModal from '../components/editor/ExportModal';
import CinemaStudio from '../components/cinema/CinemaStudio';

const defaultChar = CHARACTERS_DATA.find(c => c.id === 'deepak') || CHARACTERS_DATA[0];
const defaultAnim = BUILTIN_ANIMATIONS.find(a => a.id === 'Walking') || BUILTIN_ANIMATIONS[0];

import { BACKGROUND_PRESETS, ALL_BACKGROUNDS } from '../data/backgroundsData';
import { ALL_PROPS } from '../data/propsData';
import {
  DEFAULT_CAMERA_STATE,
  CAMERA_SHOT_PRESETS,
  CAMERA_ANGLE_PRESETS,
  createDefaultMotionPath,
  buildMotionPathPreset
} from '../utils/sceneAnimationMath';

// AutoDraft CinePrompt official 5-step pipeline
const CINEPROMPT_STEPS = ["Prompt", "Script", "Characters", "Storyboard", "Video"];

// AutoDraft resolution specifications
const RESOLUTION_OPTIONS = [
  { value: "480", label: "480p", lowCost: true, credits: 5 },
  { value: "720", label: "720p", lowCost: false, credits: 10 },
  { value: "1080", label: "1080p", lowCost: false, credits: 15 }
];

const INITIAL_STORYBOARD_CHAPTERS = [
  {
    id: "chap-1",
    title: "Chapter 1: The Discovery",
    scenes: [
      { 
        id: 1, 
        title: "Sequence 1", 
        duration: "5.0s", 
        shot: "Wide Shot", 
        angle: "Low Angle", 
        prompt: "Deepak approaches the ancient console as it begins to beep rhythmically with a golden glow along the river bank.", 
        dialogue: "Deepak: 'The river has been whispering this ancient frequency for centuries...'",
        img: "https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp",
        videoUrl: "https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp",
        mediaMode: "image", // 'image' or 'video'
        resolution: "480",
        videoStatus: "pending", // 'pending', 'generating', 'ready'
        inTimeline: false
      },
      { 
        id: 2, 
        title: "Sequence 2", 
        duration: "5.0s", 
        shot: "Close-up", 
        angle: "Eye Level", 
        prompt: "Close up of the terminal showing a pulsing harmonic waveform reflecting on the calm village stream.", 
        dialogue: "Voiceover: 'A mysterious harmonic pattern illuminated the sacred valley.'",
        img: "https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp",
        videoUrl: "https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp",
        mediaMode: "image",
        resolution: "480",
        videoStatus: "pending",
        inTimeline: false
      },
      { 
        id: 3, 
        title: "Sequence 3", 
        duration: "5.0s", 
        shot: "Extreme Wide", 
        angle: "High Angle", 
        prompt: "Warm sunlight washes over the village river as gentle mist rises above the hills.", 
        dialogue: "Deepak: 'I must follow where the current leads before sundown.'",
        img: "https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp",
        videoUrl: "https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp",
        mediaMode: "image",
        resolution: "720",
        videoStatus: "ready",
        inTimeline: false
      }
    ]
  },
  {
    id: "chap-2",
    title: "Chapter 2: The Journey",
    scenes: [
      { 
        id: 4, 
        title: "Sequence 4", 
        duration: "5.0s", 
        shot: "Medium Shot", 
        angle: "Over-the-shoulder", 
        prompt: "The young traveler straps on his satchel and gazes towards the winding sacred river.", 
        dialogue: "Deepak: 'Every stone in this path was laid by our ancestors.'",
        img: "https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp",
        videoUrl: "https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp",
        mediaMode: "image",
        resolution: "480",
        videoStatus: "pending",
        inTimeline: false
      },
      { 
        id: 5, 
        title: "Sequence 5", 
        duration: "5.0s", 
        shot: "Tracking Shot", 
        angle: "Dutch Angle", 
        prompt: "Golden birds take flight across the emerald valley as morning bells chime in the distance.", 
        dialogue: "Voiceover: 'Nature herself seemed to awaken to the forgotten melody.'",
        img: "https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp",
        videoUrl: "https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp",
        mediaMode: "image",
        resolution: "480",
        videoStatus: "pending",
        inTimeline: false
      },
      { 
        id: 6, 
        title: "Sequence 6", 
        duration: "5.0s", 
        shot: "Wide Shot", 
        angle: "Low Angle", 
        prompt: "A cozy thatched hut with woodsmoke gently rising into golden clouds at dusk.", 
        dialogue: "Elder Mohan: 'You carry the light that the village has awaited for thirty years.'",
        img: "https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp",
        videoUrl: "https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp",
        mediaMode: "image",
        resolution: "480",
        videoStatus: "pending",
        inTimeline: false
      }
    ]
  },
  {
    id: "chap-3",
    title: "Chapter 3: The Revelation",
    scenes: [
      { 
        id: 7, 
        title: "Sequence 7", 
        duration: "5.0s", 
        shot: "Close-up", 
        angle: "Eye Level", 
        prompt: "The mystical talisman unlocks, illuminating the village square with warm festive lanterns.", 
        dialogue: "Deepak: 'The beacon is restored!'",
        img: "https://assets.autodraft.in/custom-models/CM2000335/templates/7.webp",
        videoUrl: "https://assets.autodraft.in/custom-models/CM2000335/templates/7.webp",
        mediaMode: "image",
        resolution: "720",
        videoStatus: "ready",
        inTimeline: false
      },
      { 
        id: 8, 
        title: "Sequence 8", 
        duration: "5.0s", 
        shot: "Medium Shot", 
        angle: "Low Angle", 
        prompt: "Villagers gather around the ancient sacred banyan tree as celebratory tunes echo.", 
        dialogue: "Villagers: 'Hail the song of the river!'",
        img: "https://assets.autodraft.in/custom-models/CM2000335/templates/8.webp",
        videoUrl: "https://assets.autodraft.in/custom-models/CM2000335/templates/8.webp",
        mediaMode: "image",
        resolution: "480",
        videoStatus: "pending",
        inTimeline: false
      },
      { 
        id: 9, 
        title: "Sequence 9", 
        duration: "5.0s", 
        shot: "Crane Shot", 
        angle: "High Angle", 
        prompt: "Sunset fades into starlight over the tranquil Indian countryside.", 
        dialogue: "Voiceover: 'And so, the harmony of the river valley returned to peaceful eternity.'",
        img: "https://assets.autodraft.in/custom-models/CM2000335/templates/9.webp",
        videoUrl: "https://assets.autodraft.in/custom-models/CM2000335/templates/9.webp",
        mediaMode: "image",
        resolution: "1080",
        videoStatus: "ready",
        inTimeline: false
      }
    ]
  }
];

const STORY_CHARACTERS = [
  {
    id: "char-deepak",
    name: "Deepak",
    role: "Protagonist",
    desc: "A courageous young villager and traveler guided by ancient riverside traditions.",
    voice: "Rohan (Warm & Narrative)",
    consistency: 0.92,
    img: "https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp"
  },
  {
    id: "char-elara",
    name: "Elara",
    role: "Researcher",
    desc: "A clever scholar who deciphers the lost harmonic acoustic scripts of the valley.",
    voice: "Aditi (Expressive & Scholarly)",
    consistency: 0.88,
    img: "https://assets.autodraft.in/custom-models/CM2000348/templates/1.webp"
  },
  {
    id: "char-mohan",
    name: "Elder Mohan",
    role: "Sanctuary Guardian",
    desc: "The wise keeper of ancient folk songs and storyteller of the river's golden origin.",
    voice: "Kabir (Deep & Resonant)",
    consistency: 0.95,
    img: "https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp"
  }
];

const STAGGER_X_SLOTS = [50, 68, 32, 76, 24];
const PROP_STAGGER_X_SLOTS = [65, 35, 50, 75, 25];

function createStageActor(char, opts = {}) {
  return {
    uid: opts.uid || `actor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    character: char,
    animation: opts.animation || {
      id: 'Idle',
      name: 'Idle',
      category: 'Daily Life & Gestures',
      motionType: 'idle',
      durationSec: 2.5
    },
    angle: opts.angle || 'side',
    scale: opts.scale ?? 250,
    x: opts.x ?? 50,
    y: opts.y ?? 12,
    rotation: opts.rotation ?? 0,
    isFlippedX: opts.isFlippedX ?? false,
    opacity: opts.opacity ?? 100,
    playbackSpeed: opts.playbackSpeed ?? 1.0,
    isLooping: opts.isLooping ?? true,
    dropShadow: opts.dropShadow ?? true,
    visible: opts.visible ?? true,
    locked: opts.locked ?? false,
    zIndex: opts.zIndex ?? 10,
    motionPath: opts.motionPath ?? null
  };
}

function createStageProp(prop, opts = {}) {
  return {
    uid: opts.uid || `prop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    prop,
    scale: opts.scale ?? 90,
    x: opts.x ?? 65,
    y: opts.y ?? 15,
    rotation: opts.rotation ?? 0,
    flippedX: opts.flippedX ?? false,
    opacity: opts.opacity ?? 100,
    visible: opts.visible ?? true,
    locked: opts.locked ?? false,
    zIndex: opts.zIndex ?? 12,
    motionPath: opts.motionPath ?? null
  };
}

export default function StudioPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, openAuthModal, deductCredits, saveGeneration, showToast } = useAuth();

  // Primary Studio Mode: 'timeline' (2D Canvas Animation Studio) as default vs 'cineprompt' (Storyboard Generator)
  const initialMode = (searchParams.get('mode') === 'cineprompt' || location.pathname.toLowerCase().includes('storyboard')) ? 'cineprompt' : 'timeline';
  const [studioMode, setStudioMode] = useState(initialMode);

  useEffect(() => {
    const modeParam = searchParams.get('mode');
    if (modeParam === 'cineprompt' || location.pathname.toLowerCase().includes('storyboard')) {
      setStudioMode('cineprompt');
    } else if (modeParam === 'timeline') {
      setStudioMode('timeline');
    }
  }, [searchParams, location.pathname]);

  // -------------------------------------------------------------
  // CINEPROMPT STORYBOARD STUDIO STATE (from AutoDraft Studio.js & StoryboardPage4.js)
  // -------------------------------------------------------------
  const [currentStep, setCurrentStep] = useState(0); // 0: Prompt, 1: Script, 2: Characters, 3: Storyboard, 4: Video
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingText, setProcessingText] = useState("Analyzing prompt...");
  const [cinePromptText, setCinePromptText] = useState(
    searchParams.get('prompt') ||
    (searchParams.get('generation') === '20466082' 
      ? 'A vibrant Indian village with a thatched hut by the sacred river during golden hour, cinematic cartoon animation style, 4k render'
      : 'A lone traveler discovers an ancient transmission in an abandoned river valley, leading to an extraordinary discovery.')
  );
  const [scriptTitle, setScriptTitle] = useState(() => {
    try {
      const saved = localStorage.getItem('autodraft_cinema_project');
      if (saved) {
        const p = JSON.parse(saved);
        if (p?.title) return p.title;
      }
    } catch (e) {}
    return (searchParams.get('mode') === 'timeline' || !searchParams.get('mode')) 
      ? "My Animation Project" 
      : "The Sacred River Legend: Awakening of the Chime";
  });
  const [scriptSynopsis, setScriptSynopsis] = useState("A lone traveler discovers a signal from an ancient sanctuary by the riverbed, embarking on a quest to restore the lost harmony of the valley.");
  const [storyboardChapters, setStoryboardChapters] = useState(INITIAL_STORYBOARD_CHAPTERS);
  const [aspectRatio, setAspectRatio] = useState('16:9'); // '16:9' or '9:16'
  const [expandedPrompts, setExpandedPrompts] = useState({});
  const [isRegeneratingStoryboard, setIsRegeneratingStoryboard] = useState(false);

  // Modal Editing Scene State (Wr / Kr components from StoryboardPage4.js)
  const [editingScene, setEditingScene] = useState(null);

  // Multi-Track Timeline Sync State (Ra from StoryboardPage4.js)
  const [timelineClips, setTimelineClips] = useState([
    INITIAL_STORYBOARD_CHAPTERS[0].scenes[0],
    INITIAL_STORYBOARD_CHAPTERS[0].scenes[1]
  ]);
  const [isTimelinePlaying, setIsTimelinePlaying] = useState(false);
  const [timelinePlayhead, setTimelinePlayhead] = useState(0);
  const [renderQuality, setRenderQuality] = useState("1080p (HD)");
  const [renderProgress, setRenderProgress] = useState(0);
  const [isRenderingFinal, setIsRenderingFinal] = useState(false);

  // -------------------------------------------------------------
  // 2D TIMELINE ANIMATION STUDIO STATE
  // -------------------------------------------------------------
  const [activeTimelineTab, setActiveTimelineTab] = useState('animation');
  const [selectedStyle, setSelectedStyle] = useState(searchParams.get('template') || 'Village Style');
  const [timelinePrompt, setTimelinePrompt] = useState('A vibrant Indian village with a thatched hut by the river during golden hour, cartoon style');
  const [timelineCurrentTime, setTimelineCurrentTime] = useState(0);

  // Character & Animation settings from URL search params (defaults to clean canvas if not specified)
  const initialCharParam = searchParams.get('character');
  const initialChar = initialCharParam
    ? (CHARACTERS_DATA.find(c => (c.id || '').toLowerCase() === initialCharParam.toLowerCase() || (c.baseId || '').toLowerCase() === initialCharParam.toLowerCase()) || null)
    : null;

  const initialAnimParam = searchParams.get('anim') || searchParams.get('animation') || searchParams.get('pose');
  const initialAnim = initialAnimParam
    ? (BUILTIN_ANIMATIONS.find(a => a.id.toLowerCase() === initialAnimParam.toLowerCase() || a.name.toLowerCase() === initialAnimParam.toLowerCase()) || {
        id: initialAnimParam,
        name: initialAnimParam.replace(/_/g, ' '),
        category: 'Action',
        durationSec: 3.0
      })
    : null;

  const initialPropParam = searchParams.get('prop');
  const initialProp = initialPropParam
    ? (ALL_PROPS.find(p => p.id === initialPropParam || (p.name || '').toLowerCase() === initialPropParam.toLowerCase()) || null)
    : null;

  // Multi-actor stage array & active selection
  const [stageActors, setStageActors] = useState(() =>
    initialChar ? [createStageActor(initialChar, { animation: initialAnim || undefined })] : []
  );
  const [activeActorId, setActiveActorId] = useState(() => null);
  // Ensure activeActorId tracks first actor if null and stageActors non-empty
  const activeActor = useMemo(
    () => stageActors.find(a => a.uid === activeActorId) || stageActors[0] || null,
    [stageActors, activeActorId]
  );
  const resolvedActiveActorId = activeActor?.uid || null;

  const selectedCharPreset = activeActor?.character || null;
  const selectedAnimation = activeActor?.animation || null;
  const charScale = activeActor?.scale ?? 250;
  const isFlippedX = activeActor?.isFlippedX ?? false;
  const canvasCharX = activeActor?.x ?? 50;
  const canvasCharY = activeActor?.y ?? 12;
  const actorRotation = activeActor?.rotation ?? 0;
  const actorOpacity = activeActor?.opacity ?? 100;
  const actorDropShadow = activeActor?.dropShadow ?? true;
  const playbackSpeed = activeActor?.playbackSpeed ?? 1.0;
  const isLooping = activeActor?.isLooping ?? true;
  const studioCharAngle = activeActor?.angle || 'side';

  const [charAction, setCharAction] = useState(initialAnim?.name || 'Idle');
  const [isDraggingChar, setIsDraggingChar] = useState(false);
  const charDragStartRef = useRef({ mouseX: 0, initialX: 50 });
  const [isCharSelectorOpen, setIsCharSelectorOpen] = useState(false);
  const [activeDockPanel, setActiveDockPanel] = useState(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(() => typeof window !== 'undefined' ? window.innerWidth > 900 : true);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);

  // Collapse floating panels automatically when entering mobile/narrow viewport
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleResize = () => {
      if (window.innerWidth <= 900) {
        setIsInspectorOpen(false);
        setActiveDockPanel(null);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Canvas & Backdrop Settings
  const [currentBg, setCurrentBg] = useState(
    searchParams.get('bg') ||
    (searchParams.get('generation') === '20466082'
      ? 'https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp'
      : 'transparent')
  );
  const [bgOpacity, setBgOpacity] = useState(100);
  const [bgBlur, setBgBlur] = useState(0);
  const [bgFit, setBgFit] = useState('cover');
  const [layerVisibility, setLayerVisibility] = useState({ char: true, bg: true, props: true, text: true });
  const [showGrid, setShowGrid] = useState(false);
  const [showSafeZones, setShowSafeZones] = useState(false);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [audioVolume, setAudioVolume] = useState(80);
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  // Scene Camera Framing & Camera Angle State (Frame A -> Frame B + Shot Angles)
  const [cameraState, setCameraState] = useState(() => ({ ...DEFAULT_CAMERA_STATE }));
  const [isPathMode, setIsPathMode] = useState(false);

  // Multi-Prop Stage Layer
  const [stageProps, setStageProps] = useState(() =>
    initialProp ? [createStageProp(initialProp)] : []
  );
  const [activePropId, setActivePropId] = useState(() => null);
  const activePropItem = useMemo(
    () => stageProps.find(p => p.uid === activePropId) || stageProps[0] || null,
    [stageProps, activePropId]
  );
  const currentProp = activePropItem?.prop || null;
  const propScale = activePropItem?.scale ?? 90;
  const propX = activePropItem?.x ?? 65;
  const propY = activePropItem?.y ?? 15;
  const propFlippedX = activePropItem?.flippedX ?? false;

  const [activeTextId, setActiveTextId] = useState(null);

  const updateActorByUid = useCallback((uid, patchOrFn) => {
    if (!uid) return;
    setStageActors(prev => prev.map(act => {
      if (act.uid !== uid) return act;
      const patch = typeof patchOrFn === 'function' ? patchOrFn(act) : patchOrFn;
      return { ...act, ...patch };
    }));
  }, []);

  const updateActiveActor = useCallback((patchOrFn) => {
    if (!resolvedActiveActorId) return;
    updateActorByUid(resolvedActiveActorId, patchOrFn);
  }, [resolvedActiveActorId, updateActorByUid]);

  const setCharScale = (v) => updateActiveActor({ scale: v });
  const setIsFlippedX = (v) => updateActiveActor(a => ({ isFlippedX: typeof v === 'function' ? v(a.isFlippedX) : v }));
  const setCanvasCharX = (v) => updateActiveActor({ x: v });
  const setCanvasCharY = (v) => updateActiveActor({ y: v });
  const setActorRotation = (v) => updateActiveActor({ rotation: v });
  const setActorOpacity = (v) => updateActiveActor({ opacity: v });
  const setActorDropShadow = (v) => updateActiveActor({ dropShadow: v });
  const setPlaybackSpeed = (v) => updateActiveActor({ playbackSpeed: v });
  const setIsLooping = (v) => updateActiveActor(a => ({ isLooping: typeof v === 'function' ? v(a.isLooping) : v }));
  const setStudioCharAngle = (v) => updateActiveActor({ angle: v });

  const updatePropByUid = useCallback((uid, patchOrFn) => {
    if (!uid) return;
    setStageProps(prev => prev.map(pr => {
      if (pr.uid !== uid) return pr;
      const patch = typeof patchOrFn === 'function' ? patchOrFn(pr) : patchOrFn;
      return { ...pr, ...patch };
    }));
  }, []);

  const updateActiveProp = useCallback((patchOrFn) => {
    if (!activePropItem?.uid) return;
    updatePropByUid(activePropItem.uid, patchOrFn);
  }, [activePropItem?.uid, updatePropByUid]);

  // Clear stage completely back to professional blank canvas
  const handleClearStage = () => {
    setStageActors([]);
    setActiveActorId(null);
    setCharAction('Idle');
    setCurrentBg('transparent');
    setBgOpacity(100);
    setBgBlur(0);
    setStageProps([]);
    setActivePropId(null);
    setTextOverlays([]);
    setActiveTextId(null);
    setCameraState({ ...DEFAULT_CAMERA_STATE });
    setIsPathMode(false);
    setIsTimelinePlaying(false);
    showToast('Canvas stage cleared — ready for new scene', 'info');
  };

  // Load a rich multi-character sample demo scene on demand
  const handleLoadDemoScene = () => {
    const demoChar1 = CHARACTERS_DATA[0];
    const demoChar2 = CHARACTERS_DATA.find(c => c.id === 'Boy_5') || CHARACTERS_DATA[1];
    const demoAnim1 = BUILTIN_ANIMATIONS[0] || { id: 'Walk', name: 'Walk', category: 'Locomotion & Walking', motionType: 'walk', durationSec: 2.5 };
    const demoAnim2 = { id: 'Dance2', name: 'Dance2', category: 'Dance & Celebration', motionType: 'dance', durationSec: 3.0 };
    const actor1 = createStageActor(demoChar1, { x: 38, y: 12, animation: demoAnim1 });
    const actor2 = demoChar2 ? createStageActor(demoChar2, { x: 64, y: 12, animation: demoAnim2, isFlippedX: true }) : null;
    const actors = actor2 ? [actor1, actor2] : [actor1];
    setStageActors(actors);
    setActiveActorId(actor1.uid);
    setCharAction(demoAnim1.name);
    setCurrentBg('https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp');
    setIsTimelinePlaying(true);
    showToast('Multi-character demo scene loaded onto canvas', 'success');
  };

  // Sync state if URL query parameters change dynamically
  useEffect(() => {
    const charP = searchParams.get('character');
    const animP = searchParams.get('anim') || searchParams.get('animation') || searchParams.get('pose');
    if (charP) {
      const found = CHARACTERS_DATA.find(c => (c.id || '').toLowerCase() === charP.toLowerCase() || (c.baseId || '').toLowerCase() === charP.toLowerCase());
      if (found) {
        setStageActors(prev => {
          if (prev.length === 0) {
            const act = createStageActor(found);
            setActiveActorId(act.uid);
            return [act];
          }
          return prev;
        });
      }
    }
    if (animP) {
      const foundAnim = BUILTIN_ANIMATIONS.find(a => a.id.toLowerCase() === animP.toLowerCase() || a.name.toLowerCase() === animP.toLowerCase());
      const nextAnim = foundAnim || { id: animP, name: animP.replace(/_/g, ' '), category: 'Action', durationSec: 3.0 };
      setStageActors(prev => prev.map((a, i) => (i === 0 ? { ...a, animation: nextAnim } : a)));
      setCharAction(nextAnim.name);
      setIsTimelinePlaying(true);
    }
    const bgP = searchParams.get('bg');
    if (bgP) setCurrentBg(bgP);
    const propP = searchParams.get('prop');
    if (propP) {
      const foundProp = ALL_PROPS.find(p => p.id === propP || (p.name || '').toLowerCase() === propP.toLowerCase());
      if (foundProp) {
        const pr = createStageProp(foundProp);
        setStageProps([pr]);
        setActivePropId(pr.uid);
      }
    }
  }, [searchParams]);

  // Voiceover TTS
  const [voiceText, setVoiceText] = useState('Long ago, deep in the sacred river valley, lived a brave young villager named Deepak...');
  const [voiceVoice, setVoiceVoice] = useState('Rohan');

  // Canvas Text Overlays state
  const [textOverlays, setTextOverlays] = useState([]);

  // Undo / Redo History Stack
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const pushHistorySnapshot = useCallback((nextActors, nextActiveId, nextProps, nextBg, nextCam) => {
    setHistory(prev => [...prev.slice(0, historyIndex + 1), {
      stageActors: nextActors ?? stageActors,
      activeActorId: nextActiveId ?? resolvedActiveActorId,
      stageProps: nextProps ?? stageProps,
      currentBg: nextBg ?? currentBg,
      cameraState: nextCam ?? cameraState
    }]);
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex, stageActors, resolvedActiveActorId, stageProps, currentBg, cameraState]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const target = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      if (Array.isArray(target.stageActors)) {
        setStageActors(target.stageActors);
        setActiveActorId(target.activeActorId ?? target.stageActors[0]?.uid ?? null);
      }
      if (Array.isArray(target.stageProps)) setStageProps(target.stageProps);
      if (target.currentBg !== undefined) setCurrentBg(target.currentBg);
      if (target.cameraState) setCameraState(target.cameraState);
      showToast('Action undone (Ctrl+Z)', 'info');
    }
  }, [historyIndex, history, showToast]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const target = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      if (Array.isArray(target.stageActors)) {
        setStageActors(target.stageActors);
        setActiveActorId(target.activeActorId ?? target.stageActors[0]?.uid ?? null);
      }
      if (Array.isArray(target.stageProps)) setStageProps(target.stageProps);
      if (target.currentBg !== undefined) setCurrentBg(target.currentBg);
      if (target.cameraState) setCameraState(target.cameraState);
      showToast('Action redone (Ctrl+Y)', 'info');
    }
  }, [historyIndex, history, showToast]);

  // Motion Path & Camera Shot/Angle Handlers
  const handleToggleMotionPathForTarget = useCallback((targetType, targetUid, enableOverride = null) => {
    if (targetType === 'prop' && targetUid) {
      let nextPropsSnapshot = null;
      setStageProps(prev => {
        nextPropsSnapshot = prev.map(pr => {
          if (pr.uid !== targetUid) return pr;
          const currentlyOn = Boolean(pr.motionPath?.enabled);
          const nextOn = enableOverride !== null ? enableOverride : !currentlyOn;
          if (!nextOn) return { ...pr, motionPath: pr.motionPath ? { ...pr.motionPath, enabled: false } : null };
          const path = pr.motionPath
            ? { ...pr.motionPath, enabled: true }
            : createDefaultMotionPath(pr.x, pr.y, 4.0);
          return { ...pr, motionPath: path };
        });
        return nextPropsSnapshot;
      });
      setIsPathMode(true);
      showToast('Motion path updated for prop — drag A/C/B points on canvas', 'info');
      return;
    }

    const uid = targetUid || resolvedActiveActorId;
    if (!uid) {
      showToast('Select or add a character first to attach a Motion Path', 'info');
      return;
    }
    let turnedOn = false;
    setStageActors(prev => prev.map(act => {
      if (act.uid !== uid) return act;
      const currentlyOn = Boolean(act.motionPath?.enabled);
      const nextOn = enableOverride !== null ? enableOverride : !currentlyOn;
      turnedOn = nextOn;
      if (!nextOn) return { ...act, motionPath: act.motionPath ? { ...act.motionPath, enabled: false } : null };
      const path = act.motionPath
        ? { ...act.motionPath, enabled: true }
        : createDefaultMotionPath(act.x, act.y, 4.0);
      return { ...act, motionPath: path };
    }));
    setIsPathMode(turnedOn);
    showToast(turnedOn ? 'Motion Path active — drag A, Curve C, or B on canvas' : 'Motion Path disabled', 'info');
  }, [resolvedActiveActorId, showToast]);

  const handleApplyMotionPathPreset = useCallback((presetId, targetType = null, targetUid = null) => {
    if (presetId === 'clear') {
      if (targetType === 'prop' || (activePropId && !targetType)) {
        updatePropByUid(targetUid || activePropId, { motionPath: null });
      } else if (targetUid || resolvedActiveActorId) {
        updateActorByUid(targetUid || resolvedActiveActorId, { motionPath: null });
      }
      setIsPathMode(false);
      showToast('Cleared motion path', 'info');
      return;
    }

    if (targetType === 'prop' || (activePropId && !targetType)) {
      const uid = targetUid || activePropId;
      updatePropByUid(uid, (pr) => ({ motionPath: buildMotionPathPreset(presetId, pr.x, pr.y) }));
      setIsPathMode(true);
      setIsTimelinePlaying(true);
      showToast(`Applied ${presetId} path to prop`, 'success');
      return;
    }

    const uid = targetUid || resolvedActiveActorId;
    if (!uid) return;
    updateActorByUid(uid, (act) => ({ motionPath: buildMotionPathPreset(presetId, act.x, act.y) }));
    setIsPathMode(true);
    setIsTimelinePlaying(true);
    showToast(`Applied ${presetId} path to actor`, 'success');
  }, [activePropId, resolvedActiveActorId, updatePropByUid, updateActorByUid, showToast]);

  const handleApplyCameraShot = useCallback((shotId) => {
    const preset = CAMERA_SHOT_PRESETS.find(s => s.id === shotId);
    if (!preset) return;
    setCameraState(prev => {
      const pitch = prev.frameA?.pitch ?? 0;
      const tilt = prev.frameA?.tilt ?? 0;
      const next = {
        ...prev,
        enabled: true,
        previewLive: true,
        shotPreset: preset.id,
        nodeBEnabled: preset.nodeBEnabled,
        frameA: { ...preset.frameA, pitch, tilt },
        frameB: { ...preset.frameB, pitch, tilt }
      };
      return next;
    });
    if (preset.nodeBEnabled) setIsTimelinePlaying(true);
    showToast(`Camera Shot: ${preset.label}`, 'info');
  }, [showToast]);

  const handleApplyCameraAngle = useCallback((angleId) => {
    const preset = CAMERA_ANGLE_PRESETS.find(a => a.id === angleId);
    if (!preset) return;
    setCameraState(prev => ({
      ...prev,
      enabled: true,
      previewLive: true,
      anglePreset: preset.id,
      frameA: { ...(prev.frameA || DEFAULT_CAMERA_STATE.frameA), pitch: preset.pitch, tilt: preset.tilt },
      frameB: { ...(prev.frameB || DEFAULT_CAMERA_STATE.frameB), pitch: preset.pitch, tilt: preset.tilt }
    }));
    showToast(`Camera Angle: ${preset.label}`, 'info');
  }, [showToast]);

  // Keyboard shortcut for Undo / Redo
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Add scene sequence
  const handleAddScene = () => {
    const totalScenes = storyboardChapters.reduce((acc, ch) => acc + ch.scenes.length, 0);
    const newSceneNumber = totalScenes + 1;
    const nextPlate = ALL_BACKGROUNDS[newSceneNumber % ALL_BACKGROUNDS.length]?.url || currentBg;
    const newScene = {
      id: `scene-${Date.now()}`,
      title: `Sequence ${newSceneNumber}`,
      duration: "5.0s",
      shot: "Medium Shot",
      angle: "Eye Level",
      prompt: "A beautiful cinematic shot of the peaceful village.",
      dialogue: `${selectedCharPreset?.name || 'Character'}: 'We continue our journey.'`,
      img: nextPlate,
      videoUrl: nextPlate,
      mediaMode: "image",
      resolution: "1080",
      videoStatus: "ready",
      inTimeline: true
    };
    setStoryboardChapters(prev => {
      const updated = [...prev];
      if (updated.length > 0) {
        updated[0] = {
          ...updated[0],
          scenes: [...updated[0].scenes, newScene]
        };
      }
      return updated;
    });
    setTimelineClips(prev => [...prev, newScene]);
    setCurrentBg(nextPlate);
    showToast(`Added Sequence ${newSceneNumber} to Project & Timeline!`, 'success');
  };

  // AI Image generation simulation
  const handleGenerateImage = (prompt, style) => {
    const matching = ALL_BACKGROUNDS.filter(b => b.category === style || b.modelName === style);
    const chosen = matching.length > 0 
      ? matching[Math.floor(Math.random() * matching.length)].url 
      : ALL_BACKGROUNDS[Math.floor(Math.random() * ALL_BACKGROUNDS.length)].url;
    
    setCurrentBg(chosen);
    showToast(`Neural Diffusion generated "${style}" background plate and applied to Canvas!`, 'success');
  };

  // AI Video generation simulation
  const handleGenerateVideo = (motion, strength) => {
    setIsTimelinePlaying(true);
    showToast(`Synthesized camera motion (${motion}) at ${strength}% strength! Playing sequence.`, 'success');
  };

  // Text overlay handlers
  const handleAddTextOverlay = (overlay) => {
    setTextOverlays(prev => [...prev, overlay]);
    showToast(`Added ${overlay.type} overlay to Canvas!`, 'success');
  };

  const handleRemoveTextOverlay = (id) => {
    setTextOverlays(prev => prev.filter(t => t.id !== id));
    showToast('Removed text overlay from Canvas', 'info');
  };

  const handleUpdateTextOverlay = (id, patch) => {
    setTextOverlays(prev => prev.map(t => (t.id === id ? { ...t, ...patch } : t)));
  };

  // Multi-Prop stage handlers
  const handleAddStageProp = (prop) => {
    if (!prop) return;
    const slotX = PROP_STAGGER_X_SLOTS[stageProps.length % PROP_STAGGER_X_SLOTS.length];
    const maxZ = Math.max(12, ...stageActors.map(a => a.zIndex || 10), ...stageProps.map(p => p.zIndex || 12));
    const item = createStageProp(prop, { x: slotX, zIndex: maxZ + 1 });
    const nextProps = [...stageProps, item];
    setStageProps(nextProps);
    setActivePropId(item.uid);
    setActiveTextId(null);
    pushHistorySnapshot(undefined, undefined, nextProps);
    showToast(`Added "${prop.name}" onto Canvas (${nextProps.length} props)!`, 'success');
  };

  const handleRemoveStageProp = (uid) => {
    const targetUid = uid || activePropItem?.uid;
    if (!targetUid) return;
    const nextProps = stageProps.filter(p => p.uid !== targetUid);
    setStageProps(nextProps);
    if (activePropId === targetUid) setActivePropId(null);
    pushHistorySnapshot(undefined, undefined, nextProps);
    showToast('Removed prop from canvas', 'info');
  };

  // Duplicate & remove actors
  const handleDuplicateActor = (uid) => {
    const src = stageActors.find(a => a.uid === uid);
    if (!src) return;
    const maxZ = Math.max(10, ...stageActors.map(a => a.zIndex || 10), ...stageProps.map(p => p.zIndex || 12));
    const copy = createStageActor(src.character, {
      ...src,
      uid: undefined,
      x: Math.min(90, (src.x ?? 50) + 10),
      zIndex: maxZ + 1
    });
    const next = [...stageActors, copy];
    setStageActors(next);
    setActiveActorId(copy.uid);
    pushHistorySnapshot(next, copy.uid);
    showToast(`Cloned ${src.character.name} (${next.length} actors on stage)`, 'success');
  };

  const handleRemoveActor = (uid) => {
    const next = stageActors.filter(a => a.uid !== uid);
    setStageActors(next);
    if (resolvedActiveActorId === uid) {
      setActiveActorId(next[0]?.uid || null);
    }
    pushHistorySnapshot(next, next[0]?.uid || null);
    showToast('Removed actor from stage', 'info');
  };

  const handleBringToFront = () => {
    const maxZ = Math.max(10, ...stageActors.map(a => a.zIndex || 10), ...stageProps.map(p => p.zIndex || 12), ...textOverlays.map(t => t.zIndex || 14));
    if (activePropId && activePropItem) {
      updatePropByUid(activePropItem.uid, { zIndex: maxZ + 1 });
    } else if (resolvedActiveActorId) {
      updateActorByUid(resolvedActiveActorId, { zIndex: maxZ + 1 });
    }
  };

  const handleSendToBack = () => {
    const minZ = Math.min(10, ...stageActors.map(a => a.zIndex || 10), ...stageProps.map(p => p.zIndex || 12));
    if (activePropId && activePropItem) {
      updatePropByUid(activePropItem.uid, { zIndex: Math.max(2, minZ - 1) });
    } else if (resolvedActiveActorId) {
      updateActorByUid(resolvedActiveActorId, { zIndex: Math.max(2, minZ - 1) });
    }
  };

  // 2D Studio Character Filtering & Search state
  const [studioCharCategory, setStudioCharCategory] = useState('All');
  const [studioCharSearch, setStudioCharSearch] = useState('');

  // Automatic playhead progression loop
  useEffect(() => {
    let animFrame;
    let lastTime = performance.now();

    const loop = (now) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      if (isTimelinePlaying) {
        setTimelineCurrentTime((prev) => {
          const next = prev + delta * playbackSpeed;
          if (next >= 5.0) {
            return isLooping ? 0 : 5.0;
          }
          return next;
        });
      }
      animFrame = requestAnimationFrame(loop);
    };

    if (isTimelinePlaying) {
      animFrame = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(animFrame);
  }, [isTimelinePlaying, playbackSpeed, isLooping]);

  // Initialize history stack on mount
  useEffect(() => {
    setHistory([{
      stageActors: initialChar ? [createStageActor(initialChar, { animation: initialAnim || undefined })] : [],
      activeActorId: null,
      stageProps: initialProp ? [createStageProp(initialProp)] : [],
      currentBg
    }]);
    setHistoryIndex(0);
  }, []);

  // Multi-actor selection handler: adds new actor to stage (default when stage has actors) or replaces active
  const handleSelectCharacter = (char, mode = 'add') => {
    if (!char) return;
    const charAnims = getCharacterAnimations(char);
    const idleAnim = charAnims.find(a => a.id?.toLowerCase() === 'idle' || a.name?.toLowerCase() === 'idle') || {
      id: 'Idle',
      name: 'Idle',
      category: 'Daily Life & Gestures',
      motionType: 'idle',
      durationSec: 2.5
    };

    if (mode === 'replace' && resolvedActiveActorId && stageActors.length > 0) {
      const next = stageActors.map(act =>
        act.uid === resolvedActiveActorId
          ? { ...act, character: char, animation: idleAnim, angle: 'side' }
          : act
      );
      setStageActors(next);
      setCharAction(idleAnim?.name || 'Idle');
      setIsCharSelectorOpen(false);
      setActiveTimelineTab('animation');
      setIsTimelinePlaying(true);
      showToast(`Replaced actor with ${char.name} (${next.length} on stage)`, 'success');
      pushHistorySnapshot(next, resolvedActiveActorId);
      return;
    }

    const slotX = STAGGER_X_SLOTS[stageActors.length % STAGGER_X_SLOTS.length];
    const maxZ = Math.max(9, ...stageActors.map(a => a.zIndex || 10));
    const newActor = createStageActor(char, {
      animation: idleAnim,
      x: slotX,
      zIndex: maxZ + 1
    });
    const next = [...stageActors, newActor];
    setStageActors(next);
    setActiveActorId(newActor.uid);
    setActivePropId(null);
    setActiveTextId(null);
    setCharAction(idleAnim?.name || 'Idle');
    setIsCharSelectorOpen(false);
    setActiveTimelineTab('animation');
    setIsTimelinePlaying(true);
    showToast(`Added ${char.name} to Stage (${next.length} actor${next.length > 1 ? 's' : ''})!`, 'success');
    pushHistorySnapshot(next, newActor.uid);
  };

  // Animation selection handler: activates animation on currently selected actor
  const handleSelectAnimation = (anim) => {
    const safeAnim = typeof anim === 'string'
      ? { id: anim, name: anim.replace(/_/g, ' '), category: 'Action', durationSec: 3.0 }
      : (anim || { id: 'Idle', name: 'Idle', category: 'Daily Life & Gestures', durationSec: 2.5 });
    const displayName = safeAnim.name || safeAnim.id || 'Idle';
    setCharAction(displayName);
    setIsTimelinePlaying(true);
    if (resolvedActiveActorId) {
      const next = stageActors.map(a =>
        a.uid === resolvedActiveActorId ? { ...a, animation: safeAnim } : a
      );
      setStageActors(next);
      pushHistorySnapshot(next, resolvedActiveActorId);
    }
    showToast(`Applied "${displayName}" to ${selectedCharPreset?.name || 'Actor'}!`, 'info');
  };

  // Handle URL query parameters on mount
  useEffect(() => {
    const promptParam = searchParams.get('prompt');
    if (promptParam) {
      setCinePromptText(promptParam);
      setStudioMode('cineprompt');
      setCurrentStep(0);
      showToast('Loaded prompt from Gallery into CinePrompt!', 'info');
    }
    const genParam = searchParams.get('generation');
    if (genParam === '20466082') {
      setCurrentBg('https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp');
      showToast('Loaded Generation #20466082 into Studio Canvas!', 'success');
    }
    const poseParam = searchParams.get('pose');
    if (poseParam) {
      setCharAction(poseParam.charAt(0).toUpperCase() + poseParam.slice(1));
    }
    const charParam = searchParams.get('character');
    if (charParam) {
      const found = CHARACTERS_DATA.find(c => 
        (c.id || '').toLowerCase() === charParam.toLowerCase() || 
        (c.baseId || '').toLowerCase() === charParam.toLowerCase()
      );
      if (found) {
        setStageActors(prev => {
          if (prev.length === 0) {
            const act = createStageActor(found);
            setActiveActorId(act.uid);
            showToast(`Loaded ${found.name} into 2D Studio Canvas!`, 'success');
            return [act];
          }
          return prev;
        });
      }
    }
    const bgParam = searchParams.get('bg');
    if (bgParam) {
      setCurrentBg(bgParam);
    }
    const propParam = searchParams.get('prop');
    if (propParam) {
      const foundProp = ALL_PROPS.find(p => (p.id || '').toLowerCase() === propParam.toLowerCase());
      if (foundProp) {
        const pr = createStageProp(foundProp);
        setStageProps([pr]);
        setActivePropId(pr.uid);
        showToast(`Equipped ${foundProp.name} onto Canvas!`, 'success');
      }
    }
  }, [searchParams]);

  // Filtered 2D Studio Characters List
  const visibleCharacters = useMemo(() => {
    let list = CHARACTERS_DATA.filter(c => !c.isFront); // Unique base models
    if (studioCharCategory !== 'All') {
      list = list.filter(c => c.category === studioCharCategory);
    }
    if (studioCharSearch.trim()) {
      const q = studioCharSearch.toLowerCase();
      list = list.filter(c => 
        (c.name || '').toLowerCase().includes(q) ||
        (c.id || '').toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q) ||
        (c.tags || []).some(t => String(t).toLowerCase().includes(q))
      );
    }
    return list;
  }, [studioCharCategory, studioCharSearch]);

  // CinePrompt Pipeline Simulation (AutoDraft Studio.js exact pipeline)
  const handleGenerateScript = () => {
    if (!cinePromptText.trim()) {
      showToast('Please describe your video idea or story prompt first.', 'error');
      return;
    }

    setIsProcessing(true);
    const steps = [
      "Analyzing prompt...",
      "Expanding story structure...",
      "Generating script...",
      "Building storyboard chapters...",
      "Finalizing sequence..."
    ];
    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex < steps.length) {
        setProcessingText(steps[stepIndex]);
        stepIndex++;
      } else {
        clearInterval(interval);
        setIsProcessing(false);
        setCurrentStep(1); // Move to Script Review
        showToast('Script & Storyboard generated with AnimDraft AI Engine!', 'success');
      }
    }, 900);
  };

  // Toggle media mode (Image vs Video) on a scene card (from StoryboardPage4.js Ur component)
  const toggleMediaMode = (sceneId, mode) => {
    setStoryboardChapters(prev => prev.map(ch => ({
      ...ch,
      scenes: ch.scenes.map(sc => sc.id === sceneId ? { ...sc, mediaMode: mode } : sc)
    })));
  };

  // Change video resolution for a scene card (480p, 720p, 1080p)
  const handleResolutionChange = (sceneId, res) => {
    setStoryboardChapters(prev => prev.map(ch => ({
      ...ch,
      scenes: ch.scenes.map(sc => sc.id === sceneId ? { ...sc, resolution: res } : sc)
    })));
  };

  // Generate Video on a single Scene Card (with credits and animation)
  const handleGenerateSceneVideo = (sceneId) => {
    const scene = storyboardChapters.flatMap(c => c.scenes).find(s => s.id === sceneId);
    if (!scene) return;
    const cost = RESOLUTION_OPTIONS.find(r => r.value === scene.resolution)?.credits || 5;

    // All features free & unlimited
    if (deductCredits) deductCredits(0, `Free ${scene.resolution}p Video`);

    // Set generating state
    setStoryboardChapters(prev => prev.map(ch => ({
      ...ch,
      scenes: ch.scenes.map(sc => sc.id === sceneId ? { ...sc, videoStatus: 'generating' } : sc)
    })));

    showToast(`Generating ${scene.resolution}p video for ${scene.title} (100% Free)...`, 'info');

    setTimeout(() => {
      setStoryboardChapters(prev => prev.map(ch => ({
        ...ch,
        scenes: ch.scenes.map(sc => sc.id === sceneId ? { 
          ...sc, 
          videoStatus: 'ready', 
          mediaMode: 'video' 
        } : sc)
      })));
      showToast(`${scene.title} video rendered successfully!`, 'success');
    }, 2800);
  };

  // Add scene clip to multi-track timeline
  const handleAddToTimeline = (scene) => {
    if (!timelineClips.some(c => c.id === scene.id)) {
      setTimelineClips(prev => [...prev, scene]);
    }
    if (scene.img) {
      setCurrentBg(scene.img);
    }
    showToast(`Added ${scene.title} to Timeline & Canvas Background!`, 'success');
  };

  // Regenerate entire storyboard
  const handleRegenerateStoryboard = () => {
    setIsRegeneratingStoryboard(true);
    showToast('Regenerating storyboard visuals with neural consistency...', 'info');
    setTimeout(() => {
      setIsRegeneratingStoryboard(false);
      showToast('Storyboard successfully updated with refreshed shots!', 'success');
    }, 2200);
  };

  // Toggle scene prompt view more/less
  const togglePromptExpansion = (sceneId) => {
    setExpandedPrompts(prev => ({
      ...prev,
      [sceneId]: !prev[sceneId]
    }));
  };

  // Save changes from Scene Edit Modal
  const handleSaveSceneEdit = (updatedScene) => {
    setStoryboardChapters(prev => prev.map(ch => ({
      ...ch,
      scenes: ch.scenes.map(sc => sc.id === updatedScene.id ? updatedScene : sc)
    })));
    setEditingScene(null);
    showToast(`Updated ${updatedScene.title}!`, 'success');
  };

  // Final render execution
  const handleStartFinalRender = () => {
    setIsRenderingFinal(true);
    setRenderProgress(10);
    const interval = setInterval(() => {
      setRenderProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsRenderingFinal(false);
          showToast('Film render complete! 4K Master ready for download.', 'success');
          setIsExportModalOpen(true);
          return 100;
        }
        return p + 18;
      });
    }, 600);
  };

  // 2D Timeline drag handlers
  const handleCharMouseDown = (e) => {
    setIsDraggingChar(true);
    charDragStartRef.current = {
      mouseX: e.clientX,
      initialX: canvasCharX
    };
  };

  const handleCharMouseMove = (e) => {
    if (!isDraggingChar) return;
    const dx = e.clientX - charDragStartRef.current.mouseX;
    const newX = Math.max(10, Math.min(85, charDragStartRef.current.initialX + (dx / 8)));
    setCanvasCharX(newX);
  };

  const handleCharMouseUp = () => {
    setIsDraggingChar(false);
  };

  return (
    <div 
      onMouseMove={handleCharMouseMove}
      onMouseUp={handleCharMouseUp}
      style={{
        height: '100vh',
        maxHeight: '100vh',
        width: '100vw',
        maxWidth: '100vw',
        backgroundColor: '#0B0C0E',
        color: '#fff',
        fontFamily: "'Satoshi', Inter, -apple-system, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        overflow: studioMode === 'cineprompt' ? 'auto' : 'hidden'
      }}
    >
      {/* 1. TOP STUDIO HEADER (AutoDraft Generation / Editor Architecture) */}
      <EditorHeader
        projectTitle={scriptTitle}
        onTitleChange={setScriptTitle}
        aspectRatio={aspectRatio}
        onAspectRatioChange={setAspectRatio}
        zoomLevel={zoomLevel}
        onZoomIn={() => setZoomLevel(prev => Math.min(prev + 10, 200))}
        onZoomOut={() => setZoomLevel(prev => Math.max(prev - 10, 50))}
        onFitScreen={() => setZoomLevel(100)}
        studioMode={studioMode}
        onStudioModeChange={setStudioMode}
        credits={user ? user.credits : 1250}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onExport={() => setIsExportModalOpen(true)}
        onShare={() => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href);
            showToast('Project share link copied to clipboard!', 'success');
          } else {
            showToast('Share link ready', 'info');
          }
        }}
        activeDockPanel={activeDockPanel}
        onTogglePanel={setActiveDockPanel}
        isInspectorOpen={isInspectorOpen}
        onToggleInspector={() => setIsInspectorOpen(!isInspectorOpen)}
      />

      {/* ============================================================== */}
      {/* MODE 1: CINEPROMPT STORYBOARD STUDIO (AutoDraft Authentic)      */}
      {studioMode === 'cineprompt' && (
        <main className="atd-cinema-main-wrap" style={{ maxWidth: '1360px', width: '100%', margin: '0 auto', padding: '24px', flex: 1 }}>
          <CinemaStudio
            isFullscreenMode={true}
            showToast={showToast}
            onNavigateToTimeline={(bg) => {
              setStudioMode('timeline');
              if (bg) setCurrentBg(bg);
            }}
          />
        </main>
      )}

      {/* ============================================================== */}
      {/* MODE 2: 2D TIMELINE ANIMATION STUDIO (Spine Rigging & Canvas)   */}
      {/* ============================================================== */}
      {studioMode === 'timeline' && (
        <div style={{
          display: 'flex',
          flex: 1,
          height: 'calc(100vh - 56px)',
          minHeight: 0,
          overflow: 'hidden',
          position: 'relative',
          width: '100%'
        }}>
          
          {/* 1. Left Fixed 74px Dock (AutoDraft XI) */}
          <EditorLeftDock
            activePanel={activeDockPanel}
            onTogglePanel={(panelId) => {
              setActiveDockPanel(prev => {
                const next = prev === panelId ? null : panelId;
                if (next && typeof window !== 'undefined' && window.innerWidth <= 900) {
                  setIsInspectorOpen(false);
                }
                return next;
              });
            }}
          />

          {/* 2. Sliding Tools Drawer - Inline on desktop, floating overlay on <= 1100px */}
          {activeDockPanel && (
            <div 
              className="atd-editor-drawer-container"
            >
              <EditorDrawer
                activePanel={activeDockPanel}
                onClose={() => setActiveDockPanel(null)}
                character={selectedCharPreset}
                activeAnimation={selectedAnimation}
                onSelectCharacter={handleSelectCharacter}
                onSelectAnimation={handleSelectAnimation}
                selectedAngle={studioCharAngle}
                onAngleChange={setStudioCharAngle}
                onOpenCharacterModal={() => setIsCharSelectorOpen(true)}
                actors={stageActors}
                activeActorId={resolvedActiveActorId}
                onSelectActor={(uid) => { setActiveActorId(uid); setActivePropId(null); setActiveTextId(null); }}
                onRemoveActor={handleRemoveActor}
                currentBg={currentBg}
                onSelectBg={setCurrentBg}
                aspectRatio={aspectRatio}
                onAspectRatioChange={setAspectRatio}
                zoomLevel={zoomLevel}
                onZoomChange={setZoomLevel}
                showGrid={showGrid}
                onToggleGrid={() => setShowGrid(p => !p)}
                showSafeZones={showSafeZones}
                onToggleSafeZones={() => setShowSafeZones(p => !p)}
                snapToGrid={snapToGrid}
                onToggleSnapToGrid={() => setSnapToGrid(p => !p)}
                bgOpacity={bgOpacity}
                onBgOpacityChange={setBgOpacity}
                bgBlur={bgBlur}
                onBgBlurChange={setBgBlur}
                bgFit={bgFit}
                onBgFitChange={setBgFit}
                backgroundPresets={BACKGROUND_PRESETS}
                currentProp={currentProp}
                stageProps={stageProps}
                onSelectProp={handleAddStageProp}
                onRemoveProp={handleRemoveStageProp}
                scenes={storyboardChapters.flatMap(c => c.scenes)}
                activeSceneId={1}
                onSelectScene={(scene) => {
                  setCurrentBg(scene.img);
                  showToast('Applied scene plate to canvas', 'info');
                }}
                onAddScene={handleAddScene}
                onGenerateImage={handleGenerateImage}
                onGenerateVideo={handleGenerateVideo}
                voiceText={voiceText}
                onVoiceTextChange={setVoiceText}
                voiceVoice={voiceVoice}
                onVoiceVoiceChange={setVoiceVoice}
                onSynthesizeAudio={(text, voice) => {
                  if (text) setVoiceText(text);
                  if (voice) setVoiceVoice(voice);
                  showToast(`Generated voiceover dialogue track with ${voice || voiceVoice}!`, 'success');
                }}
                onAddTextOverlay={handleAddTextOverlay}
                textOverlays={textOverlays}
                onRemoveTextOverlay={handleRemoveTextOverlay}
                onClearStage={handleClearStage}
                onOpenCharacterSelector={() => setActiveDockPanel('characters')}
                onOpenScenesDrawer={() => setActiveDockPanel('scenes')}
                onLoadDemoScene={handleLoadDemoScene}
                cameraState={cameraState}
                onCameraStateChange={setCameraState}
                onApplyCameraShot={handleApplyCameraShot}
                onApplyCameraAngle={handleApplyCameraAngle}
                isPathMode={isPathMode}
                onTogglePathMode={() => setIsPathMode(p => !p)}
                onToggleMotionPath={handleToggleMotionPathForTarget}
                onApplyMotionPathPreset={handleApplyMotionPathPreset}
                onAngleChange={setStudioCharAngle}
              />
            </div>
          )}

          {/* Main 2D Canvas Workspace & Stage */}
          <section 
            className="atd-canvas-section"
            style={{
              flex: 1,
              minWidth: 0,
              height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#0B0C0E',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Viewport Frame */}
            <div style={{
              flex: 1,
              minHeight: 0,
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '12px',
              overflow: 'hidden',
              boxSizing: 'border-box'
            }}>
              <CharacterPreview
                character={selectedCharPreset}
                activeAnimation={selectedAnimation}
                selectedAngle={studioCharAngle}
                actors={stageActors}
                activeActorId={resolvedActiveActorId}
                onSelectActor={(uid) => { setActiveActorId(uid); setActivePropId(null); setActiveTextId(null); }}
                onUpdateActor={updateActorByUid}
                onDuplicateActor={handleDuplicateActor}
                onRemoveActor={handleRemoveActor}
                propsList={stageProps}
                activePropId={activePropId}
                onSelectProp={(uid) => { setActivePropId(uid); setActiveTextId(null); }}
                onUpdateProp={updatePropByUid}
                activeTextId={activeTextId}
                onSelectText={(id) => { setActiveTextId(id); setActivePropId(null); }}
                onUpdateTextOverlay={handleUpdateTextOverlay}
                currentBg={currentBg}
                onSelectBg={setCurrentBg}
                bgOpacity={bgOpacity}
                bgBlur={bgBlur}
                bgFit={bgFit}
                layerVisibility={layerVisibility}
                showGrid={showGrid}
                onToggleGrid={() => setShowGrid(p => !p)}
                showSafeZones={showSafeZones}
                onToggleSafeZones={() => setShowSafeZones(p => !p)}
                snapToGrid={snapToGrid}
                charScale={charScale}
                onScaleChange={setCharScale}
                isFlippedX={isFlippedX}
                onToggleFlipX={() => setIsFlippedX(!isFlippedX)}
                canvasCharX={canvasCharX}
                onCharXChange={setCanvasCharX}
                canvasCharY={canvasCharY}
                onCharYChange={setCanvasCharY}
                actorRotation={actorRotation}
                onActorRotationChange={setActorRotation}
                actorOpacity={actorOpacity}
                actorDropShadow={actorDropShadow}
                zoomLevel={zoomLevel}
                aspectRatio={aspectRatio}
                onResetPosition={() => updateActiveActor({ x: 50, y: 12, rotation: 0 })}
                isDraggingChar={isDraggingChar}
                setIsDraggingChar={setIsDraggingChar}
                isPlaying={isTimelinePlaying}
                onTogglePlay={() => setIsTimelinePlaying(!isTimelinePlaying)}
                playbackSpeed={playbackSpeed}
                isLooping={isLooping}
                currentTime={timelineCurrentTime}
                currentProp={currentProp}
                propScale={propScale}
                onPropScaleChange={(v) => updateActiveProp({ scale: v })}
                propX={propX}
                onPropXChange={(v) => updateActiveProp({ x: v })}
                propY={propY}
                onPropYChange={(v) => updateActiveProp({ y: v })}
                propFlippedX={propFlippedX}
                onTogglePropFlipX={() => updateActiveProp(p => ({ flippedX: !p.flippedX }))}
                onRemoveProp={handleRemoveStageProp}
                textOverlays={textOverlays}
                onRemoveTextOverlay={handleRemoveTextOverlay}
                onClearStage={handleClearStage}
                onOpenCharacterSelector={() => setActiveDockPanel('characters')}
                onOpenAddCharacter={() => setIsCharSelectorOpen(true)}
                onOpenScenesDrawer={() => setActiveDockPanel('scenes')}
                onLoadDemoScene={handleLoadDemoScene}
                cameraState={cameraState}
                onCameraStateChange={setCameraState}
                onApplyCameraShot={handleApplyCameraShot}
                onApplyCameraAngle={handleApplyCameraAngle}
                isPathMode={isPathMode}
                onTogglePathMode={() => setIsPathMode(p => !p)}
                onToggleMotionPath={handleToggleMotionPathForTarget}
                onApplyMotionPathPreset={handleApplyMotionPathPreset}
                onAngleChange={setStudioCharAngle}
              />
            </div>

            {/* Bottom Controls: AnimationPlayer & StudioTimeline */}
            <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, minWidth: 0, width: '100%', overflow: 'hidden' }}>
              <AnimationPlayer
                isPlaying={isTimelinePlaying}
                onTogglePlay={() => setIsTimelinePlaying(!isTimelinePlaying)}
                currentTime={timelineCurrentTime}
                onCurrentTimeChange={setTimelineCurrentTime}
                totalDuration={5.0}
                playbackSpeed={playbackSpeed}
                onSpeedChange={setPlaybackSpeed}
                isLooping={isLooping}
                onToggleLoop={() => setIsLooping(!isLooping)}
                charScale={charScale}
                onScaleChange={setCharScale}
                onExport={() => setIsExportModalOpen(true)}
                volume={isAudioMuted ? 0 : audioVolume}
                onVolumeChange={(v) => { setAudioVolume(v); setIsAudioMuted(v === 0); }}
                showToast={showToast}
              />
              <StudioTimeline
                character={selectedCharPreset}
                activeAnimation={selectedAnimation}
                actors={stageActors}
                activeActorId={resolvedActiveActorId}
                onSelectActor={(uid) => { setActiveActorId(uid); setActivePropId(null); setActiveTextId(null); }}
                onToggleActorVisible={(uid) => updateActorByUid(uid, a => ({ visible: a.visible === false }))}
                onToggleActorLocked={(uid) => updateActorByUid(uid, a => ({ locked: !a.locked }))}
                layerVisibility={layerVisibility}
                onToggleLayer={(key, val) => setLayerVisibility(prev => ({ ...prev, [key]: val }))}
                isAudioMuted={isAudioMuted}
                onToggleAudioMute={() => setIsAudioMuted(m => !m)}
                currentTime={timelineCurrentTime}
                totalDuration={5.0}
                animationBlocks={[
                  {
                    id: 'motion-block-1',
                    title: (typeof selectedAnimation === 'string' ? selectedAnimation : selectedAnimation?.name) || charAction || 'Idle',
                    start: 0,
                    duration: 5.0,
                    category: selectedAnimation?.category || 'General'
                  }
                ]}
                onSeek={(time) => setTimelineCurrentTime(time)}
                onOpenDrawer={(panelId) => setActiveDockPanel(panelId)}
                onAddCharacterRequest={() => setIsCharSelectorOpen(true)}
                voiceText={voiceText}
                voiceVoice={voiceVoice}
                cameraState={cameraState}
                onToggleCameraEnabled={() => setCameraState(prev => ({ ...prev, enabled: prev.enabled === false }))}
                onSelectCameraTrack={() => setCameraState(prev => ({ ...prev, showFrames: !prev.showFrames, enabled: true }))}
                showToast={showToast}
              />
            </div>
          </section>

          {/* 4. Right Properties Inspector Drawer */}
          <EditorInspector
            isOpen={isInspectorOpen}
            onToggleOpen={() => {
              setIsInspectorOpen(prev => {
                const next = !prev;
                if (next && typeof window !== 'undefined' && window.innerWidth <= 900) {
                  setActiveDockPanel(null);
                }
                return next;
              });
            }}
            character={selectedCharPreset}
            activeAnimation={selectedAnimation}
            actors={stageActors}
            activeActorId={resolvedActiveActorId}
            onSelectActor={(uid) => { setActiveActorId(uid); setActivePropId(null); setActiveTextId(null); }}
            onAddActorRequest={() => setIsCharSelectorOpen(true)}
            onDuplicateActor={handleDuplicateActor}
            onRemoveActor={handleRemoveActor}
            onUpdateActor={updateActorByUid}
            selectedAngle={studioCharAngle}
            onAngleChange={setStudioCharAngle}
            charScale={charScale}
            onCharScaleChange={setCharScale}
            isFlippedX={isFlippedX}
            onToggleFlipX={() => setIsFlippedX(!isFlippedX)}
            canvasCharX={canvasCharX}
            onCharXChange={setCanvasCharX}
            canvasCharY={canvasCharY}
            onCharYChange={setCanvasCharY}
            actorRotation={actorRotation}
            onActorRotationChange={setActorRotation}
            onCenterActor={() => updateActiveActor({ x: 50, y: 12, rotation: 0 })}
            playbackSpeed={playbackSpeed}
            onSpeedChange={setPlaybackSpeed}
            isLooping={isLooping}
            onToggleLoop={() => setIsLooping(!isLooping)}
            opacity={actorOpacity}
            onOpacityChange={setActorOpacity}
            dropShadow={actorDropShadow}
            onDropShadowChange={setActorDropShadow}
            onBringToFront={handleBringToFront}
            onSendToBack={handleSendToBack}
            propsList={stageProps}
            activePropId={activePropId}
            onSelectProp={(uid) => { setActivePropId(uid); setActiveTextId(null); }}
            onUpdateProp={updatePropByUid}
            onRemoveProp={handleRemoveStageProp}
            textOverlays={textOverlays}
            activeTextId={activeTextId}
            onSelectText={(id) => { setActiveTextId(id); setActivePropId(null); }}
            onUpdateTextOverlay={handleUpdateTextOverlay}
            onRemoveTextOverlay={handleRemoveTextOverlay}
            currentBg={currentBg}
            onChangeBg={() => setActiveDockPanel('assets')}
            bgOpacity={bgOpacity}
            onBgOpacityChange={setBgOpacity}
            bgBlur={bgBlur}
            onBgBlurChange={setBgBlur}
            bgFit={bgFit}
            onBgFitChange={setBgFit}
            showGrid={showGrid}
            onToggleGrid={() => setShowGrid(p => !p)}
            showSafeZones={showSafeZones}
            onToggleSafeZones={() => setShowSafeZones(p => !p)}
            snapToGrid={snapToGrid}
            onToggleSnapToGrid={() => setSnapToGrid(p => !p)}
            layerVisibility={layerVisibility}
            onToggleLayer={(key, val) => setLayerVisibility(prev => ({ ...prev, [key]: val }))}
            cameraState={cameraState}
            onCameraStateChange={setCameraState}
            onApplyCameraShot={handleApplyCameraShot}
            onApplyCameraAngle={handleApplyCameraAngle}
            onToggleMotionPath={handleToggleMotionPathForTarget}
            onApplyMotionPathPreset={handleApplyMotionPathPreset}
          />

        </div>
      )}

      {/* 2D Studio Character Selector Modal */}
      <CharacterSelector
        isOpen={isCharSelectorOpen}
        onClose={() => setIsCharSelectorOpen(false)}
        activeCharacter={selectedCharPreset}
        onSelectCharacter={handleSelectCharacter}
        actorsCount={stageActors.length}
      />

      {/* AutoDraft Video Export Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        projectTitle={scriptTitle}
        characterName={selectedCharPreset?.name || 'Actor'}
        animationName={selectedAnimation?.name || charAction}
        duration="5.0s"
        currentBg={currentBg}
        characterImage={selectedCharPreset?.image}
        selectedAnimation={selectedAnimation}
        scenes={storyboardChapters.flatMap(c => c.scenes)}
        onExportComplete={() => showToast('Export completed! Your video is ready to download.', 'success')}
      />

    </div>
  );
}
