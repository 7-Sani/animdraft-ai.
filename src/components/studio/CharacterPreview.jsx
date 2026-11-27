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
  Camera,
  Mic,
  MicOff,
  Sliders
} from 'lucide-react';
import { getAutodraftAnimationThumbnail, getAnimationMotionType, getAnimationTrackType } from '../../data/autodraftAnimations';
import SpineCanvasActor from './SpineCanvasActor';
import { getLocalCharacterPortraitUrl } from '../../utils/spineConverter';
import { buildActorSpineTracks, formatAnimLabel, getActorFilterCss } from '../../utils/actorLayerUtils';
import {
  evaluateMotionPath,
  evaluateCameraFrame,
  CAMERA_SHOT_PRESETS,
  CAMERA_ANGLE_PRESETS,
  DEFAULT_CAMERA_STATE,
  hasDedicatedFrontRig,
  getCharacterAngleTransform,
  getCharacterAllSixViews,
  getCharacterAvailablePoses,
  resolveSupportedPose
} from '../../utils/sceneAnimationMath';
import { fitStageBaseBox, getImageRenderingCss } from '../../utils/canvasQuality';

export default function CharacterPreview({
  character,
  activeAnimation,
  selectedAngle = 'front-side',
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
  onOpenBackgroundInspector,
  // Scene Camera & Motion Path
  cameraState = DEFAULT_CAMERA_STATE,
  onCameraStateChange,
  onApplyCameraShot,
  onApplyCameraAngle,
  isPathMode = false,
  onTogglePathMode,
  onToggleMotionPath,
  onApplyMotionPathPreset,
  onAngleChange,
  onActorSkeletonReady,
  onOpenActorControls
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
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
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
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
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

    window.addEventListener('pointermove', handleMouseMove);
    window.addEventListener('pointerup', handleMouseUp);
    window.addEventListener('pointercancel', handleMouseUp);
    return () => {
      window.removeEventListener('pointermove', handleMouseMove);
      window.removeEventListener('pointerup', handleMouseUp);
      window.removeEventListener('pointercancel', handleMouseUp);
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

    window.addEventListener('pointermove', handleMouseMove);
    window.addEventListener('pointerup', handleMouseUp);
    window.addEventListener('pointercancel', handleMouseUp);
    return () => {
      window.removeEventListener('pointermove', handleMouseMove);
      window.removeEventListener('pointerup', handleMouseUp);
      window.removeEventListener('pointercancel', handleMouseUp);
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
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [draggingTextId, snapToGrid, onUpdateTextOverlay]);

  const stageOuterRef = useRef(null);
  const stageViewportRef = useRef(null);
  const stageZoom = Math.max(0.5, Math.min(2.5, Number(zoomLevel) / 100 || 1));
  const stageZoomRef = useRef(stageZoom);
  stageZoomRef.current = stageZoom;

  // 2. Corner Handle Dragging for Character Scaling (zoom-normalized delta)
  const handleResizeMouseDown = (e, actor) => {
    e.stopPropagation();
    e.preventDefault();
    if (actor?.locked) return;
    setIsResizingChar(true);
    resizeTargetUidRef.current = actor?.uid || activeActorUid;
    resizeStartRef.current = {
      mouseY: e.clientY,
      initialScale: actor?.scale ?? charScale,
      zoomAtStart: stageZoomRef.current || 1
    };
  };

  useEffect(() => {
    if (!isResizingChar) return;

    const handleResizeMove = (e) => {
      const z = resizeStartRef.current.zoomAtStart || stageZoomRef.current || 1;
      const dy = (resizeStartRef.current.mouseY - e.clientY) / z;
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

    window.addEventListener('pointermove', handleResizeMove);
    window.addEventListener('pointerup', handleResizeUp);
    window.addEventListener('pointercancel', handleResizeUp);
    return () => {
      window.removeEventListener('pointermove', handleResizeMove);
      window.removeEventListener('pointerup', handleResizeUp);
      window.removeEventListener('pointercancel', handleResizeUp);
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

    window.addEventListener('pointermove', handleRotateMove);
    window.addEventListener('pointerup', handleRotateUp);
    window.addEventListener('pointercancel', handleRotateUp);
    return () => {
      window.removeEventListener('pointermove', handleRotateMove);
      window.removeEventListener('pointerup', handleRotateUp);
      window.removeEventListener('pointercancel', handleRotateUp);
    };
  }, [isRotating, actorRotation, onUpdateActor]);

  const animTitle = typeof activeAnimation === 'string' ? activeAnimation : (activeAnimation?.id || activeAnimation?.name || 'Idle');
  const [motionPreviewMode, setMotionPreviewMode] = useState('auto'); // 'auto' (Spine 2D Rig) | 'action_gif'
  const [viewportBox, setViewportBox] = useState({ width: 720, height: 420 });

  // Measure the outer non-scrolling viewport so stage aspect ratio is always 1:1 true without scroll/zoom feedback
  useEffect(() => {
    const el = stageOuterRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateSize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setViewportBox((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspectRatio]);

  const baseStageBox = fitStageBaseBox(viewportBox.width, viewportBox.height, aspectRatio);
  const stageDims = baseStageBox;
  const scaledWidth = Math.max(80, Math.round(baseStageBox.width * stageZoom));
  const scaledHeight = Math.max(60, Math.round(baseStageBox.height * stageZoom));
  const camLiveScale = (cameraState?.enabled !== false && cameraState?.previewLive !== false && !cameraState?.showFrames)
    ? Math.max(1, Number(liveCam?.zoom) || 1)
    : 1;

  // Keep zoomed stage centered in scrollable viewport when zoom changes
  useEffect(() => {
    const vp = stageViewportRef.current;
    if (!vp) return;
    if (stageZoom <= 1.001) {
      vp.scrollLeft = 0;
      vp.scrollTop = 0;
      return;
    }
    vp.scrollLeft = Math.max(0, Math.round((vp.scrollWidth - vp.clientWidth) / 2));
    vp.scrollTop = Math.max(0, Math.round((vp.scrollHeight - vp.clientHeight) / 2));
  }, [stageZoom, scaledWidth, scaledHeight]);

  const effectiveCharScale = baseStageBox.height > 0 && baseStageBox.height < 280
    ? Math.max(92, Math.round(Math.min(charScale, baseStageBox.height * 0.72)))
    : charScale;

  // Determine image source based on selected view angle with safe fallbacks
  const getActorImage = () => {
    if (!character) return '';
    const isPlayingAction = isPlaying && animTitle && animTitle.toLowerCase() !== 'idle';
    const shouldUseGif = motionPreviewMode === 'action_gif' && isPlayingAction;

    if (shouldUseGif && getAnimationTrackType(animTitle) === 'full') {
      const gifUrl = getAutodraftAnimationThumbnail(animTitle, selectedAngle, true);
      if (gifUrl) return gifUrl;
    }

    if (selectedAngle === 'front' && character.frontAvatar && !character.frontAvatar.includes('_Front/Idle.png')) {
      return character.frontAvatar;
    }
    return getLocalCharacterPortraitUrl(character) || character.avatar || character.sideAvatar || `/assets/characters/${character.baseId || character.id || 'deepak'}/three-quarter-front/Idle.png`;
  };

  // (Legacy CSS fallback motion removed; WebGL Spine rigs drive authentic motion)

  // Strict aspect-locked stage frame dimensions scaled cleanly by canvas zoom
  const getStageFrameStyles = () => ({
    width: `${scaledWidth}px`,
    height: `${scaledHeight}px`,
    flexShrink: 0,
    margin: 'auto'
  });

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
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '5px',
      padding: '6px 8px',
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
          .atd-actor-pill {
            display: none !important;
          }
        }
      `}</style>

      {/* Band 1: Dedicated Stage Action Bar (Zero Overlap Over Artwork) */}
      <div className="atd-canvas-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap', minWidth: 0 }}>
          <div className="atd-hide-mobile" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            height: '26px',
            padding: '0 8px',
            borderRadius: '7px',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            fontSize: '0.69rem',
            fontWeight: 700,
            color: 'rgba(255, 255, 255, 0.88)',
            boxSizing: 'border-box'
          }}>
            <div style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: isPlaying ? '#4ade80' : '#fbbf24',
              boxShadow: isPlaying ? '0 0 8px rgba(74, 222, 128, 0.7)' : 'none',
              flexShrink: 0
            }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '122px' }}>
              Spine · {stageActors.length > 1 ? `${stageActors.length} Actors • ${activeActorObj?.character?.name || ''}` : (activeActorObj?.character?.name || 'Stage Ready')}
            </span>
            <span style={{
              fontSize: '0.6rem',
              padding: '1px 4px',
              borderRadius: '4px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              color: 'rgba(255, 255, 255, 0.68)',
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}>
              {aspectRatio}
            </span>
          </div>

          {(onOpenAddCharacter || onOpenCharacterSelector) && (
            <button
              type="button"
              className="atd-btn-tool is-emerald"
              onClick={onOpenAddCharacter || onOpenCharacterSelector}
              title="Add Character to Stage"
            >
              <Plus size={12} />
              <span>Add Actor</span>
            </button>
          )}

          {stageActors.length > 0 && onClearStage && (
            <button
              type="button"
              className="atd-btn-tool is-ghost"
              onClick={onClearStage}
              title="Clear Canvas Stage"
              style={{ color: '#fca5a5' }}
            >
              <Trash2 size={12} />
              <span>Clear</span>
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap', marginLeft: 'auto' }}>
          <button
            type="button"
            data-testid="canvas-path-btn"
            className={`atd-btn-tool ${(isPathMode || isPathMenuOpen || pathTarget?.motionPath?.enabled) ? 'is-amber' : ''}`}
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
          >
            <Route size={12} />
            <span>Path</span>
          </button>

          <button
            type="button"
            data-testid="canvas-camera-btn"
            className={`atd-btn-tool ${(isCameraMenuOpen || cameraState?.showFrames || liveCam.active) ? 'is-orange' : ''}`}
            onClick={() => {
              setIsBackdropMenuOpen(false);
              setIsPathMenuOpen(false);
              setIsCameraMenuOpen(p => !p);
            }}
            title="Scene Camera Shots, Camera Angles & Character Turnaround"
          >
            <Camera size={12} />
            <span>Camera &amp; Angle</span>
          </button>

          <button
            type="button"
            className={`atd-btn-tool ${motionPreviewMode === 'action_gif' ? 'is-selected' : ''}`}
            onClick={() => setMotionPreviewMode(prev => prev === 'action_gif' ? 'auto' : 'action_gif')}
            title="Switch between Live Spine 2D Character Rig and Official Motion Action GIF"
          >
            <Film size={12} />
            <span>{motionPreviewMode === 'action_gif' ? 'Action GIF' : 'Spine 2D'}</span>
          </button>

          <div className="atd-seg-group">
            <button
              type="button"
              className={`atd-seg-btn ${isFlippedX ? 'is-selected' : ''}`}
              onClick={onToggleFlipX}
              title="Flip Character Horizontally"
            >
              <FlipHorizontal size={13} />
              <span>Flip X</span>
            </button>
            <button
              type="button"
              className={`atd-seg-btn ${showGrid ? 'is-selected' : ''}`}
              onClick={handleToggleGrid}
              title="Toggle Rule-of-Thirds Grid (G)"
            >
              <Grid size={13} />
              <span>Grid</span>
            </button>
            {onToggleSafeZones && (
              <button
                type="button"
                className={`atd-seg-btn ${showSafeZones ? 'is-selected' : ''}`}
                onClick={onToggleSafeZones}
                title="Toggle Broadcast Safe Zones"
              >
                <Maximize2 size={12} />
                <span>Safe</span>
              </button>
            )}
            <button
              type="button"
              className="atd-seg-btn"
              onClick={handleCenter}
              title="Center Actor (X: 50%, Y: 12%)"
            >
              <RotateCcw size={13} />
              <span>Center</span>
            </button>
          </div>

          <button
            type="button"
            className={`atd-btn-tool ${(isBackdropMenuOpen || currentBg === 'studio') ? 'is-selected' : ''}`}
            onClick={() => {
              setIsCameraMenuOpen(false);
              setIsPathMenuOpen(false);
              setIsBackdropMenuOpen(prev => !prev);
            }}
            title="Change Stage Backdrop"
          >
            <ImageIcon size={13} />
            <span>Backdrop</span>
          </button>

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

      {/* Band 2: Unobstructed Centered Stage Viewport (Aspect-Locked & Pro Studio Drafting Bay) */}
      <div
        ref={stageOuterRef}
        data-studio-pasteboard="true"
        style={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          width: '100%',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '10px',
          backgroundColor: '#13161e',
          border: '1px solid rgba(255, 255, 255, 0.09)',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.04), inset 0 12px 32px rgba(0, 0, 0, 0.42)',
          boxSizing: 'border-box'
        }}
      >
        {/* Ambient Scene Diffusion & Architectural Studio Grid Matte (eliminates blank black sidebars cleanly) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 0,
            overflow: 'hidden'
          }}
        >
          {layerVisibility?.bg !== false && currentBg && !['transparent', 'grid', 'none', 'studio'].includes(currentBg) && (
            currentBg.startsWith('#') || currentBg.startsWith('rgb') || currentBg.startsWith('linear-gradient') || currentBg.startsWith('radial-gradient') ? (
              <div style={{
                position: 'absolute',
                inset: '-10%',
                background: currentBg,
                filter: 'blur(40px) saturate(1.2) brightness(0.72)',
                opacity: Math.max(0.24, (bgOpacity / 100) * 0.45),
                transform: 'scale(1.1)'
              }} />
            ) : (
              <img
                src={currentBg}
                alt=""
                draggable={false}
                style={{
                  position: 'absolute',
                  inset: '-8%',
                  width: '116%',
                  height: '116%',
                  objectFit: 'cover',
                  objectPosition: 'center center',
                  filter: 'blur(38px) saturate(1.25) brightness(0.72)',
                  opacity: Math.max(0.26, (bgOpacity / 100) * 0.48),
                  transform: 'scale(1.08)',
                  userSelect: 'none'
                }}
              />
            )
          )}
          {/* Balanced frosted studio tint so flanking sidebars echo scene tone without blending into the sharp stage */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 50% 48%, rgba(19, 22, 30, 0.28) 0%, rgba(13, 16, 23, 0.56) 100%)'
          }} />
          {/* Precision Studio Architectural Dot-Grid rendered cleanly on top */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: [
              'radial-gradient(circle, rgba(255, 255, 255, 0.14) 1px, transparent 1px)',
              'linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px)',
              'linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px)'
            ].join(', '),
            backgroundSize: '20px 20px, 100px 100px, 100px 100px',
            backgroundPosition: '0 0, 0 0, 0 0'
          }} />
        </div>
      <div
        ref={stageViewportRef}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          overflow: stageZoom > 1.001 ? 'auto' : 'hidden',
          boxSizing: 'border-box',
          zIndex: 1
        }}
      >
      {/* Main 16:9 / 9:16 / 1:1 Stage Container */}
      <div
        ref={stageRef}
        onClick={handleStageClickForPath}
        style={{
          position: 'relative',
          ...getStageFrameStyles(),
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 20px 56px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.22)',
          backgroundColor: '#000',
          userSelect: 'none',
          cursor: isPickingPathDest ? 'crosshair' : 'default'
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
          <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', backgroundColor: '#0e1015' }} />
        ) : (!currentBg || currentBg === 'transparent' || currentBg === 'grid' || currentBg === 'none') ? (
          /* Realistic Transparent Alpha Animation Checkerboard */
          <div style={{
            position: 'absolute',
            inset: 0,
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
            backgroundPosition: '0 0, 0 12px, 12px -12px, -12px 0px'
          }} />
        ) : currentBg === 'studio' ? (
          /* Full-bleed radial Studio Cyclorama Backdrop */
          <div style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            background: 'radial-gradient(circle at 50% 35%, #262933 0%, #16181e 55%, #0b0c0e 100%)',
            opacity: bgOpacity / 100
          }} />
        ) : (typeof currentBg === 'string' && (currentBg.startsWith('#') || currentBg.startsWith('rgb') || currentBg.startsWith('linear-gradient') || currentBg.startsWith('radial-gradient'))) ? (
          /* Solid Color or Gradient Backdrop (e.g. Green Screen) */
          <div style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            background: currentBg,
            opacity: bgOpacity / 100
          }} />
        ) : (
          /* Realistic Scenic Image Plate with Full-Bleed Cover/Contain/Fill & Crisp Interpolation */
          <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'hidden', opacity: bgOpacity / 100 }}>
            <img
              src={currentBg}
              alt="Realistic Stage Background"
              draggable={false}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                maxWidth: 'none',
                maxHeight: 'none',
                objectFit: bgFit === 'contain' ? 'contain' : bgFit === 'fill' ? 'fill' : 'cover',
                objectPosition: 'center center',
                imageRendering: getImageRenderingCss(currentBg),
                filter: bgBlur > 0 ? `blur(${bgBlur}px)` : 'none',
                transform: bgBlur > 0 ? `scale(${(1 + bgBlur * 0.01).toFixed(2)})` : 'none',
                userSelect: 'none',
                display: 'block'
              }}
            />
            {/* Ambient Ground Lighting & Depth */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.04) 28%, transparent 58%)',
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
            const baseActorScale = baseStageBox.height > 0 && baseStageBox.height < 280
              ? Math.max(92, Math.round(Math.min(actor.scale ?? 250, baseStageBox.height * 0.72)))
              : (actor.scale ?? 250);
            const actScale = Math.max(36, Math.round(baseActorScale * stageZoom));
            const pathEval = evaluateMotionPath(actor.motionPath, currentTime, actor.x ?? 50, actor.y ?? 12);
            const actX = pathEval.active ? pathEval.x : (actor.x ?? 50);
            const actY = pathEval.active ? pathEval.y : (actor.y ?? 12);
            const actRot = actor.rotation ?? 0;
            const actFlip = pathEval.shouldFlipLeft !== null ? pathEval.shouldFlipLeft : Boolean(actor.isFlippedX);
            const actOpacity = actor.opacity ?? 100;
            const actShadow = actor.dropShadow !== false;
            const actSpeed = actor.playbackSpeed ?? 1.0;
            const actLoop = actor.isLooping !== false;
            const actAngle = resolveSupportedPose(actor.character, actor.angle || 'front-side');
            const actorPoses = getCharacterAvailablePoses(actor.character);
            const angleCss3D = getCharacterAngleTransform(actAngle, hasDedicatedFrontRig(actor.character));

            const actorTracks = buildActorSpineTracks(actor, actLoop);
            const hasLayeredParts = Boolean(
              actor.handAnimation || actor.legAnimation || actor.expressionAnimation || actor.isSpeaking || actor.customBundle
            );
            const isPartialLayerAnim = getAnimationTrackType(actAnimTitle) !== 'full_body' || hasLayeredParts;
            const actorFilterCss = getActorFilterCss(actor, actShadow);
            const actBlendMode = actor.blendMode || 'normal';

            const getPerActorImage = () => {
              const charObj = actor.character;
              const isPlayingAction = isPlaying && actAnimTitle && actAnimTitle.toLowerCase() !== 'idle';
              const shouldUseGif = motionPreviewMode === 'action_gif' && isPlayingAction;
              if (shouldUseGif) {
                const gifUrl = getAutodraftAnimationThumbnail(actAnimTitle, actAngle, true);
                if (gifUrl) return gifUrl;
              }
              if (actAngle === 'front' && hasDedicatedFrontRig(charObj)) {
                return getLocalCharacterPortraitUrl(charObj) || '/assets/animations/thumbnails/front/Idle.gif';
              }
              return getLocalCharacterPortraitUrl(charObj) || charObj.avatar || charObj.sideAvatar || `/assets/characters/${charObj.baseId || charObj.id || 'deepak'}/three-quarter-front/Idle.png`;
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
                  onPointerDown={(e) => handleMouseDown(e, actor)}
                  style={{
                    position: 'absolute',
                    bottom: `${actY}%`,
                    left: `${actX}%`,
                    transform: `translateX(-50%) rotate(${actRot}deg)${angleCss3D} ${actFlip ? 'scaleX(-1)' : 'scaleX(1)'}`,
                    transformOrigin: 'bottom center',
                    cursor: actor.locked ? 'not-allowed' : isDraggingChar ? 'grabbing' : 'grab',
                    touchAction: 'none',
                    filter: actorFilterCss,
                    mixBlendMode: actBlendMode,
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
                        <div className="resize-handle" onPointerDown={(e) => handleResizeMouseDown(e, actor)} title="Drag to resize character" style={{ position: 'absolute', top: '-6px', left: '-6px', width: '12px', height: '12px', backgroundColor: '#fff', border: '1.5px solid #0284c7', borderRadius: '3px', cursor: 'nwse-resize', touchAction: 'none', zIndex: 20 }} />
                        <div className="resize-handle" onPointerDown={(e) => handleResizeMouseDown(e, actor)} title="Drag to resize character" style={{ position: 'absolute', top: '-6px', right: '-6px', width: '12px', height: '12px', backgroundColor: '#fff', border: '1.5px solid #0284c7', borderRadius: '3px', cursor: 'nesw-resize', touchAction: 'none', zIndex: 20 }} />
                        <div className="resize-handle" onPointerDown={(e) => handleResizeMouseDown(e, actor)} title="Drag to resize character" style={{ position: 'absolute', bottom: '-6px', left: '-6px', width: '12px', height: '12px', backgroundColor: '#fff', border: '1.5px solid #0284c7', borderRadius: '3px', cursor: 'nesw-resize', touchAction: 'none', zIndex: 20 }} />
                        <div className="resize-handle" onPointerDown={(e) => handleResizeMouseDown(e, actor)} title="Drag to resize character" style={{ position: 'absolute', bottom: '-6px', right: '-6px', width: '12px', height: '12px', backgroundColor: '#fff', border: '1.5px solid #0284c7', borderRadius: '3px', cursor: 'nwse-resize', touchAction: 'none', zIndex: 20 }} />

                        {/* Top Rotation Stem Handle */}
                        <div
                          onPointerDown={(e) => handleRotateMouseDown(e, actor)}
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
                            touchAction: 'none',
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
                            boxShadow: '0 0 6px #38bdf8',
                            pointerEvents: 'none',
                            touchAction: 'none'
                          }} />
                        </div>
                      </>
                    )}

                    {/* Live Spine 2D Rigged Character Actor (keep partial hand/leg/expression layers on Spine 2D so body stays intact) */}
                    {(motionPreviewMode === 'action_gif' && !isPartialLayerAnim) ? (
                      <div>
                        <img
                          key={`${actor.character.id || actor.character.baseId}-${actAngle}-gif`}
                          src={getPerActorImage()}
                          alt={actor.character.name}
                          style={{
                            height: `${actScale}px`,
                            width: 'auto',
                            maxWidth: 'none',
                            objectFit: 'contain',
                            imageRendering: getImageRenderingCss(actor.character),
                            pointerEvents: 'none',
                            userSelect: 'none',
                            display: 'block'
                          }}
                          onError={(e) => {
                            const fallback = actor.character.avatar || actor.character.sideAvatar || `/assets/characters/${actor.character.baseId || 'deepak'}/three-quarter-front/Idle.png`;
                            if (e.target.src !== fallback) {
                              e.target.src = fallback;
                            }
                          }}
                        />
                      </div>
                    ) : (
                      <SpineCanvasActor
                        character={actor.character}
                        customBundle={actor.customBundle || null}
                        animation={actAnimTitle}
                        tracks={actorTracks}
                        angle={actAngle}
                        isPlaying={isPlaying}
                        playbackSpeed={actSpeed}
                        isLooping={actLoop}
                        scrubTime={!isPlaying ? currentTime : null}
                        height={actScale}
                        renderScale={camLiveScale}
                        drawBones={Boolean(actor.drawBones)}
                        hiddenSlots={actor.hiddenSlots || null}
                        onSkeletonReady={(meta) => onActorSkeletonReady && onActorSkeletonReady(actor.uid, meta)}
                      />
                    )}
                  </div>

                  {/* Floating Quick Action Pill above Active Actor */}
                  {isActive && (() => {
                    const pinPillInsideTop = (baseStageBox.height > 0 && (baseStageBox.height < 280 || actScale > baseStageBox.height * 0.68)) || actY > 28;
                    return (
                    <div className="atd-actor-pill" style={{
                      position: 'absolute',
                      top: pinPillInsideTop ? '6px' : '-42px',
                      left: '50%',
                      transform: `translateX(-50%) ${actFlip ? 'scaleX(-1)' : 'scaleX(1)'}`,
                      backgroundColor: 'rgba(17, 18, 21, 0.94)',
                      border: '1px solid rgba(255, 255, 255, 0.16)',
                      padding: '4px 8px',
                      borderRadius: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      maxWidth: `${Math.max(180, baseStageBox.width - 16)}px`,
                      overflow: 'hidden',
                      backdropFilter: 'blur(10px)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
                      zIndex: 15,
                      whiteSpace: 'nowrap'
                    }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#60a5fa', paddingRight: '5px', borderRight: '1px solid rgba(255,255,255,0.1)', maxWidth: '100px', minWidth: '28px', flexShrink: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
                            if (actorPoses.length < 2) {
                              onAngleChange(actorPoses[0]?.pose || 'front-side');
                              return;
                            }
                            const idx = actorPoses.findIndex(p => p.pose === actAngle);
                            const nextPose = actorPoses[(idx + 1) % actorPoses.length].pose;
                            onAngleChange(nextPose);
                          }}
                          title={actorPoses.length > 1 ? 'Toggle Character Pose (3/4 Front ↔ Front)' : 'Single-angle character rig (3/4 Front)'}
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
                          {actorPoses.find(p => p.pose === actAngle)?.label || '3/4 FRONT'}
                        </button>
                      )}
                      {onUpdateActor && actor.uid !== 'primary-actor' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateActor(actor.uid, { isSpeaking: !actor.isSpeaking });
                          }}
                          title={actor.isSpeaking ? 'Speaking: YES (Click to mute lip-sync)' : 'Speaking: NO (Click to enable lip-sync)'}
                          style={{
                            background: actor.isSpeaking ? 'rgba(16, 185, 129, 0.24)' : 'none',
                            border: actor.isSpeaking ? '1px solid rgba(52, 211, 153, 0.5)' : 'none',
                            borderRadius: '5px',
                            color: actor.isSpeaking ? '#6ee7b7' : 'rgba(255,255,255,0.65)',
                            cursor: 'pointer',
                            padding: '2px 4px',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          {actor.isSpeaking ? <Mic size={12} /> : <MicOff size={12} />}
                        </button>
                      )}
                      {onOpenActorControls && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenActorControls();
                          }}
                          title="Open Character Custom Controls (Hands, Legs, Face, Blend, Slots)"
                          style={{ background: 'none', border: 'none', color: '#93c5fd', cursor: 'pointer', padding: '2px', display: 'flex' }}
                        >
                          <Sliders size={12} />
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
                        {[
                          actor.animation?.name || formatAnimLabel(actAnimTitle) || 'Idle',
                          actor.handAnimation ? '+Hands' : null,
                          actor.legAnimation ? '+Legs' : null,
                          actor.expressionAnimation ? '+Face' : null
                        ].filter(Boolean).join(' ')}
                      </span>
                    </div>
                    );
                  })()}
                </div>
              </React.Fragment>
            );
          })
        ) : (
          /* Empty Canvas Stage: Clean, Professional Setup */
          <div className="atd-stage-empty-wrap" style={{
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
            <div className="atd-stage-ready-pill" style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '4px 10px',
              backgroundColor: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(12px)',
              borderRadius: '7px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '11px',
              fontWeight: '600',
              color: '#9ca3af',
              letterSpacing: '0.03em'
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
              STAGE READY • {aspectRatio === '9:16' ? '1080×1920 (9:16)' : '1920×1080 (16:9)'}
            </div>

            {/* Center Action Card */}
            <div className="atd-stage-empty-card" style={{
              maxWidth: '410px',
              width: '100%',
              backgroundColor: 'rgba(16, 17, 22, 0.88)',
              backdropFilter: 'blur(24px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '14px',
              padding: '22px 20px',
              textAlign: 'center',
              boxShadow: '0 24px 50px rgba(0, 0, 0, 0.75)'
            }}>
              <div className="atd-stage-empty-icon" style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(56, 189, 248, 0.25) 100%)',
                border: '1px solid rgba(99, 102, 241, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px auto',
                color: '#818cf8',
                boxShadow: '0 0 24px rgba(99, 102, 241, 0.2)'
              }}>
                <Sparkles size={22} />
              </div>

              <h3 className="atd-stage-empty-title" style={{
                fontSize: '17px',
                fontWeight: '700',
                fontFamily: 'Outfit, sans-serif',
                color: '#ffffff',
                margin: '0 0 6px 0'
              }}>
                Clean Studio Stage
              </h3>

              <p className="atd-stage-empty-desc" style={{
                fontSize: '12.5px',
                color: '#9ca3af',
                lineHeight: '1.45',
                margin: '0 0 16px 0'
              }}>
                Your stage is clean and ready. Add an animated character or set a background plate to begin.
              </p>

              <div style={{
                display: 'flex',
                gap: '8px',
                justifyContent: 'center',
                flexWrap: 'wrap'
              }}>
                {onOpenCharacterSelector && (
                  <button
                    type="button"
                    className="atd-stage-empty-btn"
                    onClick={onOpenCharacterSelector}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#4285F4',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px 14px',
                      fontSize: '12.5px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      boxShadow: '0 4px 14px rgba(66, 133, 244, 0.35)'
                    }}
                  >
                    <User size={14} />
                    Add Character
                  </button>
                )}

                {onOpenScenesDrawer && (
                  <button
                    type="button"
                    className="atd-stage-empty-btn"
                    onClick={onOpenScenesDrawer}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#232733',
                      color: '#e5e7eb',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: '8px',
                      padding: '8px 14px',
                      fontSize: '12.5px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    <ImageIcon size={14} />
                    Add Background
                  </button>
                )}

                {onLoadDemoScene && (
                  <button
                    type="button"
                    className="atd-stage-empty-btn"
                    onClick={onLoadDemoScene}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: 'transparent',
                      color: '#9ca3af',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }}
                  >
                    <Film size={13} />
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
              onPointerDown={(e) => handlePropMouseDown(e, propItem)}
              style={{
                position: 'absolute',
                bottom: `${pY}%`,
                left: `${pX}%`,
                transform: `translateX(-50%) rotate(${propItem.rotation ?? 0}deg) ${pFlip ? 'scaleX(-1)' : 'scaleX(1)'}`,
                transformOrigin: 'bottom center',
                cursor: propItem.locked ? 'not-allowed' : isDraggingProp ? 'grabbing' : 'grab',
                touchAction: 'none',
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
                  draggable={false}
                  style={{
                    height: `${Math.max(18, Math.round((propItem.scale ?? 90) * stageZoom))}px`,
                    width: 'auto',
                    maxWidth: 'none',
                    objectFit: 'contain',
                    imageRendering: getImageRenderingCss(propItem.prop),
                    display: 'block',
                    pointerEvents: 'none',
                    userSelect: 'none'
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
          const textScale = Math.max(10, Math.round((item.fontSize || 24) * (scaledWidth / 880) * 10) / 10);
          return (
            <div
              key={item.id}
              onPointerDown={(e) => handleTextMouseDown(e, item)}
              style={{
                position: 'absolute',
                top: `${item.y}%`,
                left: `${item.x}%`,
                transform: 'translate(-50%, -50%)',
                color: item.color || '#fff',
                fontSize: `${textScale}px`,
                fontWeight: item.type === 'title' ? 900 : item.type === 'subtitle' ? 700 : 500,
                textShadow: '0 2px 10px rgba(0,0,0,0.85), 0 0 20px rgba(0,0,0,0.6)',
                zIndex: item.zIndex ?? 14,
                pointerEvents: 'auto',
                cursor: draggingTextId === item.id ? 'grabbing' : 'grab',
                touchAction: 'none',
                padding: `${Math.max(3, Math.round(5 * (scaledWidth / 880)))}px ${Math.max(7, Math.round(12 * (scaledWidth / 880)))}px`,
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
                    onPointerDown={(e) => {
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
                      touchAction: 'none',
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

        {/* Rule-of-Thirds, Rulers & Snap Grid Overlay (Only visible when Grid is toggled ON so background fills 100% edge-to-edge) */}
        {showGrid && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 14 }}>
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
              padding: '0 8px'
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
              padding: '8px 0'
            }}>
              {[0, 25, 50, 75, 100].map(pct => (
                <span key={pct} style={{ fontSize: '0.45rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.3)', fontFamily: 'monospace' }}>
                  {pct}
                </span>
              ))}
            </div>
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
                  onPointerDown={(e) => {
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
                    touchAction: 'none',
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
      </div>
      </div>

        {/* Stage Popovers for Backdrop, Camera/Angle, and Motion Path (pinned cleanly outside zoomed scroll frame) */}
        {isBackdropMenuOpen && (
          <div
            data-stage-popover="backdrop"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: '10px',
              right: '12px',
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: '10px',
              padding: '6px',
              display: 'flex',
              flexDirection: 'column',
              gap: '3px',
              width: '220px',
              maxHeight: 'calc(100% - 24px)',
              overflowY: 'auto',
              boxShadow: '0 14px 34px rgba(0,0,0,0.88)',
              zIndex: 45
            }}
          >
            <button
              type="button"
              onClick={() => {
                onSelectBg('/assets/backgrounds/CM2000335/templates/1.webp');
                setIsBackdropMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 10px',
                borderRadius: '6px',
                background: (currentBg === '/assets/backgrounds/CM2000335/templates/1.webp' || currentBg === 'studio') ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                border: 'none',
                color: (currentBg === '/assets/backgrounds/CM2000335/templates/1.webp' || currentBg === 'studio') ? '#60a5fa' : '#fff',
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
                onSelectBg('/assets/backgrounds/CM2000335/templates/2.webp');
                setIsBackdropMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 10px',
                borderRadius: '6px',
                background: currentBg === '/assets/backgrounds/CM2000335/templates/2.webp' ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                border: 'none',
                color: currentBg === '/assets/backgrounds/CM2000335/templates/2.webp' ? '#60a5fa' : '#fff',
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
                onSelectBg('/assets/backgrounds/CM2000335/templates/3.webp');
                setIsBackdropMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 10px',
                borderRadius: '6px',
                background: currentBg === '/assets/backgrounds/CM2000335/templates/3.webp' ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                border: 'none',
                color: currentBg === '/assets/backgrounds/CM2000335/templates/3.webp' ? '#60a5fa' : '#fff',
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
                onSelectBg('/assets/backgrounds/CM2000335/templates/4.webp');
                setIsBackdropMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 10px',
                borderRadius: '6px',
                background: currentBg === '/assets/backgrounds/CM2000335/templates/4.webp' ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                border: 'none',
                color: currentBg === '/assets/backgrounds/CM2000335/templates/4.webp' ? '#60a5fa' : '#fff',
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
                onSelectBg('/assets/backgrounds/CM2000348/templates/1.webp');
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
                onSelectBg('/assets/backgrounds/CM2000335/templates/3.webp');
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
            {onOpenBackgroundInspector && (
              <button
                type="button"
                onClick={() => {
                  onOpenBackgroundInspector();
                  setIsBackdropMenuOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '7px 10px',
                  borderRadius: '6px',
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: 'none',
                  color: '#6ee7b7',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <ImageIcon size={13} />
                <span>Edit Background Fit &amp; FX...</span>
              </button>
            )}
          </div>
        )}

        {isCameraMenuOpen && (
          <div
            data-stage-popover="camera"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: '10px',
              right: '12px',
              width: 'min(280px, calc(100% - 24px))',
              maxHeight: 'calc(100% - 24px)',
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

            {onAngleChange && activeActorObj && (() => {
              const allSix = getCharacterAllSixViews(activeActorObj.character);
              const verifiedCount = allSix.filter((v) => v.available).length;
              return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.55)' }}>
                  Actor View Angle ({activeActorObj.character?.name?.split(' ')[0]} · {verifiedCount}/6)
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {allSix.map(({ pose, label, available }) => {
                    const sel = resolveSupportedPose(activeActorObj.character, activeActorObj.angle || selectedAngle) === pose;
                    return (
                      <button
                        key={pose}
                        type="button"
                        disabled={!available}
                        title={available ? `Switch to verified ${label} rig` : `${label} rig unavailable from upstream auth/CDN`}
                        onClick={() => available && onAngleChange(pose)}
                        style={{
                          padding: '3px 6px',
                          borderRadius: '5px',
                          border: sel ? '1px solid #4285F4' : '1px solid rgba(255,255,255,0.1)',
                          backgroundColor: sel ? 'rgba(66,133,244,0.25)' : 'rgba(255,255,255,0.05)',
                          color: sel ? '#93c5fd' : available ? '#cbd5e1' : 'rgba(148,163,184,0.45)',
                          opacity: available ? 1 : 0.48,
                          fontSize: '0.6rem',
                          fontWeight: 700,
                          cursor: available ? 'pointer' : 'not-allowed'
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
              );
            })()}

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
              top: '10px',
              right: '12px',
              width: 'min(256px, calc(100% - 24px))',
              maxHeight: 'calc(100% - 24px)',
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
      </div>

      {/* Band 3: Stage Transport & Telemetry Footer */}
      <div className="atd-canvas-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          {onTogglePlay && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay();
              }}
              title={isPlaying ? 'Pause (Space)' : 'Play Animation'}
              className="atd-btn-tool is-primary"
              style={{ height: '28px', padding: '0 12px', flexShrink: 0 }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? 'Pause' : 'Play Scene'}</span>
            </button>
          )}
          <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.58)', fontWeight: 600, whiteSpace: 'nowrap' }}>
            Actors: <strong style={{ color: '#93c5fd' }}>{stageActors.length}</strong>
          </span>
        </div>

        <div className="atd-hide-mobile" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
          fontSize: '0.7rem',
          fontWeight: 600,
          color: 'rgba(255, 255, 255, 0.58)'
        }}>
          <span>X: <strong style={{ color: '#93c5fd' }}>{Math.round((activeActorObj?.x ?? canvasCharX) * 10) / 10}%</strong></span>
          <span>Y: <strong style={{ color: '#93c5fd' }}>{Math.round((activeActorObj?.y ?? canvasCharY) * 10) / 10}%</strong></span>
          <span>Scale: <strong style={{ color: '#6ee7b7' }}>{activeActorObj?.scale ?? charScale}px</strong></span>
          <span>Rot: <strong style={{ color: '#d8b4fe' }}>{activeActorObj?.rotation ?? actorRotation}°</strong></span>
          <span>Cam: <strong style={{ color: '#fdba74' }}>{liveCam.zoom}x</strong></span>
          {pathTarget?.motionPath?.enabled && (
            <span style={{ color: '#fcd34d', fontWeight: 700 }}>Path ON</span>
          )}
          <span style={{ color: 'rgba(255, 255, 255, 0.45)' }}>{(activeActorObj?.isFlippedX ?? isFlippedX) ? 'Flipped X' : 'Normal'}</span>
        </div>
      </div>
    </div>
  );
}
