import React from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Sliders,
  FlipHorizontal,
  Move,
  Eye,
  EyeOff,
  Layers,
  User,
  Image as ImageIcon,
  Type,
  RotateCcw,
  Repeat,
  Copy,
  Trash2,
  Plus,
  Lock,
  Unlock,
  Box,
  Route,
  Camera
} from 'lucide-react';
import { AUTODRAFT_POSES } from '../../data/autodraftAnimations';
import {
  CAMERA_SHOT_PRESETS,
  CAMERA_ANGLE_PRESETS,
  EASING_OPTIONS,
  DEFAULT_CAMERA_STATE
} from '../../utils/sceneAnimationMath';

export default function EditorInspector({
  isOpen = true,
  onToggleOpen,
  character,
  activeAnimation,
  actors = [],
  activeActorId = null,
  onSelectActor,
  onAddActorRequest,
  onDuplicateActor,
  onRemoveActor,
  onUpdateActor,
  selectedAngle = 'side',
  onAngleChange,
  charScale = 250,
  onCharScaleChange,
  isFlippedX = false,
  onToggleFlipX,
  canvasCharX = 50,
  onCharXChange,
  canvasCharY = 12,
  onCharYChange,
  actorRotation = 0,
  onActorRotationChange,
  onCenterActor,
  playbackSpeed = 1.0,
  onSpeedChange,
  isLooping = true,
  onToggleLoop,
  opacity = 100,
  onOpacityChange,
  dropShadow = true,
  onDropShadowChange,
  onBringToFront,
  onSendToBack,
  // Prop controls
  propsList = [],
  activePropId = null,
  onSelectProp,
  onUpdateProp,
  onRemoveProp,
  // Text overlay controls
  textOverlays = [],
  activeTextId = null,
  onSelectText,
  onUpdateTextOverlay,
  onRemoveTextOverlay,
  // Background controls
  currentBg = null,
  onChangeBg = () => {},
  bgOpacity = 100,
  onBgOpacityChange = () => {},
  bgBlur = 0,
  onBgBlurChange = () => {},
  bgFit = 'cover',
  onBgFitChange = () => {},
  // Canvas Guide settings
  showGrid = false,
  onToggleGrid,
  showSafeZones = false,
  onToggleSafeZones,
  snapToGrid = false,
  onToggleSnapToGrid,
  // Layer Stack controls
  layerVisibility = { char: true, bg: true, props: true, text: true },
  onToggleLayer = () => {},
  // Camera & Motion Path controls
  cameraState = DEFAULT_CAMERA_STATE,
  onCameraStateChange,
  onApplyCameraShot,
  onApplyCameraAngle,
  onToggleMotionPath,
  onApplyMotionPathPreset
}) {
  const activeActorObj = actors.find(a => a.uid === activeActorId) || actors[0] || null;
  const activeProp = propsList.find(p => p.uid === activePropId) || null;
  const activeText = textOverlays.find(t => t.id === activeTextId) || null;
  const pathTargetType = activeProp ? 'prop' : activeActorObj ? 'actor' : null;
  const pathTarget = activeProp || activeActorObj || null;
  const targetPath = pathTarget?.motionPath || null;

  const patchTargetMotionPath = (patch) => {
    if (!pathTarget) return;
    const basePath = targetPath || {
      enabled: true,
      startX: pathTarget.x ?? 50,
      startY: pathTarget.y ?? 12,
      controlX: 50,
      controlY: pathTarget.y ?? 12,
      endX: (pathTarget.x ?? 50) > 55 ? 20 : 80,
      endY: pathTarget.y ?? 12,
      startTime: 0,
      duration: 3.5,
      easing: 'ease-in-out',
      autoOrient: true
    };
    const nextPath = { ...basePath, ...patch };
    if (pathTargetType === 'prop' && onUpdateProp) {
      onUpdateProp(pathTarget.uid, { motionPath: nextPath });
    } else if (pathTargetType === 'actor' && onUpdateActor) {
      onUpdateActor(pathTarget.uid, { motionPath: nextPath });
    }
  };

  const patchCameraFrame = (frameKey, patch) => {
    if (!onCameraStateChange) return;
    onCameraStateChange(prev => ({
      ...prev,
      enabled: true,
      previewLive: true,
      [frameKey]: { ...(prev?.[frameKey] || DEFAULT_CAMERA_STATE[frameKey]), ...patch }
    }));
  };

  // Derive background display name
  const getBgName = () => {
    if (!currentBg) return 'None';
    if (typeof currentBg === 'object' && currentBg.name) return currentBg.name;
    if (typeof currentBg === 'string') {
      if (currentBg === 'studio') return 'Studio Stage (3D)';
      if (currentBg === 'transparent' || currentBg === 'none') return 'Transparent Alpha';
      if (currentBg === '#00b140') return 'Chroma Green';
      if (currentBg.startsWith('#') || currentBg.startsWith('rgb')) return 'Solid Backdrop';
      const parts = currentBg.split('/');
      return parts[parts.length - 1] || currentBg;
    }
    return 'Background';
  };

  const bgName = getBgName();
  const bgNameTruncated = bgName.length > 18 ? bgName.slice(0, 15) + '…' : bgName;

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onToggleOpen}
        title="Open Properties Inspector"
        style={{
          position: 'absolute',
          right: '0',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 20,
          backgroundColor: '#111215',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRight: 'none',
          borderRadius: '8px 0 0 8px',
          padding: '10px 4px',
          color: 'rgba(255, 255, 255, 0.7)',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px'
        }}
      >
        <ChevronLeft size={16} />
        <span style={{
          writingMode: 'vertical-rl',
          fontSize: '0.65rem',
          fontWeight: 700,
          letterSpacing: '0.05em',
          textTransform: 'uppercase'
        }}>
          Properties
        </span>
      </button>
    );
  }

  return (
    <aside className="atd-editor-inspector" style={{
      width: '280px',
      backgroundColor: '#111215',
      borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
      zIndex: 20,
      flexShrink: 0,
      userSelect: 'none'
    }}>
      {/* Inspector Header */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255, 255, 255, 0.02)',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sliders size={14} color="#60a5fa" />
          <h4 style={{ fontSize: '0.813rem', fontWeight: 800, color: '#fff', margin: 0 }}>
            Canvas &amp; Actor Properties
          </h4>
        </div>

        <button
          type="button"
          onClick={onToggleOpen}
          title="Collapse Panel"
          style={{
            padding: '4px',
            borderRadius: '6px',
            backgroundColor: 'transparent',
            border: 'none',
            color: 'rgba(255, 255, 255, 0.5)',
            cursor: 'pointer'
          }}
        >
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Scrollable Inspector Body Wrapper (grid prevents flex-shrink compression on mobile) */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden', WebkitOverflowScrolling: 'touch' }}>
        <div style={{ padding: '14px 16px', display: 'grid', gridTemplateColumns: '1fr', gap: '18px', alignContent: 'start' }}>

        {/* SCENE CAST (Multi-Character Manager) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
              Stage Cast ({actors.length})
            </span>
            {onAddActorRequest && (
              <button
                type="button"
                onClick={onAddActorRequest}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(16, 185, 129, 0.16)',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  color: '#34d399',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                <Plus size={11} />
                <span>Add Actor</span>
              </button>
            )}
          </div>

          {actors.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {actors.map((act, idx) => {
                const isAct = act.uid === activeActorId;
                return (
                  <button
                    key={act.uid}
                    type="button"
                    onClick={() => onSelectActor && onSelectActor(act.uid)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '8px',
                      border: isAct ? '1px solid #4285F4' : '1px solid rgba(255,255,255,0.1)',
                      backgroundColor: isAct ? 'rgba(66,133,244,0.22)' : 'rgba(255,255,255,0.04)',
                      color: isAct ? '#93c5fd' : 'rgba(255,255,255,0.75)',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {(act.character?.name || `Actor ${idx + 1}`).split(' ')[0]}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {!character ? (
          <div style={{
            padding: '18px 14px',
            textAlign: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.02)',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px'
          }}>
            <User size={18} color="#60a5fa" />
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#fff' }}>No Active Actor</div>
            <p style={{ fontSize: '12px', color: '#9ca3af', lineHeight: '1.4', margin: 0 }}>
              Add one or more characters to configure transform, rig angle, playback speed, and layer hierarchy.
            </p>
          </div>
        ) : (
          <>
            {/* SECTION 1: TRANSFORM & POSITION */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
                  Transform &amp; Scale
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {onDuplicateActor && activeActorId && (
                    <button
                      type="button"
                      onClick={() => onDuplicateActor(activeActorId)}
                      title="Duplicate Active Actor"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#34d399', padding: '3px 6px', fontSize: '0.65rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
                    >
                      <Copy size={11} />
                      <span>Clone</span>
                    </button>
                  )}
                  {onRemoveActor && activeActorId && (
                    <button
                      type="button"
                      onClick={() => onRemoveActor(activeActorId)}
                      title="Remove Active Actor"
                      style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', color: '#f87171', padding: '3px 6px', fontSize: '0.65rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
              </div>

              {/* Scale Slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Actor Size:</span>
                  <span style={{ fontWeight: 700, color: '#fff' }}>{charScale}px</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="500"
                  value={charScale}
                  onChange={(e) => onCharScaleChange && onCharScaleChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4285F4' }}
                />
              </div>

              {/* Position X */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Horizontal (X):</span>
                  <span style={{ fontWeight: 700, color: '#fff' }}>{Math.round(canvasCharX)}%</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="96"
                  value={canvasCharX}
                  onChange={(e) => onCharXChange && onCharXChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4285F4' }}
                />
              </div>

              {/* Position Y */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Vertical (Y):</span>
                  <span style={{ fontWeight: 700, color: '#fff' }}>{Math.round(canvasCharY)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="78"
                  value={canvasCharY}
                  onChange={(e) => onCharYChange && onCharYChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4285F4' }}
                />
              </div>

              {/* Rotation Slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Rotation:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontWeight: 700, color: '#c084fc' }}>{actorRotation}°</span>
                    {actorRotation !== 0 && onActorRotationChange && (
                      <button
                        type="button"
                        onClick={() => onActorRotationChange(0)}
                        title="Reset Rotation"
                        style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', padding: 0, display: 'flex' }}
                      >
                        <RotateCcw size={11} />
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={actorRotation}
                  onChange={(e) => onActorRotationChange && onActorRotationChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#c084fc' }}
                />
              </div>

              {/* Flip Horizontal & Center Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                <button
                  type="button"
                  onClick={onToggleFlipX}
                  style={{
                    padding: '7px 10px',
                    borderRadius: '8px',
                    backgroundColor: isFlippedX ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    border: isFlippedX ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.1)',
                    color: isFlippedX ? '#60a5fa' : '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <FlipHorizontal size={13} />
                  <span>Flip X</span>
                </button>

                <button
                  type="button"
                  onClick={onCenterActor}
                  style={{
                    padding: '7px 10px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Move size={13} />
                  <span>Center</span>
                </button>
              </div>
            </div>

            {/* RIG ANGLE */}
            {onAngleChange && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
                  Camera Angle / Turnaround
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {AUTODRAFT_POSES.map(({ pose, label }) => {
                    const isSel = selectedAngle === pose;
                    return (
                      <button
                        key={pose}
                        type="button"
                        onClick={() => onAngleChange(pose)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          border: isSel ? '1px solid #4285F4' : '1px solid rgba(255,255,255,0.08)',
                          backgroundColor: isSel ? 'rgba(66,133,244,0.2)' : 'rgba(255,255,255,0.04)',
                          color: isSel ? '#93c5fd' : 'rgba(255,255,255,0.75)',
                          fontSize: '0.66rem',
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

            {/* SECTION 2: ACTIVE MOTION SPEED & LOOP */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
                Motion, Speed &amp; Loop
              </span>

              <div style={{
                padding: '10px 12px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#60a5fa' }}>
                    {activeAnimation?.name || 'Idle'}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', fontFamily: 'monospace' }}>
                    {activeAnimation?.duration || `${activeAnimation?.durationSec || 2.5}s`}
                  </span>
                </div>
                <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)' }}>
                  Category: {activeAnimation?.category || 'General'}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                {[0.5, 1.0, 1.5, 2.0].map((spd) => {
                  const isSelected = playbackSpeed === spd;
                  return (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => onSpeedChange && onSpeedChange(spd)}
                      style={{
                        flex: 1,
                        padding: '6px 0',
                        borderRadius: '6px',
                        backgroundColor: isSelected ? '#4285F4' : 'rgba(255, 255, 255, 0.05)',
                        border: 'none',
                        color: '#fff',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {spd}x
                    </button>
                  );
                })}
              </div>

              {onToggleLoop && (
                <button
                  type="button"
                  onClick={onToggleLoop}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    backgroundColor: isLooping ? 'rgba(16, 185, 129, 0.16)' : 'rgba(255,255,255,0.04)',
                    border: isLooping ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(255,255,255,0.1)',
                    color: isLooping ? '#34d399' : 'rgba(255,255,255,0.6)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Repeat size={13} />
                    Loop Animation
                  </span>
                  <span>{isLooping ? 'ON' : 'OFF'}</span>
                </button>
              )}
            </div>

            {/* SECTION 3: VISUAL APPEARANCE */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
                Layer Appearance
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Opacity:</span>
                  <span style={{ fontWeight: 700, color: '#fff' }}>{opacity}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={opacity}
                  onChange={(e) => onOpacityChange && onOpacityChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4285F4' }}
                />
              </div>

              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', cursor: 'pointer' }}>
                <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Drop Shadow</span>
                <input
                  type="checkbox"
                  checked={dropShadow}
                  onChange={(e) => onDropShadowChange && onDropShadowChange(e.target.checked)}
                  style={{ accentColor: '#4285F4' }}
                />
              </label>
            </div>
          </>
        )}

        {/* SELECTED PROP PROPERTIES */}
        {activeProp && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px', borderRadius: '10px', backgroundColor: 'rgba(236,72,153,0.08)', border: '1px solid rgba(236,72,153,0.28)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#f472b6', textTransform: 'uppercase' }}>
                Prop: {activeProp.prop?.name}
              </span>
              {onRemoveProp && (
                <button
                  type="button"
                  onClick={() => onRemoveProp(activeProp.uid)}
                  style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '2px' }}
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem' }}>
                <span>Prop Size</span>
                <span>{activeProp.scale}px</span>
              </div>
              <input
                type="range"
                min="30"
                max="350"
                value={activeProp.scale}
                onChange={(e) => onUpdateProp && onUpdateProp(activeProp.uid, { scale: Number(e.target.value) })}
                style={{ width: '100%', accentColor: '#ec4899' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem' }}>
                <span>Prop Rotation</span>
                <span>{activeProp.rotation || 0}°</span>
              </div>
              <input
                type="range"
                min="-180"
                max="180"
                value={activeProp.rotation || 0}
                onChange={(e) => onUpdateProp && onUpdateProp(activeProp.uid, { rotation: Number(e.target.value) })}
                style={{ width: '100%', accentColor: '#ec4899' }}
              />
            </div>
          </div>
        )}

        {/* SELECTED TEXT OVERLAY PROPERTIES */}
        {activeText && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px', borderRadius: '10px', backgroundColor: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.28)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase' }}>
                Text Overlay
              </span>
              {onRemoveTextOverlay && (
                <button type="button" onClick={() => onRemoveTextOverlay(activeText.id)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}>
                  <Trash2 size={12} />
                </button>
              )}
            </div>
            <input
              type="text"
              value={activeText.text}
              onChange={(e) => onUpdateTextOverlay && onUpdateTextOverlay(activeText.id, { text: e.target.value })}
              style={{ padding: '6px 8px', borderRadius: '6px', backgroundColor: 'rgba(0,0,0,0.45)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', fontSize: '0.75rem' }}
            />
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.7)' }}>Size: {activeText.fontSize || 24}px</span>
              <input
                type="range"
                min="12"
                max="56"
                value={activeText.fontSize || 24}
                onChange={(e) => onUpdateTextOverlay && onUpdateTextOverlay(activeText.id, { fontSize: Number(e.target.value) })}
                style={{ flex: 1, accentColor: '#fbbf24' }}
              />
              <input
                type="color"
                value={activeText.color || '#ffffff'}
                onChange={(e) => onUpdateTextOverlay && onUpdateTextOverlay(activeText.id, { color: e.target.value })}
                style={{ width: '28px', height: '24px', border: 'none', background: 'none', cursor: 'pointer' }}
              />
            </div>
          </div>
        )}

        {/* MOTION PATH ANIMATION (Active Actor or Prop Scene Travel) */}
        {pathTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', padding: '12px', borderRadius: '10px', backgroundColor: targetPath?.enabled ? 'rgba(245, 158, 11, 0.08)' : 'rgba(255,255,255,0.03)', border: targetPath?.enabled ? '1px solid rgba(245, 158, 11, 0.35)' : '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Route size={13} />
                Motion Path
              </span>
              <button
                type="button"
                onClick={() => onToggleMotionPath && onToggleMotionPath(pathTargetType, pathTarget.uid)}
                style={{
                  padding: '3px 9px',
                  borderRadius: '6px',
                  border: '1px solid rgba(245, 158, 11, 0.45)',
                  backgroundColor: targetPath?.enabled ? '#f59e0b' : 'rgba(245, 158, 11, 0.14)',
                  color: targetPath?.enabled ? '#111827' : '#fbbf24',
                  fontSize: '0.66rem',
                  fontWeight: 800,
                  cursor: 'pointer'
                }}
              >
                {targetPath?.enabled ? 'Path ON' : '+ Add Path'}
              </button>
            </div>

            {onApplyMotionPathPreset && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '5px' }}>
                {[
                  { id: 'walk-lr', label: 'Move L → R' },
                  { id: 'walk-rl', label: 'Move R → L' },
                  { id: 'arc-jump', label: 'Arc Curve' },
                  { id: 'enter-left', label: 'Enter Scene' }
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyMotionPathPreset(preset.id, pathTargetType, pathTarget.uid)}
                    style={{
                      padding: '4px 6px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.09)',
                      color: 'rgba(255,255,255,0.8)',
                      fontSize: '0.65rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            {targetPath?.enabled && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'rgba(255,255,255,0.7)' }}>
                      <span>Start (s)</span>
                      <span>{(targetPath.startTime ?? 0).toFixed(1)}s</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="4.5"
                      step="0.1"
                      value={targetPath.startTime ?? 0}
                      onChange={(e) => patchTargetMotionPath({ startTime: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: '#f59e0b' }}
                    />
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'rgba(255,255,255,0.7)' }}>
                      <span>Duration</span>
                      <span>{(targetPath.duration ?? 3.5).toFixed(1)}s</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="5.0"
                      step="0.1"
                      value={targetPath.duration ?? 3.5}
                      onChange={(e) => patchTargetMotionPath({ duration: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: '#f59e0b' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#34d399' }}>
                      <span>End X (B)</span>
                      <span>{Math.round(targetPath.endX ?? 75)}%</span>
                    </div>
                    <input
                      type="range"
                      min="4"
                      max="96"
                      value={Math.round(targetPath.endX ?? 75)}
                      onChange={(e) => patchTargetMotionPath({ endX: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: '#34d399' }}
                    />
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#34d399' }}>
                      <span>End Y (B)</span>
                      <span>{Math.round(targetPath.endY ?? 12)}%</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="78"
                      value={Math.round(targetPath.endY ?? 12)}
                      onChange={(e) => patchTargetMotionPath({ endY: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: '#34d399' }}
                    />
                  </div>
                </div>

                <select
                  value={targetPath.easing || 'ease-in-out'}
                  onChange={(e) => patchTargetMotionPath({ easing: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '5px 8px',
                    borderRadius: '6px',
                    backgroundColor: '#0c0d10',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#e5e7eb',
                    fontSize: '0.7rem'
                  }}
                >
                  {EASING_OPTIONS.map(opt => (
                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                  ))}
                </select>

                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'rgba(255,255,255,0.75)', cursor: 'pointer' }}>
                  <span>Auto-Flip Along Path</span>
                  <input
                    type="checkbox"
                    checked={targetPath.autoOrient !== false}
                    onChange={(e) => patchTargetMotionPath({ autoOrient: e.target.checked })}
                    style={{ accentColor: '#f59e0b' }}
                  />
                </label>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => patchTargetMotionPath({
                      controlX: Number((((targetPath.startX ?? 50) + (targetPath.endX ?? 75)) / 2).toFixed(1)),
                      controlY: Number((((targetPath.startY ?? 12) + (targetPath.endY ?? 12)) / 2).toFixed(1))
                    })}
                    style={{ flex: 1, padding: '4px', borderRadius: '6px', backgroundColor: 'rgba(255,255,255,0.06)', border: 'none', color: '#cbd5e1', fontSize: '0.65rem', cursor: 'pointer' }}
                  >
                    Straighten
                  </button>
                  {onApplyMotionPathPreset && (
                    <button
                      type="button"
                      onClick={() => onApplyMotionPathPreset('clear', pathTargetType, pathTarget.uid)}
                      style={{ flex: 1, padding: '4px', borderRadius: '6px', backgroundColor: 'rgba(239,68,68,0.14)', border: 'none', color: '#fca5a5', fontSize: '0.65rem', cursor: 'pointer' }}
                    >
                      Clear Path
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION 4: LAYER HIERARCHY */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
            Layer Hierarchy
          </span>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            <button
              type="button"
              onClick={onBringToFront}
              disabled={!character && !activeProp}
              style={{
                padding: '6px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: 'rgba(255, 255, 255, 0.85)',
                fontSize: '0.7rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Bring to Front
            </button>
            <button
              type="button"
              onClick={onSendToBack}
              disabled={!character && !activeProp}
              style={{
                padding: '6px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: 'rgba(255, 255, 255, 0.85)',
                fontSize: '0.7rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Send to Back
            </button>
          </div>
        </div>

        {/* ===== SECTION 4B: SCENE CAMERA & ANGLE (FRAME A -> FRAME B) ===== */}
        {cameraState && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px', borderRadius: '10px', backgroundColor: 'rgba(249, 115, 22, 0.08)', border: '1px solid rgba(249, 115, 22, 0.28)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fb923c', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Camera size={13} />
                Camera &amp; Angles (A → B)
              </span>
              <button
                type="button"
                onClick={() => onCameraStateChange && onCameraStateChange({ ...DEFAULT_CAMERA_STATE })}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.64rem', cursor: 'pointer' }}
              >
                Reset
              </button>
            </div>

            {onApplyCameraShot && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {CAMERA_SHOT_PRESETS.map(sh => {
                  const sel = cameraState.shotPreset === sh.id;
                  return (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => onApplyCameraShot(sh.id)}
                      style={{
                        padding: '4px 7px',
                        borderRadius: '6px',
                        border: sel ? '1px solid #f97316' : '1px solid rgba(255,255,255,0.08)',
                        backgroundColor: sel ? 'rgba(249, 115, 22, 0.24)' : 'rgba(255,255,255,0.04)',
                        color: sel ? '#fed7aa' : 'rgba(255,255,255,0.75)',
                        fontSize: '0.63rem',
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
                <span style={{ fontSize: '0.66rem', fontWeight: 700, color: 'rgba(255,255,255,0.55)' }}>Scene Camera Angle</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {CAMERA_ANGLE_PRESETS.map(ang => {
                    const sel = cameraState.anglePreset === ang.id;
                    return (
                      <button
                        key={ang.id}
                        type="button"
                        onClick={() => onApplyCameraAngle(ang.id)}
                        style={{
                          padding: '3px 7px',
                          borderRadius: '6px',
                          border: sel ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.08)',
                          backgroundColor: sel ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255,255,255,0.04)',
                          color: sel ? '#bae6fd' : 'rgba(255,255,255,0.72)',
                          fontSize: '0.62rem',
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

            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'rgba(255,255,255,0.8)', cursor: 'pointer' }}>
              <span>Animate Frame A → Frame B</span>
              <input
                type="checkbox"
                checked={Boolean(cameraState.nodeBEnabled)}
                onChange={(e) => onCameraStateChange && onCameraStateChange(p => ({ ...p, enabled: true, nodeBEnabled: e.target.checked }))}
                style={{ accentColor: '#f97316' }}
              />
            </label>

            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'rgba(255,255,255,0.8)', cursor: 'pointer' }}>
              <span>Edit Frames A/B on Canvas</span>
              <input
                type="checkbox"
                checked={Boolean(cameraState.showFrames)}
                onChange={(e) => onCameraStateChange && onCameraStateChange(p => ({ ...p, enabled: true, showFrames: e.target.checked }))}
                style={{ accentColor: '#38bdf8' }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: '#38bdf8' }}>
                  <span>A Zoom</span>
                  <span>{(cameraState.frameA?.zoom ?? 1).toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="2.5"
                  step="0.05"
                  value={cameraState.frameA?.zoom ?? 1}
                  onChange={(e) => patchCameraFrame('frameA', { zoom: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: '#38bdf8' }}
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: '#38bdf8' }}>
                  <span>A Tilt/Pitch</span>
                  <span>{cameraState.frameA?.pitch ?? 0}°</span>
                </div>
                <input
                  type="range"
                  min="-22"
                  max="22"
                  value={cameraState.frameA?.pitch ?? 0}
                  onChange={(e) => patchCameraFrame('frameA', { pitch: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: '#38bdf8' }}
                />
              </div>
            </div>

            {cameraState.nodeBEnabled && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: '#fb923c' }}>
                    <span>B Zoom</span>
                    <span>{(cameraState.frameB?.zoom ?? 1.5).toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="2.5"
                    step="0.05"
                    value={cameraState.frameB?.zoom ?? 1.5}
                    onChange={(e) => patchCameraFrame('frameB', { zoom: Number(e.target.value) })}
                    style={{ width: '100%', accentColor: '#f97316' }}
                  />
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: '#fb923c' }}>
                    <span>B Pan X</span>
                    <span>{Math.round(cameraState.frameB?.x ?? 50)}%</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="85"
                    value={Math.round(cameraState.frameB?.x ?? 50)}
                    onChange={(e) => patchCameraFrame('frameB', { x: Number(e.target.value) })}
                    style={{ width: '100%', accentColor: '#f97316' }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== SECTION 5: BACKGROUND ===== */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{
            padding: '12px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            backgroundColor: 'rgba(255,255,255,0.02)',
            margin: '0 -16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ImageIcon size={13} color="#a78bfa" />
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
              Background &amp; Canvas
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span style={{
              fontSize: '0.75rem',
              color: currentBg ? '#e2e8f0' : 'rgba(255,255,255,0.35)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flex: 1
            }}>
              {bgNameTruncated}
            </span>
            <button
              type="button"
              onClick={onChangeBg}
              style={{
                padding: '5px 10px',
                borderRadius: '6px',
                backgroundColor: 'rgba(167, 139, 250, 0.15)',
                border: '1px solid rgba(167, 139, 250, 0.4)',
                color: '#a78bfa',
                fontSize: '0.7rem',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              Change
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>BG Opacity:</span>
              <span style={{ fontWeight: 700, color: '#fff' }}>{bgOpacity}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={bgOpacity}
              onChange={(e) => onBgOpacityChange(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#a78bfa' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.7)' }}>BG Blur:</span>
              <span style={{ fontWeight: 700, color: '#fff' }}>{bgBlur}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              value={bgBlur}
              onChange={(e) => onBgBlurChange(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#a78bfa' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
            {[{ id: 'cover', label: 'Fill Frame' }, { id: 'contain', label: 'Fit Image' }].map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => onBgFitChange(f.id)}
                style={{
                  padding: '5px',
                  borderRadius: '6px',
                  border: bgFit === f.id ? '1px solid #a78bfa' : '1px solid rgba(255,255,255,0.08)',
                  backgroundColor: bgFit === f.id ? 'rgba(167,139,250,0.18)' : 'rgba(255,255,255,0.04)',
                  color: bgFit === f.id ? '#ddd6fe' : 'rgba(255,255,255,0.75)',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Canvas Guides */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            {onToggleGrid && (
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', color: 'rgba(255,255,255,0.75)', cursor: 'pointer' }}>
                <span>Rule-of-Thirds Grid</span>
                <input type="checkbox" checked={showGrid} onChange={onToggleGrid} style={{ accentColor: '#4285F4' }} />
              </label>
            )}
            {onToggleSafeZones && (
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', color: 'rgba(255,255,255,0.75)', cursor: 'pointer' }}>
                <span>Safe Title &amp; Action Zones</span>
                <input type="checkbox" checked={showSafeZones} onChange={onToggleSafeZones} style={{ accentColor: '#f59e0b' }} />
              </label>
            )}
            {onToggleSnapToGrid && (
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', color: 'rgba(255,255,255,0.75)', cursor: 'pointer' }}>
                <span>Snap Positions to Grid</span>
                <input type="checkbox" checked={snapToGrid} onChange={onToggleSnapToGrid} style={{ accentColor: '#10b981' }} />
              </label>
            )}
          </div>
        </div>

        {/* ===== SECTION 6: REAL SCENE LAYER STACK ===== */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{
            padding: '12px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            backgroundColor: 'rgba(255,255,255,0.02)',
            margin: '0 -16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Layers size={13} color="#34d399" />
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
              Scene Layers ({actors.length + propsList.length + textOverlays.length + 1})
            </span>
          </div>

          {actors.map((act, i) => {
            const isAct = act.uid === activeActorId;
            return (
              <div
                key={act.uid}
                onClick={() => onSelectActor && onSelectActor(act.uid)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '7px 10px',
                  borderRadius: '8px',
                  backgroundColor: isAct ? 'rgba(66,133,244,0.14)' : 'rgba(255,255,255,0.03)',
                  border: isAct ? '1px solid rgba(66,133,244,0.45)' : '1px solid rgba(255,255,255,0.07)',
                  cursor: 'pointer'
                }}
              >
                <User size={13} color="#60a5fa" style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: '0.73rem', color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {act.character?.name || `Actor ${i + 1}`}
                </span>
                {onUpdateActor && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onUpdateActor(act.uid, { locked: !act.locked }); }}
                      title={act.locked ? 'Unlock' : 'Lock'}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: act.locked ? '#f59e0b' : 'rgba(255,255,255,0.35)', display: 'flex' }}
                    >
                      {act.locked ? <Lock size={12} /> : <Unlock size={12} />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onUpdateActor(act.uid, { visible: act.visible === false }); }}
                      title={act.visible !== false ? 'Hide' : 'Show'}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: act.visible !== false ? '#34d399' : 'rgba(255,255,255,0.3)', display: 'flex' }}
                    >
                      {act.visible !== false ? <Eye size={13} /> : <EyeOff size={13} />}
                    </button>
                  </>
                )}
              </div>
            );
          })}

          {propsList.map((pr) => {
            const isSel = pr.uid === activePropId;
            return (
              <div
                key={pr.uid}
                onClick={() => onSelectProp && onSelectProp(pr.uid)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '7px 10px',
                  borderRadius: '8px',
                  backgroundColor: isSel ? 'rgba(236,72,153,0.14)' : 'rgba(255,255,255,0.03)',
                  border: isSel ? '1px solid rgba(236,72,153,0.45)' : '1px solid rgba(255,255,255,0.07)',
                  cursor: 'pointer'
                }}
              >
                <Box size={13} color="#f472b6" style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: '0.73rem', color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {pr.prop?.name || 'Prop'}
                </span>
                {onUpdateProp && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onUpdateProp(pr.uid, { visible: pr.visible === false }); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: pr.visible !== false ? '#34d399' : 'rgba(255,255,255,0.3)', display: 'flex' }}
                  >
                    {pr.visible !== false ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                )}
              </div>
            );
          })}

          {/* Background Plate Row */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 10px',
            borderRadius: '8px',
            backgroundColor: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)'
          }}>
            <ImageIcon size={13} color="#a78bfa" style={{ flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: '0.73rem', color: '#e2e8f0' }}>
              Background Plate
            </span>
            <button
              type="button"
              onClick={() => onToggleLayer('bg', !(layerVisibility.bg !== false))}
              title={layerVisibility.bg !== false ? 'Hide Background' : 'Show Background'}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '2px',
                color: layerVisibility.bg !== false ? '#34d399' : 'rgba(255,255,255,0.3)',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              {layerVisibility.bg !== false ? <Eye size={13} /> : <EyeOff size={13} />}
            </button>
          </div>

          {/* Text Overlays Row */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 10px',
            borderRadius: '8px',
            backgroundColor: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)'
          }}>
            <Type size={13} color="#fbbf24" style={{ flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: '0.73rem', color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
              Text Overlays
              {textOverlays.length > 0 && (
                <span style={{
                  fontSize: '0.6rem',
                  fontWeight: 700,
                  backgroundColor: 'rgba(251,191,36,0.2)',
                  color: '#fbbf24',
                  borderRadius: '10px',
                  padding: '1px 6px'
                }}>
                  {textOverlays.length}
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => onToggleLayer('text', !(layerVisibility.text !== false))}
              title={layerVisibility.text !== false ? 'Hide Text' : 'Show Text'}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '2px',
                color: layerVisibility.text !== false ? '#34d399' : 'rgba(255,255,255,0.3)',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              {layerVisibility.text !== false ? <Eye size={13} /> : <EyeOff size={13} />}
            </button>
          </div>
        </div>
        </div>
      </div>
    </aside>
  );
}
