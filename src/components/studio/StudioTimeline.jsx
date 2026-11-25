import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Film,
  Volume2,
  VolumeX,
  Music,
  User,
  Image as ImageIcon,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Camera,
  Route
} from 'lucide-react';

export default function StudioTimeline({
  character,
  activeAnimation,
  actors = null,
  activeActorId = null,
  onSelectActor,
  onToggleActorVisible,
  onToggleActorLocked,
  layerVisibility = { char: true, bg: true, props: true, text: true },
  onToggleLayer,
  isAudioMuted = false,
  onToggleAudioMute,
  currentTime = 0,
  totalDuration = 5.0,
  animationBlocks = [],
  onSeek,
  onOpenDrawer,
  onAddCharacterRequest,
  voiceText = '',
  voiceVoice = 'Rohan',
  cameraState = null,
  onToggleCameraEnabled,
  onSelectCameraTrack,
  showToast = () => {}
}) {
  const actorTracks = Array.isArray(actors)
    ? actors
    : character
    ? [{
        uid: 'primary-actor',
        character,
        animation: activeAnimation,
        visible: layerVisibility?.char !== false,
        locked: false
      }]
    : [];

  // Track lock and mute states (fallback for standalone usage)
  const [trackStates, setTrackStates] = useState({
    char: { locked: false, visible: true },
    bg: { locked: false, visible: true },
    audio: { locked: false, muted: false }
  });
  const bgVisible = layerVisibility ? layerVisibility.bg !== false : trackStates.bg.visible;
  const audioMuted = typeof onToggleAudioMute === 'function' ? isAudioMuted : trackStates.audio.muted;

  const [isScrubbing, setIsScrubbing] = useState(false);
  const timelineTracksRef = useRef(null);

  // Playhead percentage calculation
  const playheadPercent = Math.min(100, Math.max(0, (currentTime / totalDuration) * 100));

  // Handle timeline seek based on mouse position
  const handleSeekFromEvent = useCallback((e) => {
    if (!timelineTracksRef.current) return;
    const rect = timelineTracksRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clampedX = Math.max(0, Math.min(rect.width, clickX));
    const newTime = (clampedX / rect.width) * totalDuration;
    if (onSeek) {
      onSeek(Math.max(0, Math.min(totalDuration, Number(newTime.toFixed(2)))));
    }
  }, [totalDuration, onSeek]);

  // Mouse scrubbing drag listeners
  useEffect(() => {
    if (!isScrubbing) return;

    const handleMouseMove = (e) => {
      handleSeekFromEvent(e);
    };

    const handleMouseUp = () => {
      setIsScrubbing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isScrubbing, handleSeekFromEvent]);

  // Generate 1-second interval labels for ruler
  const secondsMarkers = [];
  const numSeconds = Math.ceil(totalDuration);
  for (let i = 0; i <= numSeconds; i++) {
    secondsMarkers.push(i);
  }

  return (
    <div className="atd-timeline-container" style={{
      backgroundColor: '#0E0F12',
      maxWidth: '100%',
      overflowX: 'auto',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '8px 20px 12px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      userSelect: 'none',
      width: '100%',
      boxSizing: 'border-box'
    }}>
      {/* 1. Time Ruler Bar Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        height: '24px'
      }}>
        {/* Empty spacer matching the 180px track label width */}
        <div 
          className="atd-timeline-label-col"
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 8px'
          }}
        >
          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Tracks
          </span>
          <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#4285F4', fontFamily: 'monospace' }}>
            {currentTime.toFixed(2)}s
          </span>
        </div>

        {/* Time Ruler Scrubber Bar */}
        <div
          ref={timelineTracksRef}
          onMouseDown={(e) => {
            setIsScrubbing(true);
            handleSeekFromEvent(e);
          }}
          style={{
            position: 'relative',
            flex: 1,
            minWidth: 0,
            height: '24px',
            backgroundColor: '#08090B',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            cursor: 'ew-resize',
            overflow: 'visible'
          }}
        >
          {/* Seconds markers and tick marks */}
          {secondsMarkers.map((sec) => {
            const leftPct = (sec / totalDuration) * 100;
            if (leftPct > 100) return null;
            return (
              <React.Fragment key={sec}>
                {/* Major second tick & label */}
                <div style={{
                  position: 'absolute',
                  left: `${leftPct}%`,
                  top: 0,
                  bottom: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  transform: 'translateX(-50%)',
                  pointerEvents: 'none'
                }}>
                  <span style={{
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    color: 'rgba(255, 255, 255, 0.45)',
                    fontFamily: 'monospace',
                    lineHeight: '14px'
                  }}>
                    {sec}s
                  </span>
                  <div style={{
                    width: '1px',
                    height: '6px',
                    backgroundColor: 'rgba(255, 255, 255, 0.25)'
                  }} />
                </div>

                {/* Sub-second minor ticks (0.5s) */}
                {sec + 0.5 <= totalDuration && (
                  <div style={{
                    position: 'absolute',
                    left: `${((sec + 0.5) / totalDuration) * 100}%`,
                    bottom: 0,
                    width: '1px',
                    height: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    pointerEvents: 'none'
                  }} />
                )}
              </React.Fragment>
            );
          })}

          {/* Red Playhead Handle / Pointer on Ruler */}
          <div style={{
            position: 'absolute',
            left: `${playheadPercent}%`,
            top: 0,
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 30,
            pointerEvents: 'none'
          }}>
            {/* Playhead diamond / pointer */}
            <div style={{
              width: 0,
              height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderTop: '7px solid #ef4444',
              filter: 'drop-shadow(0 2px 4px rgba(239, 68, 68, 0.6))'
            }} />
          </div>
        </div>
      </div>

      {/* 2. Multi-Character Skeletal Motion Tracks */}
      {(actorTracks.length > 0 ? actorTracks : [null]).map((act, idx) => {
        const isActive = act ? (act.uid === activeActorId || idx === 0 && !activeActorId) : false;
        const rowCharName = act?.character?.name || 'No Character';
        const rowAnimName = (typeof act?.animation === 'string' ? act.animation : act?.animation?.name) || 'Idle';
        const rowVisible = act ? act.visible !== false : trackStates.char.visible;
        const rowLocked = act ? Boolean(act.locked) : trackStates.char.locked;

        return (
          <div key={act?.uid || 'empty-actor-track'} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div
              className="atd-timeline-label-col"
              onClick={() => act && onSelectActor && onSelectActor(act.uid)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '5px 8px',
                backgroundColor: isActive ? 'rgba(66, 133, 244, 0.14)' : 'rgba(255, 255, 255, 0.04)',
                borderRadius: '8px',
                border: isActive ? '1px solid rgba(66, 133, 244, 0.5)' : '1px solid rgba(255, 255, 255, 0.06)',
                cursor: act ? 'pointer' : 'default',
                flexShrink: 0
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                <User size={13} color={isActive ? '#60a5fa' : '#9ca3af'} />
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '90px'
                }}>
                  {rowCharName}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (act && onToggleActorVisible) onToggleActorVisible(act.uid);
                    else setTrackStates(p => ({ ...p, char: { ...p.char, visible: !p.char.visible } }));
                  }}
                  title={rowVisible ? 'Hide Actor' : 'Show Actor'}
                  style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: rowVisible ? 'rgba(255,255,255,0.6)' : '#ef4444' }}
                >
                  {rowVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (act && onToggleActorLocked) onToggleActorLocked(act.uid);
                    else setTrackStates(p => ({ ...p, char: { ...p.char, locked: !p.char.locked } }));
                  }}
                  title={rowLocked ? 'Unlock Actor' : 'Lock Actor'}
                  style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: rowLocked ? '#f59e0b' : 'rgba(255,255,255,0.4)' }}
                >
                  {rowLocked ? <Lock size={12} /> : <Unlock size={12} />}
                </button>
              </div>
            </div>

            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const newTime = (clickX / rect.width) * totalDuration;
                if (onSeek) onSeek(Math.max(0, Math.min(totalDuration, newTime)));
              }}
              style={{
                position: 'relative',
                flex: 1,
                minWidth: 0,
                height: act?.motionPath?.enabled ? '40px' : '32px',
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                overflow: 'hidden',
                cursor: 'pointer'
              }}
            >
              {act ? (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectActor) onSelectActor(act.uid);
                    if (onOpenDrawer) onOpenDrawer('characters');
                  }}
                  title="Click to change this character's animation"
                  style={{
                    position: 'absolute',
                    left: '0%',
                    top: act.motionPath?.enabled ? '2px' : 0,
                    width: '60%',
                    height: act.motionPath?.enabled ? '21px' : '100%',
                    backgroundColor: isActive ? 'rgba(66, 133, 244, 0.28)' : 'rgba(99, 102, 241, 0.22)',
                    border: isActive ? '1px solid rgba(66, 133, 244, 0.65)' : '1px solid rgba(99, 102, 241, 0.45)',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 8px',
                    gap: '6px',
                    boxSizing: 'border-box'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
                    <Film size={12} color="#60a5fa" />
                    <span style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      color: '#93c5fd',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {rowAnimName} ({act.animation?.durationSec || 2.5}s loop)
                    </span>
                  </div>
                  <span style={{ fontSize: '0.58rem', fontWeight: 700, color: 'rgba(147, 197, 253, 0.7)', backgroundColor: 'rgba(66,133,244,0.3)', padding: '1px 5px', borderRadius: '4px' }}>
                    {act.angle === 'front' ? 'Front Rig' : 'Rig Motion'}
                  </span>
                </div>
              ) : (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onOpenDrawer) onOpenDrawer('characters');
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    color: 'rgba(255, 255, 255, 0.35)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    border: '1px dashed rgba(255, 255, 255, 0.12)',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  <User size={12} />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>+ Click to add character</span>
                </div>
              )}

              <div style={{
                position: 'absolute',
                left: '60%',
                top: act?.motionPath?.enabled ? '2px' : 0,
                width: '40%',
                height: act?.motionPath?.enabled ? '21px' : '100%',
                backgroundColor: 'rgba(16, 185, 129, 0.18)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                padding: '0 8px',
                gap: '6px',
                boxSizing: 'border-box'
              }}>
                <Sparkles size={11} color="#34d399" />
                <span style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  color: '#6ee7b7',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  Idle Transition
                </span>
              </div>

              {/* Motion Path Clip Overlay if Actor has active Path */}
              {act?.motionPath?.enabled && (
                <div
                  title={`Motion Path (${act.motionPath.startTime || 0}s → ${((act.motionPath.startTime || 0) + (act.motionPath.duration || 3.5)).toFixed(1)}s)`}
                  style={{
                    position: 'absolute',
                    left: `${Math.min(95, ((act.motionPath.startTime || 0) / totalDuration) * 100)}%`,
                    width: `${Math.min(100, ((act.motionPath.duration || 3.5) / totalDuration) * 100)}%`,
                    bottom: '2px',
                    height: '12px',
                    backgroundColor: 'rgba(245, 158, 11, 0.85)',
                    border: '1px solid rgba(254, 243, 199, 0.8)',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '0 6px',
                    fontSize: '0.55rem',
                    fontWeight: 800,
                    color: '#111827',
                    pointerEvents: 'none',
                    zIndex: 5,
                    boxSizing: 'border-box'
                  }}
                >
                  <Route size={9} />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    Path A → B
                  </span>
                </div>
              )}

              <div style={{
                position: 'absolute',
                left: `${playheadPercent}%`,
                top: 0,
                bottom: 0,
                width: '2px',
                backgroundColor: '#ef4444',
                boxShadow: '0 0 8px rgba(239, 68, 68, 0.9)',
                pointerEvents: 'none',
                zIndex: 10
              }} />
            </div>

            <button
              type="button"
              onClick={() => {
                if (onAddCharacterRequest) onAddCharacterRequest();
                else if (onOpenDrawer) onOpenDrawer('characters');
              }}
              title="Add another character track"
              style={{
                width: '24px',
                height: '32px',
                borderRadius: '6px',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                color: '#34d399',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              <Plus size={13} />
            </button>
          </div>
        );
      })}

      {/* 3. Track 2: Background Plate / Visual Scene Track */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div 
          className="atd-timeline-label-col"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '5px 8px',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ImageIcon size={13} color="#34d399" />
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'rgba(255,255,255,0.8)' }}>
              Background Plate
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <button
              type="button"
              onClick={() => {
                if (onToggleLayer) onToggleLayer('bg', !bgVisible);
                else setTrackStates(p => ({ ...p, bg: { ...p.bg, visible: !p.bg.visible } }));
              }}
              title={bgVisible ? "Hide Background" : "Show Background"}
              style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: bgVisible ? 'rgba(255,255,255,0.6)' : '#ef4444' }}
            >
              {bgVisible ? <Eye size={12} /> : <EyeOff size={12} />}
            </button>
            <button
              type="button"
              onClick={() => setTrackStates(p => ({ ...p, bg: { ...p.bg, locked: !p.bg.locked } }))}
              title={trackStates.bg.locked ? "Unlock Track" : "Lock Track"}
              style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: trackStates.bg.locked ? '#f59e0b' : 'rgba(255,255,255,0.4)' }}
            >
              {trackStates.bg.locked ? <Lock size={12} /> : <Unlock size={12} />}
            </button>
          </div>
        </div>

        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const newTime = (clickX / rect.width) * totalDuration;
            if (onSeek) onSeek(Math.max(0, Math.min(totalDuration, newTime)));
          }}
          style={{
            position: 'relative',
            flex: 1,
            height: '26px',
            backgroundColor: 'rgba(0, 0, 0, 0.35)',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.04)',
            overflow: 'hidden',
            cursor: 'pointer'
          }}
        >
          {/* Background Plate Clip Block spanning the sequence */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              if (onOpenDrawer) onOpenDrawer('backgrounds');
            }}
            title="Click to change scene background plate"
            style={{
            position: 'absolute',
            left: '0%',
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(16, 185, 129, 0.16)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            borderRadius: '5px',
            display: 'flex',
            alignItems: 'center',
            padding: '0 8px',
            gap: '6px',
            boxSizing: 'border-box'
          }}>
            <ImageIcon size={11} color="#6ee7b7" />
            <span style={{ fontSize: '0.64rem', fontWeight: 600, color: '#a7f3d0' }}>
              Scene Environment (Active)
            </span>
          </div>

          <div style={{
            position: 'absolute',
            left: `${playheadPercent}%`,
            top: 0,
            bottom: 0,
            width: '2px',
            backgroundColor: '#ef4444',
            pointerEvents: 'none',
            zIndex: 10
          }} />
        </div>

        {/* Add Plate Quick Button */}
        <button
          type="button"
          onClick={() => {
            if (onOpenDrawer) onOpenDrawer('backgrounds');
            else showToast('Pick a new scene plate from the Backgrounds drawer', 'info');
          }}
          title="Change Scene Plate"
          style={{
            width: '24px',
            height: '26px',
            borderRadius: '6px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: 'rgba(255, 255, 255, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0
          }}
        >
          <Plus size={13} />
        </button>
      </div>

      {/* 3b. Camera Track (Frame A -> Frame B Pan/Zoom/Angle) */}
      {cameraState && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div
            className="atd-timeline-label-col"
            onClick={() => onSelectCameraTrack && onSelectCameraTrack()}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '5px 8px',
              backgroundColor: cameraState.showFrames ? 'rgba(249, 115, 22, 0.16)' : 'rgba(255, 255, 255, 0.04)',
              borderRadius: '8px',
              border: cameraState.showFrames ? '1px solid rgba(249, 115, 22, 0.5)' : '1px solid rgba(255, 255, 255, 0.06)',
              flexShrink: 0,
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
              <Camera size={13} color="#fb923c" />
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Camera A→B
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onToggleCameraEnabled) onToggleCameraEnabled();
              }}
              title={cameraState.enabled !== false ? 'Disable Scene Camera' : 'Enable Scene Camera'}
              style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: cameraState.enabled !== false ? '#fb923c' : '#ef4444' }}
            >
              {cameraState.enabled !== false ? <Eye size={12} /> : <EyeOff size={12} />}
            </button>
          </div>

          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const newTime = (clickX / rect.width) * totalDuration;
              if (onSeek) onSeek(Math.max(0, Math.min(totalDuration, newTime)));
            }}
            style={{
              position: 'relative',
              flex: 1,
              height: '24px',
              backgroundColor: 'rgba(0, 0, 0, 0.35)',
              borderRadius: '6px',
              border: '1px solid rgba(255, 255, 255, 0.04)',
              overflow: 'hidden',
              cursor: 'pointer'
            }}
          >
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (onSelectCameraTrack) onSelectCameraTrack();
              }}
              title="Click to toggle Frame A & Frame B viewfinder handles on canvas"
              style={{
                position: 'absolute',
                left: `${Math.min(95, ((cameraState.startTime || 0) / totalDuration) * 100)}%`,
                width: `${Math.min(100, ((cameraState.duration || totalDuration) / totalDuration) * 100)}%`,
                height: '100%',
                backgroundColor: cameraState.enabled !== false ? 'rgba(249, 115, 22, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                border: cameraState.enabled !== false ? '1px solid rgba(249, 115, 22, 0.5)' : '1px dashed rgba(255, 255, 255, 0.15)',
                borderRadius: '5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 8px',
                gap: '6px',
                boxSizing: 'border-box',
                cursor: 'pointer'
              }}
            >
              <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#fdba74', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {cameraState.nodeBEnabled
                  ? `Camera A (${cameraState.frameA?.zoom || 1}x) → B (${cameraState.frameB?.zoom || 1.5}x)`
                  : `Shot: ${cameraState.shotPreset || 'wide'} • ${cameraState.anglePreset || 'eye-level'}`}
              </span>
              {cameraState.nodeBEnabled && (
                <span style={{ fontSize: '0.54rem', fontWeight: 800, color: '#fb923c', backgroundColor: 'rgba(249,115,22,0.2)', padding: '1px 5px', borderRadius: '4px', flexShrink: 0 }}>
                  KEYFRAMED
                </span>
              )}
            </div>

            <div style={{
              position: 'absolute',
              left: `${playheadPercent}%`,
              top: 0,
              bottom: 0,
              width: '2px',
              backgroundColor: '#ef4444',
              pointerEvents: 'none',
              zIndex: 10
            }} />
          </div>

          <button
            type="button"
            onClick={() => onSelectCameraTrack && onSelectCameraTrack()}
            title="Edit Camera Frames A → B on Canvas"
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '6px',
              backgroundColor: cameraState.showFrames ? 'rgba(249, 115, 22, 0.25)' : 'rgba(255, 255, 255, 0.05)',
              border: cameraState.showFrames ? '1px solid rgba(249, 115, 22, 0.55)' : '1px solid rgba(255, 255, 255, 0.08)',
              color: cameraState.showFrames ? '#fb923c' : 'rgba(255, 255, 255, 0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            <Camera size={12} />
          </button>
        </div>
      )}

      {/* 4. Track 3: Dialogue / Voiceover Track */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div 
          className="atd-timeline-label-col"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '5px 8px',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Volume2 size={13} color="#a855f7" />
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'rgba(255,255,255,0.8)' }}>
              Dialogue Audio
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <button
              type="button"
              onClick={() => {
                if (onToggleAudioMute) onToggleAudioMute();
                else setTrackStates(p => ({ ...p, audio: { ...p.audio, muted: !p.audio.muted } }));
              }}
              title={audioMuted ? "Unmute Audio" : "Mute Audio"}
              style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: audioMuted ? '#ef4444' : 'rgba(255,255,255,0.6)' }}
            >
              {audioMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
            </button>
            <button
              type="button"
              onClick={() => setTrackStates(p => ({ ...p, audio: { ...p.audio, locked: !p.audio.locked } }))}
              title={trackStates.audio.locked ? "Unlock Track" : "Lock Track"}
              style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: trackStates.audio.locked ? '#f59e0b' : 'rgba(255,255,255,0.4)' }}
            >
              {trackStates.audio.locked ? <Lock size={12} /> : <Unlock size={12} />}
            </button>
          </div>
        </div>

        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const newTime = (clickX / rect.width) * totalDuration;
            if (onSeek) onSeek(Math.max(0, Math.min(totalDuration, newTime)));
          }}
          style={{
            position: 'relative',
            flex: 1,
            height: '24px',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.04)',
            overflow: 'hidden',
            cursor: 'pointer'
          }}
        >
          {/* Audio Clip Block */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              if ('speechSynthesis' in window) {
                if (window.speechSynthesis.speaking) {
                  window.speechSynthesis.cancel();
                  showToast('Paused voiceover dialogue', 'info');
                } else {
                  const speechStr = voiceText || 'Long ago, deep in the sacred river valley, lived Deepak...';
                  const u = new SpeechSynthesisUtterance(speechStr);
                  u.rate = 1.0;
                  u.pitch = (voiceVoice === 'Priya' || voiceVoice === 'Aditi') ? 1.15 : 0.95;
                  window.speechSynthesis.speak(u);
                  showToast(`Playing dialogue: "${speechStr.substring(0, 36)}..."`, 'success');
                }
              }
            }}
            title="Click to audition voiceover speech"
            style={{
            position: 'absolute',
            left: '8%',
            width: '74%',
            height: '100%',
            backgroundColor: 'rgba(168, 85, 247, 0.22)',
            border: '1px solid rgba(168, 85, 247, 0.45)',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 8px',
            fontSize: '0.62rem',
            color: '#d8b4fe',
            boxSizing: 'border-box',
            cursor: 'pointer'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0, overflow: 'hidden' }}>
              <Music size={11} color="#c084fc" />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {voiceText ? `Voiceover: "${voiceText.substring(0, 32)}..."` : 'Voiceover Track (AI Speech Sync)'}
              </span>
            </div>
            {/* Waveform graphic representation */}
            <svg width="48" height="12" viewBox="0 0 48 12" fill="none" style={{ flexShrink: 0 }}>
              <path d="M0 6 Q 4 1, 8 6 T 16 6 T 24 6 T 32 6 T 40 6 T 48 6" stroke="#c084fc" strokeWidth="1.5" />
            </svg>
          </div>

          <div style={{
            position: 'absolute',
            left: `${playheadPercent}%`,
            top: 0,
            bottom: 0,
            width: '2px',
            backgroundColor: '#ef4444',
            pointerEvents: 'none',
            zIndex: 10
          }} />
        </div>

        {/* Add Audio Quick Button */}
        <button
          type="button"
          onClick={() => {
            if (onOpenDrawer) onOpenDrawer('audio-gen');
            else showToast('Synthesize voiceover speech in the Audio Gen drawer', 'info');
          }}
          title="Add Dialogue Audio"
          style={{
            width: '24px',
            height: '24px',
            borderRadius: '6px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: 'rgba(255, 255, 255, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0
          }}
        >
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
}
