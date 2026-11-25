import React, { useRef, useEffect, useState } from 'react';
import {
  FlipHorizontal,
  Move,
  RotateCcw,
  Film,
  Grid,
  Trash2,
  Play,
  Pause,
  Image as ImageIcon,
  Upload,
  User,
  Sparkles,
  Copy,
  Layers,
  Maximize2,
  Plus,
  Route,
  Camera
} from 'lucide-react';
import { getAutodraftAnimationThumbnail, getAnimationMotionType, AUTODRAFT_POSES } from '../../data/autodraftAnimations';
import SpineCanvasActor from './SpineCanvasActor';
import {
  evaluateMotionPath,
  evaluateCameraFrame,
  CAMERA_SHOT_PRESETS,
  CAMERA_ANGLE_PRESETS,
  DEFAULT_CAMERA_STATE,
  hasDedicatedFrontRig,
  getCharacterAngleTransform
} from '../../utils/sceneAnimationMath';

export default function CharacterPreview({
  character,
  activeAnimation,
  selectedAngle = 'side',
  // Multi-actor & Multi-prop support
  actors = null,
  activeActorId = null,
  onSelectActor,
  onUpdateActor,
  onDuplicateActor,
  onRemoveActor,
  propsList = null,
  activePropId = null,
  onSelectProp,
  onUpdateProp,
  activeTextId = null,
  onSelectText,
  onUpdateTextOverlay,
  // Stage & Backdrop settings
  currentBg,
  onSelectBg = () => {},
  bgOpacity = 100,
  bgBlur = 0,
  bgFit = 'cover',
  layerVisibility = { char: true, bg: true, props: true, text: true },
  showGrid: showGridProp,
  onToggleGrid,
  showSafeZones = false,
  onToggleSafeZones,
  snapToGrid = false,
  // Single active actor shortcut props
  charScale = 250,
  onScaleChange,
  isFlippedX = false,
  onToggleFlipX,
  canvasCharX = 50,
  onCharXChange,
  canvasCharY = 12,
  onCharYChange,
  actorRotation: actorRotationProp,
  onActorRotationChange,
  actorOpacity = 100,
  actorDropShadow = true,
  zoomLevel = 100,
  aspectRatio = '16:9',
  onResetPosition,
  isDraggingChar,
  setIsDraggingChar,
  isPlaying = true,
  onTogglePlay,
  playbackSpeed = 1.0,
  isLooping = true,
  currentTime = 0,
  // Official Canvas Prop fallback state
  currentProp,
  propScale = 90,
  onPropScaleChange,
  propX = 65,
  onPropXChange,
  propY = 15,
  onPropYChange,
  propFlippedX = false,
  onTogglePropFlipX,
  onRemoveProp,
  // Text Overlays
  textOverlays = [],
  onRemoveTextOverlay,
  // Clean Stage & Quick Actions
  onClearStage,
  onOpenCharacterSelector,
  onOpenAddCharacter,
  onOpenScenesDrawer,
  onLoadDemoScene,
  // Scene Camera & Motion Path
  cameraState = DEFAULT_CAMERA_STATE,
  onCameraStateChange,
  onApplyCameraShot,
  onApplyCameraAngle,
  isPathMode = false,
  onTogglePathMode,
  onToggleMotionPath,
  onApplyMotionPathPreset,
  onAngleChange
}) {
  const [localShowGrid, setLocalShowGrid] = useState(false);
  const showGrid = typeof showGridProp === 'boolean' ? showGridProp : localShowGrid;
  const handleToggleGrid = () => {
    if (onToggleGrid) onToggleGrid();
    else setLocalShowGrid(prev => !prev);
  };
  const [isResizingChar, setIsResizingChar] = useState(false);
  const [isDraggingProp, setIsDraggingProp] = useState(false);
  const [draggingTextId, setDraggingTextId] = useState(null);
  const [localActorRotation, setLocalActorRotation] = useState(0);
  const actorRotation = typeof actorRotationProp === 'number' ? actorRotationProp : localActorRotation;
  const setActorRotationValue = (val) => {
    if (onActorRotationChange) onActorRotationChange(val);
    else setLocalActorRotation(val);
  };
  const [isRotating, setIsRotating] = useState(false);
  const [isBackdropMenuOpen, setIsBackdropMenuOpen] = useState(false);
  const [isPathMenuOpen, setIsPathMenuOpen] = useState(false);
  const [isCameraMenuOpen, setIsCameraMenuOpen] = useState(false);
  const [isPickingPathDest, setIsPickingPathDest] = useState(false);
  const [draggingPathHandle, setDraggingPathHandle] = useState(null); // { targetType, targetUid, handle }
  const [draggingCamFrame, setDraggingCamFrame] = useState(null); // 'frameA' | 'frameB'
  const camDragStartRef = useRef({ mouseX: 0, mouseY: 0, initialX: 50, initialY: 50 });
  const fileInputRef = useRef(null);
  const stageRef = useRef(null);
  const dragTargetUidRef = useRef(null);
  const dragPropUidRef = useRef(null);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, initialX: canvasCharX, initialY: canvasCharY });
  const propDragStartRef = useRef({ mouseX: 0, mouseY: 0, initialX: propX, initialY: propY });
  const textDragStartRef = useRef({ id: null, mouseX: 0, mouseY: 0, initialX: 50, initialY: 20 });
  const resizeTargetUidRef = useRef(null);
  const resizeStartRef = useRef({ mouseY: 0, initialScale: charScale });
  const rotateTargetUidRef = useRef(null);
  const rotateStartRef = useRef({ initialAngle: 0, initialRotation: 0, centerX: 0, centerY: 0 });

  // Normalize single vs multi actor / prop lists seamlessly
  const stageActors = Array.isArray(actors)
    ? actors
    : character
    ? [{
        uid: 'primary-actor',
        character,
        animation: activeAnimation,
        angle: selectedAngle,
        scale: charScale,
        x: canvasCharX,
        y: canvasCharY,
        rotation: actorRotation,
        isFlippedX,
        opacity: actorOpacity,
        playbackSpeed,
        isLooping,
        dropShadow: actorDropShadow,
        visible: true,
        locked: false,
        zIndex: 10
      }]
    : [];

  const stageProps = Array.isArray(propsList)
    ? propsList
    : currentProp
    ? [{
        uid: 'primary-prop',
        prop: currentProp,
        scale: propScale,
        x: propX,
        y: propY,
        rotation: 0,
        flippedX: propFlippedX,
        opacity: 100,
        visible: true,
        locked: false,
        zIndex: 12
      }]
    : [];

  const activeActorObj = stageActors.find(a => a.uid === activeActorId) || stageActors[0] || null;
  const activeActorUid = activeActorObj?.uid || null;
  const activePropObj = stageProps.find(p => p.uid === activePropId) || null;
  const pathTargetType = activePropObj ? 'prop' : activeActorObj ? 'actor' : null;
  const pathTarget = activePropObj || activeActorObj || null;
  const liveCam = evaluateCameraFrame(cameraState, currentTime);

  const snapPct = (v) => (snapToGrid ? Math.round(v / 5) * 5 : Number(v.toFixed(1)));

  const patchTargetMotionPath = (targetType, targetUid, patch, syncStartPos = false) => {
    if (!targetUid) return;
    if (targetType === 'prop' && onUpdateProp && targetUid !== 'primary-prop') {
      onUpdateProp(targetUid, (pr) => {
        const base = pr.motionPath || {
          enabled: true,
          startX: pr.x ?? 50,
          startY: pr.y ?? 15,
          controlX: 50,
          controlY: pr.y ?? 15,
          endX: 75,
          endY: pr.y ?? 15,
          startTime: 0,
          duration: 3.5,
          easing: 'ease-in-out',
          autoOrient: true
        };
        const nextPath = { ...base, ...patch };
        return syncStartPos ? { motionPath: nextPath, x: nextPath.startX, y: nextPath.startY } : { motionPath: nextPath };
      });
    } else if (targetType === 'actor' && onUpdateActor && targetUid !== 'primary-actor') {
      onUpdateActor(targetUid, (act) => {
        const base = act.motionPath || {
          enabled: true,
          startX: act.x ?? 50,
          startY: act.y ?? 12,
          controlX: 50,
          controlY: act.y ?? 12,
          endX: 75,
          endY: act.y ?? 12,
          startTime: 0,
          duration: 3.5,
          easing: 'ease-in-out',
          autoOrient: true
        };
        const nextPath = { ...base, ...patch };
        return syncStartPos ? { motionPath: nextPath, x: nextPath.startX, y: nextPath.startY } : { motionPath: nextPath };
      });
    }
  };

  useEffect(() => {
    if (!draggingPathHandle) return;
    const handleMove = (e) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const xPct = snapPct(Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100)));
      const yPct = snapPct(Math.max(2, Math.min(84, ((rect.bottom - e.clientY) / rect.height) * 100)));
      if (draggingPathHandle.handle === 'start') {
        patchTargetMotionPath(draggingPathHandle.targetType, draggingPathHandle.targetUid, { startX: xPct, startY: yPct }, true);
      } else if (draggingPathHandle.handle === 'control') {
        patchTargetMotionPath(draggingPathHandle.targetType, draggingPathHandle.targetUid, { controlX: xPct, controlY: yPct });
      } else {
        patchTargetMotionPath(draggingPathHandle.targetType, draggingPathHandle.targetUid, { endX: xPct, endY: yPct });
      }
    };
    const handleUp = () => setDraggingPathHandle(null);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [draggingPathHandle, snapToGrid, onUpdateActor, onUpdateProp]);

  useEffect(() => {
    if (!draggingCamFrame || !onCameraStateChange) return;
    const handleMove = (e) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dxPct = ((e.clientX - camDragStartRef.current.mouseX) / rect.width) * 100;
      const dyPct = ((e.clientY - camDragStartRef.current.mouseY) / rect.height) * 100;
      const nextX = snapPct(Math.max(12, Math.min(88, camDragStartRef.current.initialX + dxPct)));
      const nextY = snapPct(Math.max(12, Math.min(88, camDragStartRef.current.initialY + dyPct)));
      onCameraStateChange(prev => ({
        ...prev,
        enabled: true,
        [draggingCamFrame]: { ...(prev?.[draggingCamFrame] || DEFAULT_CAMERA_STATE[draggingCamFrame]), x: nextX, y: nextY }
      }));
    };
    const handleUp = () => setDraggingCamFrame(null);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [draggingCamFrame, snapToGrid, onCameraStateChange]);

  const handleStageClickForPath = (e) => {
    if (!isPickingPathDest || !pathTarget || !stageRef.current) return;
    if (e.target.closest('button')) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const endX = snapPct(Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100)));
    const endY = snapPct(Math.max(2, Math.min(84, ((rect.bottom - e.clientY) / rect.height) * 100)));
    const sX = pathTarget.motionPath?.startX ?? pathTarget.x ?? 50;
    const sY = pathTarget.motionPath?.startY ?? pathTarget.y ?? 12;
    patchTargetMotionPath(pathTargetType, pathTarget.uid, {
      enabled: true,
      startX: sX,
      startY: sY,
      controlX: Number(((sX + endX) / 2).toFixed(1)),
      controlY: Number(((sY + endY) / 2).toFixed(1)),
      endX,
      endY
    });
    setIsPickingPathDest(false);
  };

  // 1. Mouse Dragging for 2D Character Positioning
  const handleMouseDown = (e, actor) => {
    if (e.target.closest('button') || e.target.closest('.resize-handle')) return;
    if (onSelectActor && actor?.uid) onSelectActor(actor.uid);
    if (actor?.locked) return;
    e.preventDefault();
    e.stopPropagation();
    dragTargetUidRef.current = actor?.uid || activeActorUid;
    if (setIsDraggingChar) setIsDraggingChar(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialX: actor?.x ?? canvasCharX,
      initialY: actor?.y ?? canvasCharY
    };
  };

  useEffect(() => {
    if (!isDraggingChar) return;

    const handleMouseMove = (e) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dxPercent = ((e.clientX - dragStartRef.current.mouseX) / rect.width) * 100;
      const dyPercent = ((dragStartRef.current.mouseY - e.clientY) / rect.height) * 100;

      const newX = snapPct(Math.max(4, Math.min(96, dragStartRef.current.initialX + dxPercent)));
      const newY = snapPct(Math.max(0, Math.min(78, dragStartRef.current.initialY + dyPercent)));

      const uid = dragTargetUidRef.current;
      if (onUpdateActor && uid && uid !== 'primary-actor') {
        onUpdateActor(uid, { x: newX, y: newY });
      } else {
        if (onCharXChange) onCharXChange(newX);
        if (onCharYChange) onCharYChange(newY);
      }
    };

    const handleMouseUp = () => {
      if (setIsDraggingChar) setIsDraggingChar(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingChar, snapToGrid, onUpdateActor, onCharXChange, onCharYChange, setIsDraggingChar]);

  // 1b. Mouse Dragging for 2D Canvas Prop Positioning
  const handlePropMouseDown = (e, propItem) => {
    if (e.target.closest('button')) return;
    if (onSelectProp && propItem?.uid) onSelectProp(propItem.uid);
    if (propItem?.locked) return;
    e.preventDefault();
    e.stopPropagation();
    dragPropUidRef.current = propItem?.uid || 'primary-prop';
    setIsDraggingProp(true);
    propDragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialX: propItem?.x ?? propX,
      initialY: propItem?.y ?? propY
    };
  };

  useEffect(() => {
    if (!isDraggingProp) return;

    const handleMouseMove = (e) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dxPercent = ((e.clientX - propDragStartRef.current.mouseX) / rect.width) * 100;
      const dyPercent = ((propDragStartRef.current.mouseY - e.clientY) / rect.height) * 100;

      const newX = snapPct(Math.max(5, Math.min(95, propDragStartRef.current.initialX + dxPercent)));
      const newY = snapPct(Math.max(0, Math.min(85, propDragStartRef.current.initialY + dyPercent)));

      const uid = dragPropUidRef.current;
      if (onUpdateProp && uid && uid !== 'primary-prop') {
        onUpdateProp(uid, { x: newX, y: newY });
      } else {
        if (onPropXChange) onPropXChange(newX);
        if (onPropYChange) onPropYChange(newY);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingProp(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingProp, snapToGrid, onUpdateProp, onPropXChange, onPropYChange]);

  // 1c. Text overlay dragging
  const handleTextMouseDown = (e, item) => {
    if (e.target.closest('button')) return;
    if (onSelectText) onSelectText(item.id);
    if (!onUpdateTextOverlay) return;
    e.preventDefault();
    e.stopPropagation();
    setDraggingTextId(item.id);
    textDragStartRef.current = {
      id: item.id,
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialX: item.x ?? 50,
      initialY: item.y ?? 20
    };
  };

  useEffect(() => {
    if (!draggingTextId) return;
    const handleMove = (e) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dxPct = ((e.clientX - textDragStartRef.current.mouseX) / rect.width) * 100;
      const dyPct = ((e.clientY - textDragStartRef.current.mouseY) / rect.height) * 100;
      const newX = snapPct(Math.max(6, Math.min(94, textDragStartRef.current.initialX + dxPct)));
      const newY = snapPct(Math.max(6, Math.min(92, textDragStartRef.current.initialY + dyPct)));
      if (onUpdateTextOverlay) onUpdateTextOverlay(textDragStartRef.current.id, { x: newX, y: newY });
    };
    const handleUp = () => setDraggingTextId(null);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [draggingTextId, snapToGrid, onUpdateTextOverlay]);

  // 2. Corner Handle Dragging for Character Scaling
  const handleResizeMouseDown = (e, actor) => {
    e.stopPropagation();
    e.preventDefault();
    if (actor?.locked) return;
    setIsResizingChar(true);
    resizeTargetUidRef.current = actor?.uid || activeActorUid;
    resizeStartRef.current = {
      mouseY: e.clientY,
      initialScale: actor?.scale ?? charScale
    };
  };

  useEffect(() => {
    if (!isResizingChar) return;

    const handleResizeMove = (e) => {
      const dy = resizeStartRef.current.mouseY - e.clientY;
      const newScale = Math.round(Math.max(80, Math.min(500, resizeStartRef.current.initialScale + dy * 1.5)));
      const uid = resizeTargetUidRef.current;
      if (onUpdateActor && uid && uid !== 'primary-actor') {
        onUpdateActor(uid, { scale: newScale });
      } else if (onScaleChange) {
        onScaleChange(newScale);
      }
    };

    const handleResizeUp = () => {
      setIsResizingChar(false);
    };

    window.addEventListener('mousemove', handleResizeMove);
    window.addEventListener('mouseup', handleResizeUp);
    return () => {
      window.removeEventListener('mousemove', handleResizeMove);
      window.removeEventListener('mouseup', handleResizeUp);
    };
  }, [isResizingChar, onUpdateActor, onScaleChange]);

  // 3. Top Rotation Lollipop Handle Dragging
  const handleRotateMouseDown = (e, actor) => {
    e.stopPropagation();
    e.preventDefault();
    if (actor?.locked) return;
    setIsRotating(true);
    rotateTargetUidRef.current = actor?.uid || activeActorUid;
    const box = e.currentTarget.closest('.transformer-box') || e.currentTarget.parentElement;
    const rect = box.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(e.clientY - cy, e.clientX - cx);
    const deg = rad * (180 / Math.PI);
    rotateStartRef.current = {
      initialAngle: deg,
      initialRotation: actor?.rotation ?? actorRotation,
      centerX: cx,
      centerY: cy
    };
  };

  useEffect(() => {
    if (!isRotating) return;

    const handleRotateMove = (e) => {
      const cx = rotateStartRef.current.centerX;
      const cy = rotateStartRef.current.centerY;
      const rad = Math.atan2(e.clientY - cy, e.clientX - cx);
      let deg = rad * (180 / Math.PI);
      const delta = deg - rotateStartRef.current.initialAngle;
      let newRot = Math.round(rotateStartRef.current.initialRotation + delta);
      if (Math.abs(newRot) < 5) newRot = 0; // snap to 0
      const uid = rotateTargetUidRef.current;
      if (onUpdateActor && uid && uid !== 'primary-actor') {
        onUpdateActor(uid, { rotation: newRot });
      } else {
        setActorRotationValue(newRot);
      }
    };

    const handleRotateUp = () => {
      setIsRotating(false);
    };

    window.addEventListener('mousemove', handleRotateMove);
    window.addEventListener('mouseup', handleRotateUp);
    return () => {
      window.removeEventListener('mousemove', handleRotateMove);
      window.removeEventListener('mouseup', handleRotateUp);
    };
  }, [isRotating, actorRotation, onUpdateActor]);

  const animTitle = typeof activeAnimation === 'string' ? activeAnimation : (activeAnimation?.id || activeAnimation?.name || 'Idle');
  const [motionPreviewMode, setMotionPreviewMode] = useState('auto'); // 'auto' (Spine 2D Rig) | 'action_gif'
  const [stageDims, setStageDims] = useState({ width: 800, height: 450 });

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateDims = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageDims({ width: rect.width, height: rect.height });
      }
    };
    updateDims();
    const ro = new ResizeObserver(updateDims);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspectRatio]);

  const effectiveCharScale = stageDims.height > 0 && stageDims.height < 280
    ? Math.max(92, Math.round(Math.min(charScale, stageDims.height * 0.72)))
    : charScale;

  // Determine image source based on selected view angle with safe fallbacks
  const getActorImage = () => {
    if (!character) return '';
    const isPlayingAction = isPlaying && animTitle && animTitle.toLowerCase() !== 'idle';
    const shouldUseGif = motionPreviewMode === 'action_gif' && isPlayingAction;

    if (shouldUseGif) {
      const gifUrl = getAutodraftAnimationThumbnail(animTitle, selectedAngle);
      if (gifUrl) return gifUrl;
    }

    if (selectedAngle === 'front' && character.frontAvatar && !character.frontAvatar.includes('_Front/Idle.png')) {
      return character.frontAvatar;
    }
    return character.avatar || character.sideAvatar || `https://assets.autodraft.kr/canvas-animations/characters/${character.baseId || character.id || 'deepak'}/Idle.png`;
  };

  // Derive dynamic fallback motion styling only when not using live Spine 2D WebGL
  const getLiveMotionStyle = () => {
    return {};
    if (!isPlaying || !character) return {};
    const speedSec = (activeAnimation?.durationSec ? activeAnimation.durationSec / 2 : 1.0) / playbackSpeed;
    const motion = activeAnimation?.motionType || getAnimationMotionType(animTitle);

    switch (motion) {
      case 'walk':
        return { animation: `characterWalkMotion ${speedSec}s ease-in-out infinite alternate` };
      case 'run':
        return { animation: `characterRunMotion ${speedSec * 0.7}s ease-in-out infinite alternate` };
      case 'talking':
        return { animation: `characterTalkMotion ${speedSec * 0.8}s ease-in-out infinite alternate` };
      case 'dance':
        return { animation: `characterDanceMotion ${speedSec}s ease-in-out infinite alternate` };
      case 'combat':
        return { animation: `characterCombatMotion ${speedSec * 0.8}s cubic-bezier(0.36, 0.07, 0.19, 0.97) infinite alternate` };
      case 'action_loop':
        return { animation: `characterActionMotion ${speedSec}s ease-in-out infinite alternate` };
      case 'emotion':
        return { animation: `characterEmotionMotion ${speedSec}s ease-in-out infinite alternate` };
      default: // idle
        return { animation: `characterBreatheMotion ${speedSec * 1.5}s ease-in-out infinite alternate` };
    }
  };

  // Responsive stage frame dimensions based on chosen aspect ratio
  const getStageFrameStyles = () => {
    let ratioVal = '16/9';
    let maxW = '880px';
    if (aspectRatio === '9:16') {
      ratioVal = '9/16';
      maxW = '380px';
    } else if (aspectRatio === '1:1') {
      ratioVal = '1/1';
      maxW = '560px';
    }

    return {
      aspectRatio: ratioVal,
      maxWidth: maxW,
      maxHeight: '100%',
      width: '100%'
    };
  };

  const handleCenter = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (onUpdateActor && activeActorUid && activeActorUid !== 'primary-actor') {
      onUpdateActor(activeActorUid, { x: 50, y: 12, rotation: 0 });
    } else {
      setActorRotationValue(0);
      if (onResetPosition) {
        onResetPosition();
      } else {
        if (onCharXChange) onCharXChange(50);
        if (onCharYChange) onCharYChange(12);
      }
    }
  };

  // Keyboard Shortcuts (Space: Play/Pause, G: Grid, F: Flip, R: Center, Delete/Backspace: Remove Active Item)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (onTogglePlay) onTogglePlay();
      } else if (e.key === 'g' || e.key === 'G') {
        handleToggleGrid();
      } else if (e.key === 'f' || e.key === 'F') {
        if (onToggleFlipX) onToggleFlipX();
      } else if (e.key === 'r' || e.key === 'R') {
        handleCenter();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (activePropId && onRemoveProp) {
          onRemoveProp(activePropId);
        } else if (currentProp && onRemoveProp) {
          onRemoveProp();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTogglePlay, onToggleFlipX, currentProp, activePropId, onRemoveProp, activeActorUid]);

  return (
    <div style={{
      flex: 1,
      minHeight: 0,
      minWidth: 0,
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      position: 'relative',
      overflow: 'hidden',
      boxSizing: 'border-box'
    }}>
      {/* CSS Keyframes injected for procedural skeletal animation simulation */}
      <style>{`
        @keyframes characterBreatheMotion {
          0% { transform: translateY(0px) scale(1, 1); }
          100% { transform: translateY(-4px) scale(1.015, 1.02); }
        }
        @keyframes characterWalkMotion {
          0% { transform: translateY(0px) rotate(-1.5deg); }
          50% { transform: translateY(-10px) rotate(0deg); }
          100% { transform: translateY(0px) rotate(1.5deg); }
        }
        @keyframes characterRunMotion {
          0% { transform: translateY(2px) rotate(-3.5deg); }
          50% { transform: translateY(-16px) rotate(1deg); }
          100% { transform: translateY(2px) rotate(3.5deg); }
        }
        @keyframes characterTalkMotion {
          0% { transform: translateY(0px) scale(1, 1); }
          30% { transform: translateY(-3px) scale(1.01, 1.02); }
          70% { transform: translateY(-1px) scale(0.99, 0.99); }
          100% { transform: translateY(0px) scale(1, 1); }
        }
        @keyframes characterDanceMotion {
          0% { transform: translateY(0px) rotate(-4deg) scale(0.98, 1.02); }
          50% { transform: translateY(-14px) rotate(0deg) scale(1.02, 0.98); }
          100% { transform: translateY(0px) rotate(4deg) scale(0.98, 1.02); }
        }
        @keyframes characterCombatMotion {
          0% { transform: translateY(0px) scale(1, 1); }
          30% { transform: translateY(-6px) translateX(8px) scale(1.05, 1); }
          70% { transform: translateY(2px) translateX(-4px) scale(0.98, 1); }
          100% { transform: translateY(0px) translateX(0px) scale(1, 1); }
        }
        @keyframes characterActionMotion {
          0% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-8px) rotate(1deg); }
          100% { transform: translateY(0px) rotate(-2deg); }
        }
        @keyframes characterEmotionMotion {
          0% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-6px) scale(1.03); }
          100% { transform: translateY(0px) scale(1); }
        }
        @media (max-width: 640px) {
          .atd-stage-left-badge {
            display: none !important;
          }
          .atd-stage-top-controls {
            top: 8px !important;
            left: 6px !important;
            right: 6px !important;
            gap: 4px !important;
            justify-content: flex-end !important;
            flex-wrap: wrap !important;
          }
          .atd-stage-top-controls button {
            padding: 4px 6px !important;
            font-size: 0.62rem !important;
            white-space: nowrap !important;
            flex-shrink: 0 !important;
          }
          .atd-stage-top-controls button > span {
            display: none !important;
          }
          .atd-actor-pill {
            display: none !important;
          }
        }
      `}</style>

      {/* Main 16:9 / 9:16 / 1:1 Stage Container */}
      <div
        ref={stageRef}
        onClick={handleStageClickForPath}
        style={{
          position: 'relative',
          ...getStageFrameStyles(),
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.08)',
          backgroundColor: '#000',
          userSelect: 'none',
          cursor: isPickingPathDest ? 'crosshair' : 'default',
          transform: `scale(${zoomLevel / 100})`,
          transformOrigin: 'center center',
          transition: isDraggingChar || isResizingChar || draggingPathHandle || draggingCamFrame ? 'none' : 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.25s ease'
        }}
      >
        {/* Scene Camera Viewport Transform Wrapper (Pan, Zoom, Pitch, Dutch Tilt A -> B) */}
        <div
          data-camera-viewport="true"
          style={{
            position: 'absolute',
            inset: 0,
            transform: (cameraState?.enabled !== false && cameraState?.previewLive !== false && !cameraState?.showFrames) ? liveCam.cssTransform : 'none',
            transformOrigin: 'center center',
            transition: (isPlaying || isDraggingChar || isDraggingProp || draggingPathHandle || draggingCamFrame) ? 'none' : 'transform 0.14s ease-out',
            pointerEvents: 'auto'
          }}
        >
        {/* Realistic Stage Background Layer (Respects visibility, opacity, blur & fit) */}
        {layerVisibility?.bg === false ? (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#0e1015' }} />
        ) : (!currentBg || currentBg === 'transparent' || currentBg === 'studio' || currentBg === 'grid' || currentBg === 'none') ? (
          /* Realistic Transparent Alpha Animation Checkerboard */
          <div style={{
            width: '100%',
            height: '100%',
            opacity: bgOpacity / 100,
            backgroundColor: '#121316',
            backgroundImage: `
              linear-gradient(45deg, rgba(255, 255, 255, 0.035) 25%, transparent 25%),
              linear-gradient(-45deg, rgba(255, 255, 255, 0.035) 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.035) 75%),
              linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.035) 75%)
            `,
            backgroundSize: '24px 24px',
            backgroundPosition: '0 0, 0 12px, 12px -12px, -12px 0px',
            position: 'relative'
          }} />
        ) : (typeof currentBg === 'string' && (currentBg.startsWith('#') || currentBg.startsWith('rgb') || currentBg.startsWith('linear-gradient'))) ? (
          /* Solid Color or Gradient Backdrop (e.g. Green Screen) */
          <div style={{
            width: '100%',
            height: '100%',
            background: currentBg,
            opacity: bgOpacity / 100,
            position: 'relative'
          }} />
        ) : (
          /* Realistic Scenic Image Plate with Ambient Ground Lighting */
          <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', opacity: bgOpacity / 100 }}>
            <img
              src={currentBg}
              alt="Realistic Stage Background"
              style={{
                width: '100%',
                height: '100%',
                objectFit: bgFit === 'contain' ? 'contain' : 'cover',
                filter: bgBlur > 0 ? `blur(${bgBlur}px)` : 'none',
                transform: bgBlur > 0 ? 'scale(1.04)' : 'none',
                display: 'block'
              }}
            />
            {/* Ambient Ground Lighting & Depth */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.05) 30%, transparent 60%)',
              pointerEvents: 'none'
            }} />
          </div>
        )}

        {/* Multi-Character Stage Layer (Independent Spine 2D Actors with Motion Path Interpolation) */}
        {stageActors.length > 0 ? (
          layerVisibility?.char !== false && [...stageActors].sort((a, b) => (a.zIndex ?? 10) - (b.zIndex ?? 10)).map((actor) => {
            if (actor.visible === false || !actor.character) return null;
            const isActive = actor.uid === activeActorUid;
            const actAnimTitle = typeof actor.animation === 'string'
              ? actor.animation
              : (actor.animation?.id || actor.animation?.name || 'Idle');
            const actScale = stageDims.height > 0 && stageDims.height < 280
              ? Math.max(92, Math.round(Math.min(actor.scale ?? 250, stageDims.height * 0.72)))
              : (actor.scale ?? 250);
            const pathEval = evaluateMotionPath(actor.motionPath, currentTime, actor.x ?? 50, actor.y ?? 12);
            const actX = pathEval.active ? pathEval.x : (actor.x ?? 50);
            const actY = pathEval.active ? pathEval.y : (actor.y ?? 12);
            const actRot = actor.rotation ?? 0;
            const actFlip = pathEval.shouldFlipLeft !== null ? pathEval.shouldFlipLeft : Boolean(actor.isFlippedX);
            const actOpacity = actor.opacity ?? 100;
            const actShadow = actor.dropShadow !== false;
            const actSpeed = actor.playbackSpeed ?? 1.0;
            const actLoop = actor.isLooping !== false;
            const actAngle = actor.angle || 'side';
            const angleCss3D = getCharacterAngleTransform(actAngle, hasDedicatedFrontRig(actor.character));

            const getPerActorImage = () => {
              const charObj = actor.character;
              const isPlayingAction = isPlaying && actAnimTitle && actAnimTitle.toLowerCase() !== 'idle';
              const shouldUseGif = motionPreviewMode === 'action_gif' && isPlayingAction;
              if (shouldUseGif) {
                const gifUrl = getAutodraftAnimationThumbnail(actAnimTitle, actAngle);
                if (gifUrl) return gifUrl;
              }
              if (actAngle === 'front' && charObj.frontAvatar && !charObj.frontAvatar.includes('_Front/Idle.png')) {
                return charObj.frontAvatar;
              }
              return charObj.avatar || charObj.sideAvatar || `https://assets.autodraft.kr/canvas-animations/characters/${charObj.baseId || charObj.id || 'deepak'}/Idle.png`;
            };

            return (
              <React.Fragment key={actor.uid}>
                {/* Realistic Ground Contact Shadow under Actor */}
                {actShadow && (
                  <div style={{
                    position: 'absolute',
                    bottom: `calc(${actY}% - 6px)`,
                    left: `${actX}%`,
                    transform: 'translateX(-50%)',
                    width: `${actScale * 0.58}px`,
                    height: `${Math.max(12, actScale * 0.08)}px`,
                    borderRadius: '50%',
                    background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.25) 45%, transparent 75%)',
                    filter: 'blur(3px)',
                    pointerEvents: 'none',
                    zIndex: Math.max(1, (actor.zIndex ?? 10) - 2),
                    transition: isDraggingChar ? 'none' : 'bottom 0.1s ease, left 0.1s ease'
                  }} />
                )}

                {/* Actor Container with Transform Bounding Box & 2D Drag Gizmo */}
                <div
                  className="transformer-box"
                  onMouseDown={(e) => handleMouseDown(e, actor)}
                  style={{
                    position: 'absolute',
                    bottom: `${actY}%`,
                    left: `${actX}%`,
                    transform: `translateX(-50%) rotate(${actRot}deg)${angleCss3D} ${actFlip ? 'scaleX(-1)' : 'scaleX(1)'}`,
                    transformOrigin: 'bottom center',
                    cursor: actor.locked ? 'not-allowed' : isDraggingChar ? 'grabbing' : 'grab',
                    filter: actShadow ? 'drop-shadow(0 14px 28px rgba(0,0,0,0.65))' : 'none',
                    opacity: actOpacity / 100,
                    transition: isDraggingChar || isRotating || isResizingChar || pathEval.active ? 'none' : 'bottom 0.1s ease, left 0.1s ease, transform 0.1s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    zIndex: isActive ? Math.max(11, actor.zIndex ?? 10) : (actor.zIndex ?? 10)
                  }}
                >
                  <div style={{
                    position: 'relative',
                    border: (!isPlaying && isActive) ? '2px solid #38bdf8' : (stageActors.length > 1 && isActive && !isDraggingChar) ? '1px dashed rgba(56, 189, 248, 0.45)' : 'none',
                    borderRadius: '4px',
                    padding: '4px',
                    backgroundColor: (!isPlaying && isActive) ? 'rgba(56, 189, 248, 0.03)' : 'transparent'
                  }}>
                    {/* Corner Scale & Rotation Handles (Visible on active actor when paused) */}
                    {!isPlaying && isActive && !actor.locked && (
                      <>
                        <div className="resize-handle" onMouseDown={(e) => handleResizeMouseDown(e, actor)} title="Drag to resize character" style={{ position: 'absolute', top: '-6px', left: '-6px', width: '10px', height: '10px', backgroundColor: '#fff', border: '1.5px solid #0284c7', borderRadius: '2px', cursor: 'nwse-resize', zIndex: 20 }} />
                        <div className="resize-handle" onMouseDown={(e) => handleResizeMouseDown(e, actor)} title="Drag to resize character" style={{ position: 'absolute', top: '-6px', right: '-6px', width: '10px', height: '10px', backgroundColor: '#fff', border: '1.5px solid #0284c7', borderRadius: '2px', cursor: 'nesw-resize', zIndex: 20 }} />
                        <div className="resize-handle" onMouseDown={(e) => handleResizeMouseDown(e, actor)} title="Drag to resize character" style={{ position: 'absolute', bottom: '-6px', left: '-6px', width: '10px', height: '10px', backgroundColor: '#fff', border: '1.5px solid #0284c7', borderRadius: '2px', cursor: 'nesw-resize', zIndex: 20 }} />
                        <div className="resize-handle" onMouseDown={(e) => handleResizeMouseDown(e, actor)} title="Drag to resize character" style={{ position: 'absolute', bottom: '-6px', right: '-6px', width: '10px', height: '10px', backgroundColor: '#fff', border: '1.5px solid #0284c7', borderRadius: '2px', cursor: 'nwse-resize', zIndex: 20 }} />

                        {/* Top Rotation Stem Handle */}
                        <div
                          onMouseDown={(e) => handleRotateMouseDown(e, actor)}
                          title="Drag to rotate character"
                          style={{
                            position: 'absolute',
                            top: '-24px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '2px',
                            height: '24px',
                            backgroundColor: '#38bdf8',
                            cursor: isRotating ? 'grabbing' : 'grab',
                            zIndex: 20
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
                      </>
                    )}

                    {/* Live Spine 2D Rigged Character Actor (or Action GIF when toggled) */}
                    {motionPreviewMode === 'action_gif' ? (
                      <div>
                        <img
                          key={`${actor.character.id || actor.character.baseId}-${actAngle}-gif`}
                          src={getPerActorImage()}
                          alt={actor.character.name}
                          style={{
                            height: `${actScale}px`,
                            objectFit: 'contain',
                            pointerEvents: 'none',
                            userSelect: 'none',
                            display: 'block'
                          }}
                          onError={(e) => {
                            const fallback = actor.character.avatar || actor.character.sideAvatar || `https://assets.autodraft.kr/canvas-animations/characters/${actor.character.baseId || 'deepak'}/Idle.png`;
                            if (e.target.src !== fallback) {
                              e.target.src = fallback;
                            }
                          }}
                        />
                      </div>
                    ) : (
                      <SpineCanvasActor
                        character={actor.character}
                        animation={actAnimTitle}
                        angle={actAngle}
                        isPlaying={isPlaying}
                        playbackSpeed={actSpeed}
                        isLooping={actLoop}
                        scrubTime={!isPlaying ? currentTime : null}
                        height={actScale}
                      />
                    )}
                  </div>

                  {/* Floating Quick Action Pill above Active Actor */}
                  {isActive && (
                    <div className="atd-actor-pill" style={{
                      position: 'absolute',
                      top: '-42px',
                      left: '50%',
                      transform: `translateX(-50%) ${actFlip ? 'scaleX(-1)' : 'scaleX(1)'}`,
                      backgroundColor: 'rgba(17, 18, 21, 0.94)',
                      border: '1px solid rgba(255, 255, 255, 0.16)',
                      padding: '4px 10px',
                      borderRadius: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      backdropFilter: 'blur(10px)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
                      zIndex: 15,
                      whiteSpace: 'nowrap'
                    }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#60a5fa', paddingRight: '6px', borderRight: '1px solid rgba(255,255,255,0.1)' }}>
                        {actor.character.name}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onUpdateActor && actor.uid !== 'primary-actor') onUpdateActor(actor.uid, { isFlippedX: !actFlip });
                          else if (onToggleFlipX) onToggleFlipX();
                        }}
                        title="Flip Actor (Flip X)"
                        style={{ background: 'none', border: 'none', color: actFlip ? '#60a5fa' : 'rgba(255,255,255,0.7)', cursor: 'pointer', padding: '2px', display: 'flex' }}
                      >
                        <FlipHorizontal size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={handleCenter}
                        title="Center Actor"
                        style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', padding: '2px', display: 'flex' }}
                      >
                        <Move size={13} />
                      </button>
                      {onToggleMotionPath && actor.uid !== 'primary-actor' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleMotionPath('actor', actor.uid);
                          }}
                          title="Animate along Motion Path (A → B)"
                          style={{
                            background: actor.motionPath?.enabled ? 'rgba(245, 158, 11, 0.25)' : 'none',
                            border: 'none',
                            borderRadius: '4px',
                            color: actor.motionPath?.enabled ? '#fbbf24' : 'rgba(255,255,255,0.72)',
                            cursor: 'pointer',
                            padding: '2px 4px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px',
                            fontSize: '0.62rem',
                            fontWeight: 700
                          }}
                        >
                          <Route size={11} />
                          <span>Path</span>
                        </button>
                      )}
                      {onAngleChange && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const idx = AUTODRAFT_POSES.findIndex(p => p.pose === actAngle);
                            const nextPose = AUTODRAFT_POSES[(idx + 1) % AUTODRAFT_POSES.length].pose;
                            onAngleChange(nextPose);
                          }}
                          title="Cycle Character Camera Angle"
                          style={{
                            background: 'rgba(56, 189, 248, 0.14)',
                            border: '1px solid rgba(56, 189, 248, 0.35)',
                            borderRadius: '5px',
                            color: '#7dd3fc',
                            cursor: 'pointer',
                            padding: '1px 5px',
                            fontSize: '0.6rem',
                            fontWeight: 800
                          }}
                        >
                          {AUTODRAFT_POSES.find(p => p.pose === actAngle)?.label || 'SIDE'}
                        </button>
                      )}
                      {onDuplicateActor && actor.uid !== 'primary-actor' && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onDuplicateActor(actor.uid); }}
                          title="Duplicate Actor"
                          style={{ background: 'none', border: 'none', color: '#34d399', cursor: 'pointer', padding: '2px', display: 'flex' }}
                        >
                          <Copy size={12} />
                        </button>
                      )}
                      {onRemoveActor && actor.uid !== 'primary-actor' && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); onRemoveActor(actor.uid); }}
                          title="Remove Actor from Stage"
                          style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '2px', display: 'flex' }}
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                      <span style={{ fontSize: '0.68rem', color: '#4ade80', fontWeight: 700, paddingLeft: '6px', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
                        {actor.animation?.name || actAnimTitle || 'Idle'}
                      </span>
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })
        ) : (
          /* Empty Canvas Stage: Clean, Professional Setup */
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            pointerEvents: 'auto',
            zIndex: 12
          }}>
            {/* Resolution & Stage Status Badge */}
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              backgroundColor: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(12px)',
              borderRadius: '8px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '11px',
              fontWeight: '600',
              color: '#9ca3af',
              letterSpacing: '0.04em'
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
              STAGE READY • {aspectRatio === '9:16' ? '1080×1920 (9:16)' : '1920×1080 (16:9)'}
            </div>

            {/* Center Action Card */}
            <div style={{
              maxWidth: '430px',
              width: '100%',
              backgroundColor: 'rgba(16, 17, 22, 0.88)',
              backdropFilter: 'blur(24px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '16px',
              padding: '32px 24px',
              textAlign: 'center',
              boxShadow: '0 24px 50px rgba(0, 0, 0, 0.75)'
            }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(56, 189, 248, 0.25) 100%)',
                border: '1px solid rgba(99, 102, 241, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
                color: '#818cf8',
                boxShadow: '0 0 24px rgba(99, 102, 241, 0.2)'
              }}>
                <Sparkles size={28} />
              </div>

              <h3 style={{
                fontSize: '19px',
                fontWeight: '700',
                fontFamily: 'Outfit, sans-serif',
                color: '#ffffff',
                marginBottom: '8px'
              }}>
                Clean Studio Stage
              </h3>

              <p style={{
                fontSize: '13px',
                color: '#9ca3af',
                lineHeight: '1.5',
                marginBottom: '22px'
              }}>
                Your stage is clean and ready. Add an animated character or set a background plate to begin.
              </p>

              <div style={{
                display: 'flex',
                gap: '10px',
                justifyContent: 'center',
                flexWrap: 'wrap'
              }}>
                {onOpenCharacterSelector && (
                  <button
                    type="button"
                    onClick={onOpenCharacterSelector}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#4285F4',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '9px 16px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      boxShadow: '0 4px 14px rgba(66, 133, 244, 0.35)'
                    }}
                  >
                    <User size={15} />
                    Add Character
                  </button>
                )}

                {onOpenScenesDrawer && (
                  <button
                    type="button"
                    onClick={onOpenScenesDrawer}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#232733',
                      color: '#e5e7eb',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: '8px',
                      padding: '9px 16px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    <ImageIcon size={15} />
                    Add Background
                  </button>
                )}

                {onLoadDemoScene && (
                  <button
                    type="button"
                    onClick={onLoadDemoScene}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: 'transparent',
                      color: '#9ca3af',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      padding: '9px 14px',
                      fontSize: '12px',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }}
                  >
                    <Film size={14} />
                    Load Demo
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Multi-Prop Layer on Canvas Stage (with Motion Path Interpolation) */}
        {layerVisibility?.props !== false && stageProps.map((propItem) => {
          if (propItem.visible === false || !propItem.prop) return null;
          const isPropActive = propItem.uid === activePropId || stageProps.length === 1;
          const pEval = evaluateMotionPath(propItem.motionPath, currentTime, propItem.x ?? 65, propItem.y ?? 15);
          const pX = pEval.active ? pEval.x : (propItem.x ?? 65);
          const pY = pEval.active ? pEval.y : (propItem.y ?? 15);
          const pFlip = pEval.shouldFlipLeft !== null ? pEval.shouldFlipLeft : Boolean(propItem.flippedX);
          return (
            <div
              key={propItem.uid}
              onMouseDown={(e) => handlePropMouseDown(e, propItem)}
              style={{
                position: 'absolute',
                bottom: `${pY}%`,
                left: `${pX}%`,
                transform: `translateX(-50%) rotate(${propItem.rotation ?? 0}deg) ${pFlip ? 'scaleX(-1)' : 'scaleX(1)'}`,
                transformOrigin: 'bottom center',
                cursor: propItem.locked ? 'not-allowed' : isDraggingProp ? 'grabbing' : 'grab',
                filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.6))',
                opacity: (propItem.opacity ?? 100) / 100,
                zIndex: propItem.zIndex ?? 12,
                userSelect: 'none'
              }}
            >
              <div style={{
                position: 'relative',
                border: isPropActive ? '1.5px dashed rgba(236, 72, 153, 0.75)' : '1px dashed transparent',
                padding: '4px',
                borderRadius: '4px'
              }}>
                <img
                  src={propItem.prop.url || propItem.prop.thumbnail || propItem.prop.image}
                  alt={propItem.prop.name}
                  style={{
                    height: `${propItem.scale ?? 90}px`,
                    objectFit: 'contain',
                    display: 'block',
                    pointerEvents: 'none'
                  }}
                />
                {isPropActive && (
                  <div style={{
                    position: 'absolute',
                    top: '-32px',
                    left: '50%',
                    transform: `translateX(-50%) ${propItem.flippedX ? 'scaleX(-1)' : 'scaleX(1)'}`,
                    backgroundColor: 'rgba(17, 18, 21, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                  }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#f472b6' }}>
                      {propItem.prop.name}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onUpdateProp && propItem.uid !== 'primary-prop') onUpdateProp(propItem.uid, { flippedX: !propItem.flippedX });
                        else if (onTogglePropFlipX) onTogglePropFlipX();
                      }}
                      title="Flip Prop (Flip X)"
                      style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '1px', display: 'flex' }}
                    >
                      <FlipHorizontal size={11} />
                    </button>
                    {onToggleMotionPath && propItem.uid !== 'primary-prop' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleMotionPath('prop', propItem.uid);
                        }}
                        title="Animate Prop along Path"
                        style={{ background: 'none', border: 'none', color: propItem.motionPath?.enabled ? '#fbbf24' : '#cbd5e1', cursor: 'pointer', padding: '1px', display: 'flex' }}
                      >
                        <Route size={11} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onRemoveProp) onRemoveProp(propItem.uid);
                      }}
                      title="Remove Prop from Canvas"
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '1px', display: 'flex' }}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Draggable Text Overlays Layer */}
        {layerVisibility?.text !== false && textOverlays && textOverlays.map((item) => {
          if (item.visible === false) return null;
          const isTxtActive = item.id === activeTextId;
          return (
            <div
              key={item.id}
              onMouseDown={(e) => handleTextMouseDown(e, item)}
              style={{
                position: 'absolute',
                top: `${item.y}%`,
                left: `${item.x}%`,
                transform: 'translate(-50%, -50%)',
                color: item.color || '#fff',
                fontSize: `clamp(11px, ${((item.fontSize || 24) / 8.8).toFixed(2)}vw, ${item.fontSize || 24}px)`,
                fontWeight: item.type === 'title' ? 900 : item.type === 'subtitle' ? 700 : 500,
                textShadow: '0 2px 10px rgba(0,0,0,0.85), 0 0 20px rgba(0,0,0,0.6)',
                zIndex: item.zIndex ?? 14,
                pointerEvents: 'auto',
                cursor: draggingTextId === item.id ? 'grabbing' : 'grab',
                padding: 'clamp(3px, 0.6vw, 6px) clamp(7px, 1.2vw, 14px)',
                borderRadius: '8px',
                backgroundColor: 'rgba(0,0,0,0.4)',
                backdropFilter: 'blur(6px)',
                border: isTxtActive ? '1.5px solid #fbbf24' : '1px solid rgba(255,255,255,0.18)',
                userSelect: 'none',
                maxWidth: '85%',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>{item.text}</span>
              {onRemoveTextOverlay && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveTextOverlay(item.id);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.5)',
                    cursor: 'pointer',
                    padding: '2px',
                    display: 'flex'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          );
        })}

        {/* Interactive SVG Motion Path Curves & Draggable Waypoint Handles (A -> C -> B) */}
        {(isPathMode || isPathMenuOpen || stageActors.some(a => a.motionPath?.enabled) || stageProps.some(p => p.motionPath?.enabled)) && (
          <div
            data-motion-path-overlay="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 18
            }}
          >
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}
            >
              <defs>
                <marker id="atd-path-arrow" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
                  <path d="M 0 0.5 L 5.5 3 L 0 5.5 z" fill="#f59e0b" />
                </marker>
              </defs>
              {[
                ...stageActors.filter(a => a.visible !== false && a.motionPath?.enabled).map(a => ({ type: 'actor', uid: a.uid, path: a.motionPath, x: a.x, y: a.y })),
                ...stageProps.filter(p => p.visible !== false && p.motionPath?.enabled).map(p => ({ type: 'prop', uid: p.uid, path: p.motionPath, x: p.x, y: p.y }))
              ].map((entry) => {
                const isSel = pathTarget && entry.uid === pathTarget.uid;
                const p = entry.path;
                const sx = p.startX ?? entry.x;
                const sy = 100 - (p.startY ?? entry.y);
                const cx = p.controlX ?? (sx + (p.endX ?? 75)) / 2;
                const cy = 100 - (p.controlY ?? (p.startY ?? entry.y));
                const ex = p.endX ?? 75;
                const ey = 100 - (p.endY ?? (p.startY ?? entry.y));
                const cur = evaluateMotionPath(p, currentTime, sx, p.startY ?? entry.y);
                return (
                  <g key={`svg-${entry.uid}`}>
                    {isSel && (
                      <>
                        <line x1={sx} y1={sy} x2={cx} y2={cy} stroke="rgba(167,139,250,0.45)" strokeWidth="0.3" strokeDasharray="0.8 0.8" />
                        <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="rgba(167,139,250,0.45)" strokeWidth="0.3" strokeDasharray="0.8 0.8" />
                      </>
                    )}
                    <path
                      d={`M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`}
                      fill="none"
                      stroke={isSel ? '#f59e0b' : 'rgba(245, 158, 11, 0.5)'}
                      strokeWidth={isSel ? '0.65' : '0.45'}
                      strokeDasharray="1.8 1.2"
                      markerEnd="url(#atd-path-arrow)"
                    />
                    <circle cx={cur.x} cy={100 - cur.y} r="1.0" fill="#fde047" stroke="#000" strokeWidth="0.25" />
                  </g>
                );
              })}
            </svg>

            {/* Draggable A / C / B Waypoint Handles for Active Target */}
            {pathTarget?.motionPath?.enabled && (
              <>
                {[
                  { key: 'start', label: 'A', bg: '#10b981', border: '#6ee7b7', x: pathTarget.motionPath.startX ?? pathTarget.x, y: pathTarget.motionPath.startY ?? pathTarget.y },
                  { key: 'control', label: 'C', bg: '#8b5cf6', border: '#ddd6fe', x: pathTarget.motionPath.controlX ?? 50, y: pathTarget.motionPath.controlY ?? (pathTarget.motionPath.startY ?? 12) },
                  { key: 'end', label: 'B', bg: '#f59e0b', border: '#fef08a', x: pathTarget.motionPath.endX ?? 75, y: pathTarget.motionPath.endY ?? (pathTarget.motionPath.startY ?? 12) }
                ].map((pt) => (
                  <div
                    key={pt.key}
                    data-path-handle={pt.key}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setDraggingPathHandle({ targetType: pathTargetType, targetUid: pathTarget.uid, handle: pt.key });
                    }}
                    title={pt.key === 'start' ? 'Drag Start Point (A)' : pt.key === 'control' ? 'Drag Curve Control (C)' : 'Drag Destination Point (B)'}
                    style={{
                      position: 'absolute',
                      left: `${pt.x}%`,
                      bottom: `${pt.y}%`,
                      transform: 'translate(-50%, 50%)',
                      width: pt.key === 'control' ? '18px' : '22px',
                      height: pt.key === 'control' ? '18px' : '22px',
                      borderRadius: pt.key === 'control' ? '5px' : '50%',
                      backgroundColor: pt.bg,
                      border: `2px solid ${pt.border}`,
                      color: '#0f172a',
                      fontSize: '0.62rem',
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'grab',
                      pointerEvents: 'auto',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.7)',
                      zIndex: 22
                    }}
                  >
                    {pt.label}
                  </div>
                ))}
              </>
            )}
          </div>
        )}
        </div>{/* End Scene Camera Viewport Wrapper */}

        {/* Canvas Pixel Rulers (Top & Left) */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '14px',
          backgroundColor: 'rgba(0, 0, 0, 0.45)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 8px',
          pointerEvents: 'none',
          zIndex: 14
        }}>
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(pct => (
            <span key={pct} style={{ fontSize: '0.5rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.3)', fontFamily: 'monospace' }}>
              {pct}%
            </span>
          ))}
        </div>
        <div style={{
          position: 'absolute',
          top: '14px',
          left: 0,
          bottom: 0,
          width: '14px',
          backgroundColor: 'rgba(0, 0, 0, 0.45)',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 0',
          pointerEvents: 'none',
          zIndex: 14
        }}>
          {[0, 25, 50, 75, 100].map(pct => (
            <span key={pct} style={{ fontSize: '0.45rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.3)', fontFamily: 'monospace' }}>
              {pct}
            </span>
          ))}
        </div>

        {/* Rule-of-Thirds & Snap Grid Overlay */}
        {showGrid && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 14 }}>
            <div style={{ position: 'absolute', left: '33.33%', top: 0, bottom: 0, width: '1px', backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />
            <div style={{ position: 'absolute', left: '66.66%', top: 0, bottom: 0, width: '1px', backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />
            <div style={{ position: 'absolute', top: '33.33%', left: 0, right: 0, height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />
            <div style={{ position: 'absolute', top: '66.66%', left: 0, right: 0, height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />
            <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '1px', borderLeft: '1px dashed rgba(56, 189, 248, 0.35)' }} />
            <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', borderTop: '1px dashed rgba(56, 189, 248, 0.35)' }} />
          </div>
        )}

        {/* Broadcast Action & Title Safe Margins Overlay */}
        {showSafeZones && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 14 }}>
            <div style={{ position: 'absolute', inset: '5%', border: '1px dashed rgba(250, 204, 21, 0.45)', borderRadius: '4px' }}>
              <span style={{ position: 'absolute', top: '2px', left: '6px', fontSize: '0.55rem', color: 'rgba(250, 204, 21, 0.7)', fontWeight: 700 }}>
                Action Safe (90%)
              </span>
            </div>
            <div style={{ position: 'absolute', inset: '10%', border: '1px dashed rgba(74, 222, 128, 0.4)', borderRadius: '4px' }}>
              <span style={{ position: 'absolute', top: '2px', left: '6px', fontSize: '0.55rem', color: 'rgba(74, 222, 128, 0.65)', fontWeight: 700 }}>
                Title Safe (80%)
              </span>
            </div>
          </div>
        )}

        {/* Draggable Camera Frame A & Frame B Viewfinder Overlay (AutoDraft Camera Mode) */}
        {cameraState?.enabled !== false && cameraState?.showFrames && (
          <div data-camera-frames-overlay="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 14 }}>
            {cameraState.nodeBEnabled && (
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                <line
                  x1={cameraState.frameA?.x ?? 50}
                  y1={cameraState.frameA?.y ?? 50}
                  x2={cameraState.frameB?.x ?? 50}
                  y2={cameraState.frameB?.y ?? 50}
                  stroke="#fb923c"
                  strokeWidth="0.5"
                  strokeDasharray="1.6 1"
                />
              </svg>
            )}
            {[
              { key: 'frameA', badge: 'Frame A (Start)', color: '#38bdf8', data: cameraState.frameA || DEFAULT_CAMERA_STATE.frameA, dashed: false },
              ...(cameraState.nodeBEnabled ? [{ key: 'frameB', badge: 'Frame B (End)', color: '#fb923c', data: cameraState.frameB || DEFAULT_CAMERA_STATE.frameB, dashed: true }] : [])
            ].map((fr) => {
              const boxPct = Math.max(25, Math.min(100, 100 / Math.max(0.8, fr.data.zoom || 1)));
              return (
                <div
                  key={fr.key}
                  data-camera-frame={fr.key}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    setDraggingCamFrame(fr.key);
                    camDragStartRef.current = {
                      mouseX: e.clientX,
                      mouseY: e.clientY,
                      initialX: fr.data.x ?? 50,
                      initialY: fr.data.y ?? 50
                    };
                  }}
                  style={{
                    position: 'absolute',
                    left: `${fr.data.x ?? 50}%`,
                    top: `${fr.data.y ?? 50}%`,
                    width: `${boxPct}%`,
                    height: `${boxPct}%`,
                    transform: `translate(-50%, -50%) rotate(${fr.data.tilt || 0}deg)`,
                    border: `2px ${fr.dashed ? 'dashed' : 'solid'} ${fr.color}`,
                    backgroundColor: 'rgba(15, 23, 42, 0.1)',
                    borderRadius: '6px',
                    cursor: 'grab',
                    pointerEvents: 'auto',
                    boxSizing: 'border-box'
                  }}
                >
                  <span style={{
                    position: 'absolute',
                    top: '4px',
                    left: '6px',
                    padding: '2px 7px',
                    borderRadius: '5px',
                    backgroundColor: fr.color,
                    color: '#0f172a',
                    fontSize: '0.62rem',
                    fontWeight: 900
                  }}>
                    {fr.badge} • {(fr.data.zoom || 1).toFixed(2)}x
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Pick Path Destination Hint Banner */}
        {isPickingPathDest && (
          <div style={{
            position: 'absolute',
            top: '56px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '6px 14px',
            borderRadius: '999px',
            backgroundColor: 'rgba(245, 158, 11, 0.92)',
            color: '#111827',
            fontSize: '0.72rem',
            fontWeight: 800,
            zIndex: 30,
            pointerEvents: 'none',
            boxShadow: '0 4px 16px rgba(0,0,0,0.5)'
          }}>
            Click anywhere on canvas to set Path Destination (B)
          </div>
        )}

        {/* Top Left Stage Info */}
        {/* Unified Top Bar: Stage Status Badge + Quick Controls (wraps cleanly, zero overlap) */}
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          right: '10px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
          zIndex: 15,
          pointerEvents: 'none'
        }}>
        <div className="atd-stage-left-badge" style={{
          position: 'relative',
          backgroundColor: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.12)',
          padding: '5px 10px',
          borderRadius: '10px',
          fontSize: '0.72rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          pointerEvents: 'auto',
          maxWidth: '100%'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: isPlaying ? '#4ade80' : '#fbbf24',
            boxShadow: isPlaying ? '0 0 8px #4ade80' : 'none',
            flexShrink: 0
          }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '190px' }}>
            2D Spine ({stageActors.length > 1 ? `${stageActors.length} Actors • ${activeActorObj?.character?.name || ''}` : (activeActorObj?.character?.name || 'Stage Ready')})
          </span>
          <span style={{
            fontSize: '0.65rem',
            padding: '2px 6px',
            borderRadius: '4px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.7)',
            flexShrink: 0
          }}>
            {aspectRatio}
          </span>
        </div>

        {/* Top Right Quick Controls (wrappable inside canvas viewport so nothing clips) */}
        <div className="atd-stage-top-controls" style={{
          position: 'relative',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '5px',
          pointerEvents: 'auto',
          marginLeft: 'auto',
          maxWidth: '100%'
        }}>
          {(onOpenAddCharacter || onOpenCharacterSelector) && (
            <button
              type="button"
              onClick={onOpenAddCharacter || onOpenCharacterSelector}
              title="Add Character to Stage"
              style={{
                padding: '6px 11px',
                borderRadius: '8px',
                backgroundColor: 'rgba(16, 185, 129, 0.22)',
                border: '1px solid rgba(16, 185, 129, 0.45)',
                color: '#6ee7b7',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                backdropFilter: 'blur(6px)'
              }}
            >
              <Plus size={13} />
              <span>Add Actor</span>
            </button>
          )}
          {stageActors.length > 0 && onClearStage && (
            <button
              type="button"
              onClick={onClearStage}
              title="Clear Canvas Stage"
              style={{
                padding: '6px 11px',
                borderRadius: '8px',
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                color: '#fca5a5',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                backdropFilter: 'blur(6px)',
                transition: 'all 0.15s ease'
              }}
            >
              <Trash2 size={13} />
              <span>Clear Stage</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMotionPreviewMode(prev => prev === 'action_gif' ? 'auto' : 'action_gif')}
            title="Switch between Live Spine 2D Character Rig and Official Motion Action GIF"
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: motionPreviewMode === 'action_gif' ? '#8b5cf6' : 'rgba(59, 130, 246, 0.28)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#fff',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              backdropFilter: 'blur(6px)'
            }}
          >
            <Film size={14} />
            <span>{motionPreviewMode === 'action_gif' ? 'Action GIF' : 'Spine 2D Rig'}</span>
          </button>

          <button
            type="button"
            data-testid="canvas-path-btn"
            onClick={() => {
              setIsCameraMenuOpen(false);
              setIsBackdropMenuOpen(false);
              if (onTogglePathMode) onTogglePathMode();
              setIsPathMenuOpen(p => !p);
              if (!pathTarget?.motionPath?.enabled && pathTarget && onToggleMotionPath) {
                onToggleMotionPath(pathTargetType, pathTarget.uid, true);
              }
            }}
            title="Animate Scene Motion Path (A → B)"
            style={{
              padding: '6px 11px',
              borderRadius: '8px',
              backgroundColor: (isPathMode || isPathMenuOpen || pathTarget?.motionPath?.enabled) ? 'rgba(245, 158, 11, 0.28)' : 'rgba(0, 0, 0, 0.72)',
              border: (isPathMode || pathTarget?.motionPath?.enabled) ? '1px solid #f59e0b' : '1px solid rgba(255, 255, 255, 0.16)',
              color: (isPathMode || pathTarget?.motionPath?.enabled) ? '#fde68a' : '#fff',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              backdropFilter: 'blur(6px)'
            }}
          >
            <Route size={13} />
            <span>Path</span>
          </button>

          {/* On-Canvas Camera & Angle Switcher (Shot Presets, Camera Angle, Turnaround Angle, Frame A/B) */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              data-testid="canvas-camera-btn"
              onClick={() => {
                setIsBackdropMenuOpen(false);
                setIsPathMenuOpen(false);
                setIsCameraMenuOpen(p => !p);
              }}
              title="Scene Camera Shots, Camera Angles & Character Turnaround"
              style={{
                padding: '6px 11px',
                borderRadius: '8px',
                backgroundColor: (isCameraMenuOpen || cameraState?.showFrames || liveCam.active) ? 'rgba(249, 115, 22, 0.28)' : 'rgba(0, 0, 0, 0.72)',
                border: (isCameraMenuOpen || cameraState?.showFrames || liveCam.active) ? '1px solid #fb923c' : '1px solid rgba(255, 255, 255, 0.16)',
                color: (isCameraMenuOpen || cameraState?.showFrames || liveCam.active) ? '#fed7aa' : '#fff',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                backdropFilter: 'blur(6px)'
              }}
            >
              <Camera size={13} />
              <span>Camera &amp; Angle</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleFlipX}
            title="Flip Character Horizontally"
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: isFlippedX ? '#4285F4' : 'rgba(0, 0, 0, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#fff',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              backdropFilter: 'blur(6px)'
            }}
          >
            <FlipHorizontal size={14} />
            <span>Flip X</span>
          </button>

          <button
            type="button"
            onClick={handleToggleGrid}
            title="Toggle Rule-of-Thirds Grid (G)"
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              backgroundColor: showGrid ? '#4285F4' : 'rgba(0, 0, 0, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#fff',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              backdropFilter: 'blur(6px)'
            }}
          >
            <Grid size={13} />
            <span>Grid</span>
          </button>

          {onToggleSafeZones && (
            <button
              type="button"
              onClick={onToggleSafeZones}
              title="Toggle Broadcast Safe Zones"
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                backgroundColor: showSafeZones ? '#f59e0b' : 'rgba(0, 0, 0, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: showSafeZones ? '#111' : '#fff',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backdropFilter: 'blur(6px)'
              }}
            >
              <Maximize2 size={12} />
              <span>Safe</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCenter}
            title="Center Actor (X: 50%, Y: 12%)"
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#fff',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              backdropFilter: 'blur(6px)'
            }}
          >
            <RotateCcw size={13} />
            <span>Center</span>
          </button>

          {/* Quick Backdrop Switcher Menu */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setIsBackdropMenuOpen(!isBackdropMenuOpen)}
              title="Change Stage Backdrop"
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: currentBg === 'studio' ? 'rgba(66, 133, 244, 0.22)' : 'rgba(0, 0, 0, 0.7)',
                border: currentBg === 'studio' ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.15)',
                color: currentBg === 'studio' ? '#60a5fa' : '#fff',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                backdropFilter: 'blur(6px)'
              }}
            >
              <ImageIcon size={13} />
              <span>Backdrop</span>
            </button>

            {isBackdropMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '6px',
                  backgroundColor: '#111215',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '10px',
                  padding: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '3px',
                  width: '215px',
                  boxShadow: '0 12px 32px rgba(0,0,0,0.85)',
                  zIndex: 40
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectBg('https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp');
                    setIsBackdropMenuOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: (currentBg === 'https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp' || currentBg === 'studio') ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                    border: 'none',
                    color: (currentBg === 'https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp' || currentBg === 'studio') ? '#60a5fa' : '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span>🌅</span>
                  <span>Village Riverbank (HD Scene)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectBg('https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp');
                    setIsBackdropMenuOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: currentBg === 'https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp' ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                    border: 'none',
                    color: currentBg === 'https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp' ? '#60a5fa' : '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span>🛕</span>
                  <span>Temple Grove (HD Scene)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectBg('https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp');
                    setIsBackdropMenuOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: currentBg === 'https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp' ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                    border: 'none',
                    color: currentBg === 'https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp' ? '#60a5fa' : '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span>🏰</span>
                  <span>Fortress Courtyard (HD Scene)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectBg('https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp');
                    setIsBackdropMenuOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: currentBg === 'https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp' ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                    border: 'none',
                    color: currentBg === 'https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp' ? '#60a5fa' : '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span>🏞️</span>
                  <span>Golden Valley (HD Scene)</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onSelectBg('transparent'); setIsBackdropMenuOpen(false); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: currentBg === 'transparent' ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                    border: 'none',
                    color: currentBg === 'transparent' ? '#60a5fa' : '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span>🏁</span>
                  <span>Transparent (Alpha Grid)</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onSelectBg('#00b140'); setIsBackdropMenuOpen(false); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: currentBg === '#00b140' ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                    border: 'none',
                    color: currentBg === '#00b140' ? '#4ade80' : '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span>🟩</span>
                  <span>Chroma Green Screen</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectBg('https://assets.autodraft.in/custom-models/CM2000348/templates/1.webp');
                    setIsBackdropMenuOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: 'transparent',
                    border: 'none',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span>🏙️</span>
                  <span>Aesthetic City Night</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectBg('https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp');
                    setIsBackdropMenuOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: 'transparent',
                    border: 'none',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span>🌳</span>
                  <span>Scenic Mountain River</span>
                </button>
                <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.08)', margin: '2px 0' }} />
                <button
                  type="button"
                  onClick={() => {
                    if (fileInputRef.current) fileInputRef.current.click();
                    setIsBackdropMenuOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 10px',
                    borderRadius: '6px',
                    background: 'rgba(66, 133, 244, 0.1)',
                    border: 'none',
                    color: '#60a5fa',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <Upload size={13} />
                  <span>Upload Custom Image...</span>
                </button>
              </div>
            )}
          </div>

          {/* Hidden File Input for Custom Background Upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                  if (onSelectBg) onSelectBg(ev.target.result);
                };
                reader.readAsDataURL(file);
              }
            }}
          />
        </div>
        </div>

        {/* Stage Popovers for Camera/Angle and Motion Path (rendered outside toolbar so mobile never clips) */}
        {isCameraMenuOpen && (
          <div
            data-stage-popover="camera"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: '78px',
              right: '12px',
              width: 'min(280px, calc(100% - 24px))',
              maxHeight: 'calc(100% - 92px)',
              overflowY: 'auto',
              backgroundColor: '#111215',
              border: '1px solid rgba(249, 115, 22, 0.35)',
              borderRadius: '12px',
              padding: '10px',
              display: 'flex',
              flexDirection: 'column',
              gap: '9px',
              boxShadow: '0 16px 36px rgba(0,0,0,0.9)',
              zIndex: 45
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#fb923c', textTransform: 'uppercase' }}>
                Scene Camera (Frame A → B)
              </span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => onCameraStateChange && onCameraStateChange({ ...DEFAULT_CAMERA_STATE })}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.65rem', cursor: 'pointer' }}
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setIsCameraMenuOpen(false)}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.72rem', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
            </div>

            {onApplyCameraShot && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {CAMERA_SHOT_PRESETS.map(sh => {
                  const sel = cameraState?.shotPreset === sh.id;
                  return (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => onApplyCameraShot(sh.id)}
                      style={{
                        padding: '4px 7px',
                        borderRadius: '6px',
                        border: sel ? '1px solid #f97316' : '1px solid rgba(255,255,255,0.1)',
                        backgroundColor: sel ? 'rgba(249,115,22,0.24)' : 'rgba(255,255,255,0.05)',
                        color: sel ? '#fed7aa' : '#e2e8f0',
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {sh.label}
                    </button>
                  );
                })}
              </div>
            )}

            {onApplyCameraAngle && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.55)' }}>
                  Camera Lens Angle
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {CAMERA_ANGLE_PRESETS.map(ang => {
                    const sel = cameraState?.anglePreset === ang.id;
                    return (
                      <button
                        key={ang.id}
                        type="button"
                        onClick={() => onApplyCameraAngle(ang.id)}
                        style={{
                          padding: '3px 7px',
                          borderRadius: '6px',
                          border: sel ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.1)',
                          backgroundColor: sel ? 'rgba(56,189,248,0.22)' : 'rgba(255,255,255,0.05)',
                          color: sel ? '#bae6fd' : '#e2e8f0',
                          fontSize: '0.63rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {ang.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {onAngleChange && activeActorObj && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.55)' }}>
                  Actor View Angle ({activeActorObj.character?.name?.split(' ')[0]})
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {AUTODRAFT_POSES.map(({ pose, label }) => {
                    const sel = (activeActorObj.angle || selectedAngle) === pose;
                    return (
                      <button
                        key={pose}
                        type="button"
                        onClick={() => onAngleChange(pose)}
                        style={{
                          padding: '3px 6px',
                          borderRadius: '5px',
                          border: sel ? '1px solid #4285F4' : '1px solid rgba(255,255,255,0.1)',
                          backgroundColor: sel ? 'rgba(66,133,244,0.25)' : 'rgba(255,255,255,0.05)',
                          color: sel ? '#93c5fd' : '#cbd5e1',
                          fontSize: '0.6rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {onCameraStateChange && (
              <div style={{ display: 'flex', gap: '6px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <button
                  type="button"
                  onClick={() => onCameraStateChange(p => ({ ...p, enabled: true, showFrames: !p.showFrames }))}
                  style={{
                    flex: 1,
                    padding: '5px 7px',
                    borderRadius: '6px',
                    border: '1px solid rgba(56,189,248,0.4)',
                    backgroundColor: cameraState?.showFrames ? '#0284c7' : 'rgba(56,189,248,0.14)',
                    color: '#fff',
                    fontSize: '0.64rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {cameraState?.showFrames ? 'Done Editing A/B' : 'Edit Frames A/B'}
                </button>
                <button
                  type="button"
                  onClick={() => onCameraStateChange(p => ({ ...p, enabled: true, showFrames: false, previewLive: p.previewLive === false }))}
                  style={{
                    flex: 1,
                    padding: '5px 7px',
                    borderRadius: '6px',
                    border: '1px solid rgba(249,115,22,0.4)',
                    backgroundColor: cameraState?.previewLive !== false ? 'rgba(249,115,22,0.25)' : 'rgba(255,255,255,0.06)',
                    color: '#fed7aa',
                    fontSize: '0.64rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {cameraState?.previewLive !== false ? 'Live Lens: ON' : 'Live Lens: OFF'}
                </button>
              </div>
            )}
          </div>
        )}

        {isPathMenuOpen && (
          <div
            data-stage-popover="path"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: '78px',
              right: '12px',
              width: 'min(256px, calc(100% - 24px))',
              maxHeight: 'calc(100% - 92px)',
              overflowY: 'auto',
              backgroundColor: '#111215',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              borderRadius: '12px',
              padding: '10px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              boxShadow: '0 16px 36px rgba(0,0,0,0.9)',
              zIndex: 45
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase' }}>
                {pathTarget ? `Scene Path (${pathTarget.character?.name?.split(' ')[0] || pathTarget.prop?.name || 'Item'})` : 'Scene Motion Path'}
              </span>
              <button
                type="button"
                onClick={() => setIsPathMenuOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.72rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {!pathTarget ? (
              <p style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: 1.4 }}>
                Add or select a character or prop first, then choose a Motion Path preset or drag A → C → B handles across the scene.
              </p>
            ) : (
              <>
                {onApplyMotionPathPreset && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '5px' }}>
                    {[
                      { id: 'walk-lr', label: 'Walk L → R' },
                      { id: 'walk-rl', label: 'Walk R → L' },
                      { id: 'arc-jump', label: 'Arc Curve' },
                      { id: 'enter-left', label: 'Enter Scene' }
                    ].map(pr => (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() => onApplyMotionPathPreset(pr.id, pathTargetType, pathTarget.uid)}
                        style={{
                          padding: '5px 6px',
                          borderRadius: '6px',
                          backgroundColor: 'rgba(245, 158, 11, 0.14)',
                          border: '1px solid rgba(245, 158, 11, 0.3)',
                          color: '#fde68a',
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {pr.label}
                      </button>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setIsPickingPathDest(p => !p)}
                    style={{
                      flex: 1,
                      padding: '5px 7px',
                      borderRadius: '6px',
                      border: '1px solid rgba(16,185,129,0.4)',
                      backgroundColor: isPickingPathDest ? '#10b981' : 'rgba(16,185,129,0.16)',
                      color: isPickingPathDest ? '#0f172a' : '#6ee7b7',
                      fontSize: '0.64rem',
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    {isPickingPathDest ? 'Click Canvas...' : 'Pick Target (B)'}
                  </button>
                  {onApplyMotionPathPreset && (
                    <button
                      type="button"
                      onClick={() => {
                        onApplyMotionPathPreset('clear', pathTargetType, pathTarget.uid);
                        setIsPathMenuOpen(false);
                      }}
                      style={{
                        padding: '5px 9px',
                        borderRadius: '6px',
                        border: '1px solid rgba(239,68,68,0.4)',
                        backgroundColor: 'rgba(239,68,68,0.14)',
                        color: '#fca5a5',
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Bottom-Left Live Canvas Coordinates Status Pill */}
        <div className="atd-hide-mobile" style={{
          position: 'absolute',
          bottom: '16px',
          left: '16px',
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '20px',
          padding: '4px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '0.65rem',
          fontWeight: 700,
          color: 'rgba(255, 255, 255, 0.65)',
          zIndex: 15,
          pointerEvents: 'none',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
        }}>
          <span>Actors: <strong style={{ color: '#60a5fa' }}>{stageActors.length}</strong></span>
          <span>X: <strong style={{ color: '#60a5fa' }}>{Math.round((activeActorObj?.x ?? canvasCharX) * 10) / 10}%</strong></span>
          <span>Y: <strong style={{ color: '#60a5fa' }}>{Math.round((activeActorObj?.y ?? canvasCharY) * 10) / 10}%</strong></span>
          <span>Scale: <strong style={{ color: '#4ade80' }}>{activeActorObj?.scale ?? charScale}px</strong></span>
          <span>Rot: <strong style={{ color: '#c084fc' }}>{activeActorObj?.rotation ?? actorRotation}°</strong></span>
          <span>Cam: <strong style={{ color: '#fb923c' }}>{liveCam.zoom}x</strong></span>
          {pathTarget?.motionPath?.enabled && (
            <span style={{ color: '#fbbf24' }}>Path ON</span>
          )}
          <span>{(activeActorObj?.isFlippedX ?? isFlippedX) ? 'Flipped X' : 'Normal'}</span>
        </div>

        {/* Center-Bottom Floating Play/Pause Pill (AutoDraft Spec) */}
        {onTogglePlay && (
          <div style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 25,
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay();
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
        )}
      </div>
    </div>
  );
}
