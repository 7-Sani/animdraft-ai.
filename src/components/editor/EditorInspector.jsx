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
  Camera,
  Upload,
  Sparkles,
  Blend,
  Activity
} from 'lucide-react';
import {
  CAMERA_SHOT_PRESETS,
  CAMERA_ANGLE_PRESETS,
  EASING_OPTIONS,
  DEFAULT_CAMERA_STATE,
  getCharacterAllSixViews,
  resolveSupportedPose
} from '../../utils/sceneAnimationMath';
import {
  BLEND_MODE_OPTIONS,
  CHARACTER_FILTER_PRESETS,
  formatAnimLabel,
  getActorBaseAnimKey
} from '../../utils/actorLayerUtils';
import ActorLayerControls from '../studio/ActorLayerControls';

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
  selectedAngle = 'front-side',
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
  onSelectBg,
  onChangeBg = () => {},
  onResetBg,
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
  // Active layer type — 'actor' | 'background' | 'camera' | null
  activeLayerType = 'actor',
  onSelectLayerType = () => {},
  // Camera & Motion Path controls
  cameraState = DEFAULT_CAMERA_STATE,
  onCameraStateChange,
  onApplyCameraShot,
  onApplyCameraAngle,
  onToggleMotionPath,
  onApplyMotionPathPreset,
  actorSkeletonMeta = null,
  onBrowseLayer = null,
  showToast = null
}) {
  const bgSectionRef = React.useRef(null);
  const bgUploadInputRef = React.useRef(null);
  const customRigInputRef = React.useRef(null);
  const isBgSelected = activeLayerType === 'background';

  const handleResetBackground = () => {
    if (onResetBg) {
      onResetBg();
    } else {
      onBgFitChange('cover');
      onBgOpacityChange(100);
      onBgBlurChange(0);
      onToggleLayer('bg', true);
    }
  };

  const handleBgUploadChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !onSelectBg) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) onSelectBg(ev.target.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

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

      {/* Layer Focus Tabs: Instant switching between Actor Properties & Background Plate Editor */}
      <div style={{
        padding: '8px 12px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        backgroundColor: 'rgba(255, 255, 255, 0.015)',
        flexShrink: 0
      }}>
        <div className="atd-seg-group" style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <button
            type="button"
            data-inspector-tab="actor"
            className={`atd-seg-btn ${!isBgSelected ? 'is-selected' : ''}`}
            onClick={() => onSelectLayerType('actor')}
          >
            <User size={12} />
            <span>Actor &amp; Stage</span>
          </button>
          <button
            type="button"
            data-inspector-tab="background"
            className={`atd-seg-btn ${isBgSelected ? 'is-selected' : ''}`}
            onClick={() => onSelectLayerType('background')}
            style={isBgSelected ? { backgroundColor: 'rgba(16, 185, 129, 0.2)', borderColor: 'rgba(52, 211, 153, 0.5)', color: '#6ee7b7' } : undefined}
          >
            <ImageIcon size={12} />
            <span>Background</span>
          </button>
        </div>
      </div>

      <input
        ref={bgUploadInputRef}
        type="file"
        accept="image/*"
        onChange={handleBgUploadChange}
        style={{ display: 'none' }}
      />

      {/* Scrollable Inspector Body Wrapper (grid prevents flex-shrink compression on mobile) */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden', WebkitOverflowScrolling: 'touch' }}>
        <div style={{ padding: '12px', display: 'grid', gridTemplateColumns: '1fr', gap: '10px', alignContent: 'start' }}>

        {!isBgSelected && (
        <>

        {/* SCENE CAST (Multi-Character Manager) */}
        <div className="atd-inspector-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span className="atd-inspector-title">
              Stage Cast ({actors.length})
            </span>
            {onAddActorRequest && (
              <button
                type="button"
                className="atd-btn-tool is-emerald"
                onClick={onAddActorRequest}
                style={{ height: '26px', padding: '0 8px', fontSize: '0.68rem' }}
              >
                <Plus size={11} />
                <span>Add Actor</span>
              </button>
            )}
          </div>

          {actors.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
              {actors.map((act, idx) => {
                const isAct = act.uid === activeActorId;
                return (
                  <button
                    key={act.uid}
                    type="button"
                    className={`atd-btn-tool ${isAct ? 'is-selected' : ''}`}
                    onClick={() => onSelectActor && onSelectActor(act.uid)}
                    style={{ height: '26px', padding: '0 9px', fontSize: '0.69rem' }}
                  >
                    {(act.character?.name || `Actor ${idx + 1}`).split(' ')[0]}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {!character ? (
          <div className="atd-inspector-card" style={{ padding: '18px 14px', textAlign: 'center', alignItems: 'center', gap: '8px' }}>
            <User size={18} color="#60a5fa" />
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>No Active Actor</div>
            <p style={{ fontSize: '12px', color: '#9ca3af', lineHeight: '1.4', margin: 0 }}>
              Add one or more characters to configure transform, rig angle, playback speed, and layer hierarchy.
            </p>
          </div>
        ) : (
          <>
            {/* SECTION 1: TRANSFORM & POSITION */}
            <div className="atd-inspector-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <span className="atd-inspector-title">
                  Transform &amp; Scale
                </span>
                <div style={{ display: 'flex', gap: '5px' }}>
                  {onDuplicateActor && activeActorId && (
                    <button
                      type="button"
                      className="atd-btn-tool"
                      onClick={() => onDuplicateActor(activeActorId)}
                      title="Duplicate Active Actor"
                      style={{ height: '24px', padding: '0 7px', fontSize: '0.66rem', color: '#6ee7b7' }}
                    >
                      <Copy size={11} />
                      <span>Clone</span>
                    </button>
                  )}
                  {onRemoveActor && activeActorId && (
                    <button
                      type="button"
                      className="atd-btn-tool is-ghost"
                      onClick={() => onRemoveActor(activeActorId)}
                      title="Remove Active Actor"
                      style={{ height: '24px', width: '24px', padding: 0, color: '#fca5a5' }}
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>
              </div>

              {/* Scale Slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', fontVariantNumeric: 'tabular-nums' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Actor Size</span>
                  <span style={{ fontWeight: 700, color: '#f8fafc' }}>{charScale}px</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="500"
                  value={charScale}
                  onChange={(e) => onCharScaleChange && onCharScaleChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4285F4', cursor: 'pointer' }}
                />
              </div>

              {/* Position X */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', fontVariantNumeric: 'tabular-nums' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Horizontal (X)</span>
                  <span style={{ fontWeight: 700, color: '#f8fafc' }}>{Math.round(canvasCharX)}%</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="96"
                  value={canvasCharX}
                  onChange={(e) => onCharXChange && onCharXChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4285F4', cursor: 'pointer' }}
                />
              </div>

              {/* Position Y */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', fontVariantNumeric: 'tabular-nums' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Vertical (Y)</span>
                  <span style={{ fontWeight: 700, color: '#f8fafc' }}>{Math.round(canvasCharY)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="78"
                  value={canvasCharY}
                  onChange={(e) => onCharYChange && onCharYChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4285F4', cursor: 'pointer' }}
                />
              </div>

              {/* Rotation Slider */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', fontVariantNumeric: 'tabular-nums' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Rotation</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontWeight: 700, color: '#d8b4fe' }}>{actorRotation}°</span>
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
                  style={{ width: '100%', accentColor: '#c084fc', cursor: 'pointer' }}
                />
              </div>

              {/* Flip Horizontal & Center Buttons */}
              <div className="atd-seg-group" style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <button
                  type="button"
                  className={`atd-seg-btn ${isFlippedX ? 'is-selected' : ''}`}
                  onClick={onToggleFlipX}
                >
                  <FlipHorizontal size={13} />
                  <span>Flip X</span>
                </button>
                <button
                  type="button"
                  className="atd-seg-btn"
                  onClick={onCenterActor}
                >
                  <Move size={13} />
                  <span>Center</span>
                </button>
              </div>
            </div>

            {/* RIG ANGLE */}
            {onAngleChange && (() => {
              const targetChar = activeActorObj?.character || character;
              const sixViews = getCharacterAllSixViews(targetChar);
              const verifiedCount = sixViews.filter((v) => v.available).length;
              const currPose = resolveSupportedPose(targetChar, selectedAngle);
              return (
                <div className="atd-inspector-card">
                  <span className="atd-inspector-title">
                    Character View / Turnaround ({verifiedCount}/6)
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '5px' }}>
                    {sixViews.map(({ pose, label, available, folder }) => {
                      const isSel = available && currPose === pose;
                      return (
                        <button
                          key={pose}
                          type="button"
                          disabled={!available}
                          title={available ? `Switch to ${label}` : `${label} rig unavailable in public/assets/characters/${targetChar?.id}/${folder}/`}
                          className={`atd-btn-tool ${isSel ? 'is-selected' : ''}`}
                          onClick={() => available && onAngleChange(pose)}
                          style={{
                            height: '24px',
                            padding: '0 7px',
                            fontSize: '0.64rem',
                            opacity: available ? 1 : 0.4,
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

            {/* SECTION 2: LAYERED ANIM CONTROLS (Base, Hands, Legs, Facial, Speaking, Blink) */}
            {activeActorObj && onUpdateActor && (
              <ActorLayerControls
                variant="inspector"
                actor={activeActorObj}
                onUpdateActor={onUpdateActor}
                onBrowseLayer={onBrowseLayer}
              />
            )}

            {/* SECTION 2B: ACTIVE MOTION SPEED & LOOP */}
            <div className="atd-inspector-card">
              <span className="atd-inspector-title">
                Motion, Speed &amp; Loop
              </span>

              <div style={{
                padding: '8px 10px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.07)',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#93c5fd' }}>
                    {formatAnimLabel(getActorBaseAnimKey(activeActorObj)) || activeAnimation?.name || 'Idle'}
                  </span>
                  <span style={{ fontSize: '0.66rem', color: 'rgba(255,255,255,0.45)', fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums' }}>
                    {activeAnimation?.duration || `${activeAnimation?.durationSec || 2.5}s`}
                  </span>
                </div>
                <span style={{ fontSize: '0.67rem', color: 'rgba(255,255,255,0.5)' }}>
                  Category: {activeAnimation?.category || 'General'}
                </span>
              </div>

              <div className="atd-seg-group" style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
                {[0.5, 1.0, 1.5, 2.0].map((spd) => {
                  const isSelected = playbackSpeed === spd;
                  return (
                    <button
                      key={spd}
                      type="button"
                      className={`atd-seg-btn ${isSelected ? 'is-primary' : ''}`}
                      onClick={() => onSpeedChange && onSpeedChange(spd)}
                    >
                      {spd}x
                    </button>
                  );
                })}
              </div>

              {onToggleLoop && (
                <button
                  type="button"
                  className={`atd-btn-tool ${isLooping ? 'is-emerald' : ''}`}
                  onClick={onToggleLoop}
                  style={{ width: '100%', justifyContent: 'space-between', padding: '0 10px' }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Repeat size={13} />
                    <span>Loop Animation</span>
                  </span>
                  <span>{isLooping ? 'ON' : 'OFF'}</span>
                </button>
              )}
            </div>

            {/* SECTION 3: VISUAL APPEARANCE, BLENDING & COLOR GRADING */}
            <div className="atd-inspector-card" data-testid="inspector-appearance-card">
              <span className="atd-inspector-title" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Blend size={12} color="#60a5fa" />
                Appearance &amp; Blending
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', fontVariantNumeric: 'tabular-nums' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Opacity</span>
                  <span style={{ fontWeight: 700, color: '#f8fafc' }}>{opacity}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={opacity}
                  onChange={(e) => onOpacityChange && onOpacityChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4285F4', cursor: 'pointer' }}
                />
              </div>

              {activeActorObj && onUpdateActor && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.65)', fontWeight: 700 }}>
                      Blending Mode
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                      {BLEND_MODE_OPTIONS.map((bm) => {
                        const isSel = (activeActorObj.blendMode || 'normal') === bm.id;
                        return (
                          <button
                            key={bm.id}
                            type="button"
                            data-testid={`blend-mode-${bm.id}`}
                            className={`atd-btn-tool ${isSel ? 'is-selected' : ''}`}
                            onClick={() => onUpdateActor(activeActorObj.uid, { blendMode: bm.id })}
                            style={{ height: '24px', padding: '0 6px', fontSize: '0.64rem', justifyContent: 'center' }}
                          >
                            {bm.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.65)', fontWeight: 700 }}>
                      Scene Tone / Color Grade
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                      {CHARACTER_FILTER_PRESETS.map((preset) => {
                        const isSel = (activeActorObj.colorPreset || 'none') === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            className={`atd-btn-tool ${isSel ? 'is-primary' : ''}`}
                            onClick={() => onUpdateActor(activeActorObj.uid, { colorPreset: preset.id })}
                            style={{ height: '24px', padding: '0 6px', fontSize: '0.64rem', justifyContent: 'center' }}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', cursor: 'pointer', color: 'rgba(255, 255, 255, 0.78)' }}>
                <span>Drop Shadow</span>
                <input
                  type="checkbox"
                  checked={dropShadow}
                  onChange={(e) => onDropShadowChange && onDropShadowChange(e.target.checked)}
                  style={{ accentColor: '#4285F4', cursor: 'pointer' }}
                />
              </label>
            </div>

            {/* SECTION 4: RIGGING, SKELETON BONES, ANATOMY SLOTS & CUSTOM SPINE */}
            {activeActorObj && onUpdateActor && (() => {
              const hiddenSlotList = Array.isArray(activeActorObj.hiddenSlots) ? activeActorObj.hiddenSlots : [];
              const hiddenSet = new Set(hiddenSlotList.map((s) => String(s).toLowerCase()));
              const rigSlots = Array.isArray(actorSkeletonMeta?.slots) ? actorSkeletonMeta.slots : [];
              const boneCount = Array.isArray(actorSkeletonMeta?.bones) ? actorSkeletonMeta.bones.length : 0;

              const toggleSlotVisibility = (slotId) => {
                const lower = String(slotId).toLowerCase();
                const exists = hiddenSlotList.some((s) => String(s).toLowerCase() === lower);
                const nextHidden = exists
                  ? hiddenSlotList.filter((s) => String(s).toLowerCase() !== lower)
                  : [...hiddenSlotList, slotId];
                onUpdateActor(activeActorObj.uid, { hiddenSlots: nextHidden });
              };

              const handleCustomRigFiles = async (e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = '';
                if (files.length === 0) return;
                const atlasFile = files.find((f) => /\.atlas(\.txt)?$/i.test(f.name));
                const jsonFile = files.find((f) => /\.json$/i.test(f.name));
                const texFile = files.find((f) => /\.(png|webp|jpe?g)$/i.test(f.name));
                if (!atlasFile || !jsonFile || !texFile) {
                  if (showToast) showToast('Select all 3 Spine files together: .atlas, .json, and .png/.webp', 'warning');
                  return;
                }
                try {
                  const [atlasText, jsonText] = await Promise.all([atlasFile.text(), jsonFile.text()]);
                  const jsonData = JSON.parse(jsonText);
                  if (activeActorObj.customBundle?.textureUrl?.startsWith('blob:')) {
                    URL.revokeObjectURL(activeActorObj.customBundle.textureUrl);
                  }
                  const textureUrl = URL.createObjectURL(texFile);
                  const customAnims = Object.keys(jsonData?.animations || {});
                  const defaultClip = customAnims.find((k) => /idle/i.test(k)) || customAnims[0] || 'Idle';
                  onUpdateActor(activeActorObj.uid, {
                    customBundle: {
                      atlasText,
                      jsonData,
                      textureUrl,
                      name: jsonFile.name.replace(/\.json$/i, ''),
                      id: Date.now()
                    },
                    animation: {
                      id: defaultClip,
                      name: defaultClip.replace(/_/g, ' '),
                      category: 'Custom Rig',
                      durationSec: 2.5
                    },
                    handAnimation: null,
                    legAnimation: null,
                    expressionAnimation: null
                  });
                  if (showToast) showToast(`Loaded custom Spine rig (${jsonFile.name}) onto stage!`, 'success');
                } catch (err) {
                  console.error('Custom Spine import error:', err);
                  if (showToast) showToast('Invalid Spine JSON or bundle files.', 'error');
                }
              };

              return (
                <div className="atd-inspector-card" data-testid="inspector-rig-slots-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                    <span className="atd-inspector-title" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Activity size={12} color="#34d399" />
                      Rig Bones &amp; Anatomy Slots
                    </span>
                    {boneCount > 0 && (
                      <span style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.45)', fontWeight: 700 }}>
                        {boneCount} bones
                      </span>
                    )}
                  </div>

                  {/* Lock Actor + Show Bones Wireframe */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                    <button
                      type="button"
                      data-testid="inspector-draw-bones-toggle"
                      className={`atd-btn-tool ${activeActorObj.drawBones ? 'is-selected' : ''}`}
                      onClick={() => onUpdateActor(activeActorObj.uid, { drawBones: !activeActorObj.drawBones })}
                      style={{ justifyContent: 'space-between', padding: '0 8px', fontSize: '0.67rem' }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {activeActorObj.drawBones ? <Eye size={11} /> : <EyeOff size={11} />}
                        <span>Rig Bones</span>
                      </span>
                      <span>{activeActorObj.drawBones ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      type="button"
                      className={`atd-btn-tool ${activeActorObj.locked ? 'is-amber' : ''}`}
                      onClick={() => onUpdateActor(activeActorObj.uid, { locked: !activeActorObj.locked })}
                      style={{ justifyContent: 'space-between', padding: '0 8px', fontSize: '0.67rem' }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {activeActorObj.locked ? <Lock size={11} /> : <Unlock size={11} />}
                        <span>Lock Pos</span>
                      </span>
                      <span>{activeActorObj.locked ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>

                  {/* Anatomy & Built-in Props Slot Visibility */}
                  {rigSlots.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.67rem', color: 'rgba(255,255,255,0.65)', fontWeight: 700 }}>
                          Slots &amp; Props ({rigSlots.length - hiddenSlotList.length}/{rigSlots.length})
                        </span>
                        {hiddenSlotList.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onUpdateActor(activeActorObj.uid, { hiddenSlots: [] })}
                            style={{ background: 'none', border: 'none', color: '#60a5fa', fontSize: '0.63rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                          >
                            Show All
                          </button>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxHeight: '112px', overflowY: 'auto', paddingRight: '2px' }}>
                        {rigSlots.map((slot) => {
                          const slotKey = slot.id || slot.name;
                          const isHidden = hiddenSet.has(String(slotKey).toLowerCase());
                          return (
                            <button
                              key={slotKey}
                              type="button"
                              onClick={() => toggleSlotVisibility(slotKey)}
                              title={isHidden ? `Show slot ${slot.name || slotKey}` : `Hide slot ${slot.name || slotKey}`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '2px 7px',
                                borderRadius: '6px',
                                border: isHidden ? '1px solid rgba(248, 113, 113, 0.35)' : '1px solid rgba(255, 255, 255, 0.1)',
                                backgroundColor: isHidden ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 255, 255, 0.04)',
                                color: isHidden ? 'rgba(252, 165, 165, 0.75)' : 'rgba(255, 255, 255, 0.82)',
                                fontSize: '0.63rem',
                                fontWeight: 600,
                                textDecoration: isHidden ? 'line-through' : 'none',
                                cursor: 'pointer'
                              }}
                            >
                              {isHidden ? <EyeOff size={9} /> : <Eye size={9} />}
                              <span>{slot.name || slotKey}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Per-Actor Custom Spine Rig Upload (.atlas + .json + .png/.webp) */}
                  <input
                    ref={customRigInputRef}
                    type="file"
                    multiple
                    accept=".atlas,.txt,.json,image/png,image/webp,image/jpeg"
                    onChange={handleCustomRigFiles}
                    style={{ display: 'none' }}
                  />
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="atd-btn-tool"
                      onClick={() => customRigInputRef.current?.click()}
                      style={{ flex: 1, justifyContent: 'center', fontSize: '0.67rem' }}
                      title="Upload .atlas + .json + .png/.webp Spine 2D character files"
                    >
                      <Upload size={11} />
                      <span>{activeActorObj.customBundle ? 'Swap Custom Rig' : 'Upload Custom Rig'}</span>
                    </button>
                    {activeActorObj.customBundle && (
                      <button
                        type="button"
                        className="atd-btn-tool is-ghost"
                        onClick={() => {
                          if (activeActorObj.customBundle?.textureUrl?.startsWith('blob:')) {
                            URL.revokeObjectURL(activeActorObj.customBundle.textureUrl);
                          }
                          onUpdateActor(activeActorObj.uid, {
                            customBundle: null,
                            animation: { id: 'Idle', name: 'Idle', category: 'Daily Life & Gestures', durationSec: 2.5 }
                          });
                        }}
                        style={{ padding: '0 8px', fontSize: '0.65rem', color: '#fca5a5' }}
                      >
                        Reset Rig
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </>
        )}

        {/* SELECTED PROP PROPERTIES */}
        {activeProp && (
          <div className="atd-inspector-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="atd-inspector-title" style={{ color: '#f472b6' }}>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontVariantNumeric: 'tabular-nums' }}>
                <span style={{ color: 'rgba(255,255,255,0.72)' }}>Prop Size</span>
                <span style={{ fontWeight: 700, color: '#f8fafc' }}>{activeProp.scale}px</span>
              </div>
              <input
                type="range"
                min="30"
                max="350"
                value={activeProp.scale}
                onChange={(e) => onUpdateProp && onUpdateProp(activeProp.uid, { scale: Number(e.target.value) })}
                style={{ width: '100%', accentColor: '#ec4899', cursor: 'pointer' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', fontVariantNumeric: 'tabular-nums' }}>
                <span style={{ color: 'rgba(255,255,255,0.72)' }}>Prop Rotation</span>
                <span style={{ fontWeight: 700, color: '#f8fafc' }}>{activeProp.rotation || 0}°</span>
              </div>
              <input
                type="range"
                min="-180"
                max="180"
                value={activeProp.rotation || 0}
                onChange={(e) => onUpdateProp && onUpdateProp(activeProp.uid, { rotation: Number(e.target.value) })}
                style={{ width: '100%', accentColor: '#ec4899', cursor: 'pointer' }}
              />
            </div>
          </div>
        )}

        {/* SELECTED TEXT OVERLAY PROPERTIES */}
        {activeText && (
          <div className="atd-inspector-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="atd-inspector-title" style={{ color: '#fbbf24' }}>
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
              style={{ padding: '6px 8px', borderRadius: '6px', backgroundColor: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', fontSize: '0.75rem' }}
            />
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.72)' }}>Size: {activeText.fontSize || 24}px</span>
              <input
                type="range"
                min="12"
                max="56"
                value={activeText.fontSize || 24}
                onChange={(e) => onUpdateTextOverlay && onUpdateTextOverlay(activeText.id, { fontSize: Number(e.target.value) })}
                style={{ flex: 1, accentColor: '#fbbf24', cursor: 'pointer' }}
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
          <div
            className="atd-inspector-card"
            style={targetPath?.enabled ? { borderColor: 'rgba(245, 158, 11, 0.35)', backgroundColor: 'rgba(245, 158, 11, 0.04)' } : undefined}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <span className="atd-inspector-title" style={{ color: '#fcd34d' }}>
                <Route size={13} color="#fbbf24" />
                Motion Path
              </span>
              <button
                type="button"
                className={`atd-btn-tool ${targetPath?.enabled ? 'is-amber' : ''}`}
                onClick={() => onToggleMotionPath && onToggleMotionPath(pathTargetType, pathTarget.uid)}
                style={{ height: '26px', padding: '0 9px', fontSize: '0.67rem' }}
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
                    className="atd-btn-tool"
                    onClick={() => onApplyMotionPathPreset(preset.id, pathTargetType, pathTarget.uid)}
                    style={{ height: '26px', padding: '0 6px', fontSize: '0.66rem', justifyContent: 'center' }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            {targetPath?.enabled && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '2px', fontVariantNumeric: 'tabular-nums' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'rgba(255,255,255,0.72)' }}>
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
                      style={{ width: '100%', accentColor: '#f59e0b', cursor: 'pointer' }}
                    />
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'rgba(255,255,255,0.72)' }}>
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
                      style={{ width: '100%', accentColor: '#f59e0b', cursor: 'pointer' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#6ee7b7' }}>
                      <span>End X (B)</span>
                      <span>{Math.round(targetPath.endX ?? 75)}%</span>
                    </div>
                    <input
                      type="range"
                      min="4"
                      max="96"
                      value={Math.round(targetPath.endX ?? 75)}
                      onChange={(e) => patchTargetMotionPath({ endX: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: '#34d399', cursor: 'pointer' }}
                    />
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#6ee7b7' }}>
                      <span>End Y (B)</span>
                      <span>{Math.round(targetPath.endY ?? 12)}%</span>
                    </div>
                    <input
                      type="range"
                      min="2"
                      max="78"
                      value={Math.round(targetPath.endY ?? 12)}
                      onChange={(e) => patchTargetMotionPath({ endY: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: '#34d399', cursor: 'pointer' }}
                    />
                  </div>
                </div>

                <select
                  value={targetPath.easing || 'ease-in-out'}
                  onChange={(e) => patchTargetMotionPath({ easing: e.target.value })}
                  style={{
                    width: '100%',
                    height: '28px',
                    padding: '0 8px',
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

                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.71rem', color: 'rgba(255,255,255,0.78)', cursor: 'pointer' }}>
                  <span>Auto-Flip Along Path</span>
                  <input
                    type="checkbox"
                    checked={targetPath.autoOrient !== false}
                    onChange={(e) => patchTargetMotionPath({ autoOrient: e.target.checked })}
                    style={{ accentColor: '#f59e0b', cursor: 'pointer' }}
                  />
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <button
                    type="button"
                    className="atd-btn-tool"
                    onClick={() => patchTargetMotionPath({
                      controlX: Number((((targetPath.startX ?? 50) + (targetPath.endX ?? 75)) / 2).toFixed(1)),
                      controlY: Number((((targetPath.startY ?? 12) + (targetPath.endY ?? 12)) / 2).toFixed(1))
                    })}
                    style={{ height: '26px', padding: '0 6px', fontSize: '0.66rem', justifyContent: 'center' }}
                  >
                    Straighten
                  </button>
                  {onApplyMotionPathPreset && (
                    <button
                      type="button"
                      className="atd-btn-tool is-ghost"
                      onClick={() => onApplyMotionPathPreset('clear', pathTargetType, pathTarget.uid)}
                      style={{ height: '26px', padding: '0 6px', fontSize: '0.66rem', color: '#fca5a5', justifyContent: 'center' }}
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
        <div className="atd-inspector-card">
          <span className="atd-inspector-title">
            Layer Hierarchy
          </span>

          <div className="atd-seg-group" style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <button
              type="button"
              className="atd-seg-btn"
              onClick={onBringToFront}
              disabled={!character && !activeProp}
            >
              Bring to Front
            </button>
            <button
              type="button"
              className="atd-seg-btn"
              onClick={onSendToBack}
              disabled={!character && !activeProp}
            >
              Send to Back
            </button>
          </div>
        </div>

        {/* ===== SECTION 4B: SCENE CAMERA & ANGLE (FRAME A -> FRAME B) ===== */}
        {cameraState && (
          <div
            className="atd-inspector-card"
            style={(cameraState.nodeBEnabled || cameraState.showFrames) ? { borderColor: 'rgba(249, 115, 22, 0.35)', backgroundColor: 'rgba(249, 115, 22, 0.04)' } : undefined}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="atd-inspector-title" style={{ color: '#fdba74' }}>
                <Camera size={13} color="#fb923c" />
                Camera &amp; Angles (A → B)
              </span>
              <button
                type="button"
                className="atd-btn-tool is-ghost"
                onClick={() => onCameraStateChange && onCameraStateChange({ ...DEFAULT_CAMERA_STATE })}
                style={{ height: '22px', padding: '0 6px', fontSize: '0.64rem', color: '#94a3b8' }}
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
                      className={`atd-btn-tool ${sel ? 'is-orange' : ''}`}
                      onClick={() => onApplyCameraShot(sh.id)}
                      style={{ height: '25px', padding: '0 7px', fontSize: '0.64rem' }}
                    >
                      {sh.label}
                    </button>
                  );
                })}
              </div>
            )}

            {onApplyCameraAngle && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '0.66rem', fontWeight: 700, color: 'rgba(255,255,255,0.52)' }}>Scene Camera Angle</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {CAMERA_ANGLE_PRESETS.map(ang => {
                    const sel = cameraState.anglePreset === ang.id;
                    return (
                      <button
                        key={ang.id}
                        type="button"
                        className={`atd-btn-tool ${sel ? 'is-selected' : ''}`}
                        onClick={() => onApplyCameraAngle(ang.id)}
                        style={{ height: '24px', padding: '0 7px', fontSize: '0.63rem' }}
                      >
                        {ang.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.71rem', color: 'rgba(255,255,255,0.8)', cursor: 'pointer' }}>
              <span>Animate Frame A → Frame B</span>
              <input
                type="checkbox"
                checked={Boolean(cameraState.nodeBEnabled)}
                onChange={(e) => onCameraStateChange && onCameraStateChange(p => ({ ...p, enabled: true, nodeBEnabled: e.target.checked }))}
                style={{ accentColor: '#f97316', cursor: 'pointer' }}
              />
            </label>

            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.71rem', color: 'rgba(255,255,255,0.8)', cursor: 'pointer' }}>
              <span>Edit Frames A/B on Canvas</span>
              <input
                type="checkbox"
                checked={Boolean(cameraState.showFrames)}
                onChange={(e) => onCameraStateChange && onCameraStateChange(p => ({ ...p, enabled: true, showFrames: e.target.checked }))}
                style={{ accentColor: '#38bdf8', cursor: 'pointer' }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontVariantNumeric: 'tabular-nums' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: '#7dd3fc' }}>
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
                  style={{ width: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: '#7dd3fc' }}>
                  <span>A Tilt/Pitch</span>
                  <span>{cameraState.frameA?.pitch ?? 0}°</span>
                </div>
                <input
                  type="range"
                  min="-22"
                  max="22"
                  value={cameraState.frameA?.pitch ?? 0}
                  onChange={(e) => patchCameraFrame('frameA', { pitch: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
                />
              </div>
            </div>

            {cameraState.nodeBEnabled && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontVariantNumeric: 'tabular-nums' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: '#fdba74' }}>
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
                    style={{ width: '100%', accentColor: '#f97316', cursor: 'pointer' }}
                  />
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: '#fdba74' }}>
                    <span>B Pan X</span>
                    <span>{Math.round(cameraState.frameB?.x ?? 50)}%</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="85"
                    value={Math.round(cameraState.frameB?.x ?? 50)}
                    onChange={(e) => patchCameraFrame('frameB', { x: Number(e.target.value) })}
                    style={{ width: '100%', accentColor: '#f97316', cursor: 'pointer' }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
        </>
        )}

        {/* ===== SECTION 5: BACKGROUND PLATE & CANVAS ===== */}
        <div
          ref={bgSectionRef}
          className="atd-inspector-card"
          style={isBgSelected ? {
            borderColor: 'rgba(52, 211, 153, 0.45)',
            backgroundColor: 'rgba(16, 185, 129, 0.06)',
            boxShadow: '0 0 0 1px rgba(52, 211, 153, 0.2)',
            transition: 'all 0.2s ease'
          } : { transition: 'all 0.2s ease' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
            <div
              className="atd-inspector-title"
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectLayerType('background')}
            >
              <ImageIcon size={13} color={isBgSelected ? '#34d399' : '#a78bfa'} />
              <span style={{ color: isBgSelected ? '#6ee7b7' : undefined }}>Background Plate</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button
                type="button"
                onClick={() => onToggleLayer('bg', !(layerVisibility.bg !== false))}
                title={layerVisibility.bg !== false ? 'Hide Background Plate' : 'Show Background Plate'}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px', color: layerVisibility.bg !== false ? '#34d399' : '#ef4444', display: 'flex', alignItems: 'center' }}
              >
                {layerVisibility.bg !== false ? <Eye size={13} /> : <EyeOff size={13} />}
              </button>
              <button
                type="button"
                className="atd-btn-tool is-ghost"
                onClick={handleResetBackground}
                title="Reset background fit to Fill Frame, 100% opacity, 0px blur"
                style={{ height: '22px', padding: '0 7px', fontSize: '0.64rem', color: '#94a3b8' }}
              >
                <RotateCcw size={11} />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Active Background Plate Preview + Replace / Upload */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 8px',
            borderRadius: '8px',
            backgroundColor: 'rgba(0,0,0,0.32)',
            border: '1px solid rgba(255,255,255,0.08)'
          }}>
            <div style={{
              width: '40px',
              height: '28px',
              borderRadius: '5px',
              overflow: 'hidden',
              flexShrink: 0,
              border: '1px solid rgba(255,255,255,0.14)',
              backgroundColor: currentBg === 'studio' ? '#1e222d' : '#121316',
              background: (!currentBg || currentBg === 'transparent' || currentBg === 'grid' || currentBg === 'none')
                ? 'linear-gradient(45deg, rgba(255,255,255,0.1) 25%, transparent 25%, transparent 75%, rgba(255,255,255,0.1) 75%)'
                : (typeof currentBg === 'string' && (currentBg.startsWith('#') || currentBg.startsWith('rgb') || currentBg.startsWith('linear-gradient') || currentBg.startsWith('radial-gradient')))
                ? currentBg
                : currentBg === 'studio'
                ? 'radial-gradient(circle at 50% 35%, #262933 0%, #0b0c0e 100%)'
                : undefined
            }}>
              {currentBg && typeof currentBg === 'string' && !currentBg.startsWith('#') && !currentBg.startsWith('rgb') && !currentBg.startsWith('linear-gradient') && !currentBg.startsWith('radial-gradient') && !['transparent', 'studio', 'grid', 'none'].includes(currentBg) && (
                <img
                  src={currentBg}
                  alt="Active plate preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: '0.73rem',
                fontWeight: 600,
                color: currentBg ? '#f1f5f9' : 'rgba(255,255,255,0.45)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {bgNameTruncated}
              </div>
              <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.45)' }}>
                {bgFit === 'contain' ? 'Fit Image' : bgFit === 'fill' ? 'Stretch' : 'Fill Frame'} • {bgOpacity}%
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: onSelectBg ? '1fr 1fr' : '1fr', gap: '6px' }}>
            <button
              type="button"
              className="atd-btn-tool"
              onClick={onChangeBg}
              style={{ height: '27px', padding: '0 8px', fontSize: '0.68rem', color: '#c4b5fd', justifyContent: 'center' }}
            >
              <ImageIcon size={12} />
              <span>Change Plate</span>
            </button>
            {onSelectBg && (
              <button
                type="button"
                className="atd-btn-tool"
                onClick={() => bgUploadInputRef.current?.click()}
                style={{ height: '27px', padding: '0 8px', fontSize: '0.68rem', color: '#93c5fd', justifyContent: 'center' }}
              >
                <Upload size={12} />
                <span>Upload</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '0.68rem', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>Fit / Fill Mode</span>
            <div className="atd-seg-group" style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {[{ id: 'cover', label: 'Fill Frame' }, { id: 'contain', label: 'Fit Image' }, { id: 'fill', label: 'Stretch' }].map(f => (
                <button
                  key={f.id}
                  type="button"
                  data-bg-fit-btn={f.id}
                  className={`atd-seg-btn ${bgFit === f.id ? 'is-selected' : ''}`}
                  onClick={() => onBgFitChange(f.id)}
                  style={{ padding: '0 4px', fontSize: '0.66rem' }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontVariantNumeric: 'tabular-nums' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>BG Opacity</span>
              <span style={{ fontWeight: 700, color: '#f8fafc' }}>{bgOpacity}%</span>
            </div>
            <input
              type="range"
              aria-label="BG Opacity"
              min="0"
              max="100"
              value={bgOpacity}
              onChange={(e) => onBgOpacityChange(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#a78bfa', cursor: 'pointer' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontVariantNumeric: 'tabular-nums' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>BG Blur</span>
              <span style={{ fontWeight: 700, color: '#f8fafc' }}>{bgBlur}px</span>
            </div>
            <input
              type="range"
              aria-label="BG Blur"
              min="0"
              max="20"
              value={bgBlur}
              onChange={(e) => onBgBlurChange(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#a78bfa', cursor: 'pointer' }}
            />
          </div>

          {/* Canvas Guides */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            {onToggleGrid && (
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)', cursor: 'pointer' }}>
                <span>Rule-of-Thirds Grid</span>
                <input type="checkbox" checked={showGrid} onChange={onToggleGrid} style={{ accentColor: '#4285F4', cursor: 'pointer' }} />
              </label>
            )}
            {onToggleSafeZones && (
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)', cursor: 'pointer' }}>
                <span>Safe Title &amp; Action Zones</span>
                <input type="checkbox" checked={showSafeZones} onChange={onToggleSafeZones} style={{ accentColor: '#f59e0b', cursor: 'pointer' }} />
              </label>
            )}
            {onToggleSnapToGrid && (
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)', cursor: 'pointer' }}>
                <span>Snap Positions to Grid</span>
                <input type="checkbox" checked={snapToGrid} onChange={onToggleSnapToGrid} style={{ accentColor: '#10b981', cursor: 'pointer' }} />
              </label>
            )}
          </div>
        </div>

        {/* ===== SECTION 6: REAL SCENE LAYER STACK ===== */}
        <div className="atd-inspector-card">
          <div className="atd-inspector-title">
            <Layers size={13} color="#34d399" />
            <span>
              Scene Layers ({actors.length + propsList.length + textOverlays.length + 1})
            </span>
          </div>

          {actors.map((act, i) => {
            const isAct = !isBgSelected && act.uid === activeActorId;
            return (
              <div
                key={act.uid}
                data-layer-row="actor"
                onClick={() => onSelectActor && onSelectActor(act.uid)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '6px 9px',
                  borderRadius: '7px',
                  backgroundColor: isAct ? 'rgba(66,133,244,0.14)' : 'rgba(255,255,255,0.03)',
                  border: isAct ? '1px solid rgba(66,133,244,0.45)' : '1px solid rgba(255,255,255,0.07)',
                  cursor: 'pointer'
                }}
              >
                <User size={13} color="#60a5fa" style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: '0.72rem', color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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
            const isSel = !isBgSelected && pr.uid === activePropId;
            return (
              <div
                key={pr.uid}
                data-layer-row="prop"
                onClick={() => onSelectProp && onSelectProp(pr.uid)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '6px 9px',
                  borderRadius: '7px',
                  backgroundColor: isSel ? 'rgba(236,72,153,0.14)' : 'rgba(255,255,255,0.03)',
                  border: isSel ? '1px solid rgba(236,72,153,0.45)' : '1px solid rgba(255,255,255,0.07)',
                  cursor: 'pointer'
                }}
              >
                <Box size={13} color="#f472b6" style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: '0.72rem', color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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

          {/* Background Plate Row (Selectable Layer) */}
          <div
            data-layer-row="background"
            role="button"
            tabIndex={0}
            onClick={() => onSelectLayerType('background')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectLayerType('background');
              }
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 9px',
              borderRadius: '7px',
              backgroundColor: isBgSelected ? 'rgba(16, 185, 129, 0.14)' : 'rgba(255,255,255,0.03)',
              border: isBgSelected ? '1px solid rgba(52, 211, 153, 0.5)' : '1px solid rgba(255,255,255,0.07)',
              cursor: 'pointer'
            }}
          >
            <ImageIcon size={13} color={isBgSelected ? '#34d399' : '#a78bfa'} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: '0.72rem', fontWeight: isBgSelected ? 700 : 500, color: isBgSelected ? '#6ee7b7' : '#e2e8f0' }}>
              Background Plate
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLayer('bg', !(layerVisibility.bg !== false));
              }}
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
            padding: '6px 9px',
            borderRadius: '7px',
            backgroundColor: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)'
          }}>
            <Type size={13} color="#fbbf24" style={{ flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: '0.72rem', color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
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
