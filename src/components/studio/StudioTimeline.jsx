import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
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
  Route,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Play,
  Square
} from 'lucide-react';
import { speakDialogue, stopDialogue } from '../../utils/audioEngine';
import DialogueAudioModal from './DialogueAudioModal';

function TrackOrderButtons({ onMoveUp, onMoveDown, disableUp, disableDown }) {
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: '1px', flexShrink: 0 }}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        disabled={disableUp}
        onClick={onMoveUp}
        title="Move Track Up"
        aria-label="Move Track Up"
        style={{
          background: 'none',
          border: 'none',
          padding: 0,
          lineHeight: 1,
          cursor: disableUp ? 'default' : 'pointer',
          color: disableUp ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.55)',
          display: 'flex'
        }}
      >
        <ArrowUp size={9} />
      </button>
      <button
        type="button"
        disabled={disableDown}
        onClick={onMoveDown}
        title="Move Track Down"
        aria-label="Move Track Down"
        style={{
          background: 'none',
          border: 'none',
          padding: 0,
          lineHeight: 1,
          cursor: disableDown ? 'default' : 'pointer',
          color: disableDown ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.55)',
          display: 'flex'
        }}
      >
        <ArrowDown size={9} />
      </button>
    </div>
  );
}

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
  audioVolume = 80,
  audioTrack = null,
  audioClips = null,
  onAddAudioClip,
  onUpdateAudioClip,
  onDuplicateAudioClip,
  onDeleteAudioClip,
  isAudioPlaying = false,
  playingAudioClipId = null,
  onToggleAudioPlay,
  panelHeight = 215,
  isCollapsed: controlledCollapsed,
  onToggleCollapse,
  currentTime = 0,
  totalDuration = 5.0,
  onSeek,
  onOpenDrawer,
  onAddCharacterRequest,
  voiceText = '',
  voiceVoice = 'Rohan',
  cameraState = null,
  onToggleCameraEnabled,
  onSelectCameraTrack,
  onSelectBgTrack,
  activeLayerType = null,
  showToast = () => {}
}) {
  const actorTracks = useMemo(() => (
    Array.isArray(actors)
      ? actors
      : character
      ? [{
          uid: 'primary-actor',
          character,
          animation: activeAnimation,
          visible: layerVisibility?.char !== false,
          locked: false
        }]
      : []
  ), [actors, character, activeAnimation, layerVisibility?.char]);

  // Collapse fallback for standalone usage
  const [localCollapsed, setLocalCollapsed] = useState(false);
  const isCollapsed = typeof controlledCollapsed === 'boolean' ? controlledCollapsed : localCollapsed;
  const toggleCollapsed = () => {
    if (onToggleCollapse) onToggleCollapse();
    else setLocalCollapsed(c => !c);
  };

  // Track lock and mute states (fallback for standalone usage)
  const [trackStates, setTrackStates] = useState({
    char: { locked: false, visible: true },
    bg: { locked: false, visible: true },
    audio: { locked: false, muted: false }
  });
  const bgVisible = layerVisibility ? layerVisibility.bg !== false : trackStates.bg.visible;
  const audioMuted = typeof onToggleAudioMute === 'function' ? isAudioMuted : trackStates.audio.muted;

  // Standalone audio clips fallback when parent does not manage `audioClips`
  const [localAudioClips, setLocalAudioClips] = useState(null);
  const resolvedAudioClips = useMemo(() => {
    if (Array.isArray(audioClips)) return audioClips;
    if (Array.isArray(localAudioClips)) return localAudioClips;
    if (!audioTrack?.url && !String(voiceText || '').trim()) {
      return [];
    }
    return [{
      id: 'standalone-audio-1',
      kind: audioTrack?.url ? (audioTrack.kind || 'upload') : 'tts',
      title: audioTrack?.title || `Voiceover (${voiceVoice})`,
      text: voiceText,
      voiceId: voiceVoice,
      url: audioTrack?.url || null,
      startTime: 0.4,
      duration: 3.7,
      trimStart: 0,
      sourceDuration: audioTrack?.duration || 4.0,
      gain: 100,
      muted: false
    }];
  }, [audioClips, localAudioClips, audioTrack, voiceText, voiceVoice]);

  const handleAddClip = (clipInput) => {
    if (onAddAudioClip) {
      onAddAudioClip(clipInput);
      return;
    }
    setLocalAudioClips(prev => [
      ...(prev || resolvedAudioClips),
      { id: `local-clip-${Date.now()}`, ...clipInput }
    ]);
  };

  const handleUpdateClip = (clipId, patch) => {
    if (onUpdateAudioClip) {
      onUpdateAudioClip(clipId, patch);
      return;
    }
    setLocalAudioClips(prev => (prev || resolvedAudioClips).map(c => (c.id === clipId ? { ...c, ...patch } : c)));
  };

  const handleDuplicateClip = (clipId) => {
    if (onDuplicateAudioClip) {
      onDuplicateAudioClip(clipId);
      return;
    }
    const list = localAudioClips || resolvedAudioClips;
    const src = list.find(c => c.id === clipId);
    if (!src) return;
    setLocalAudioClips([
      ...list,
      { ...src, id: `local-clip-${Date.now()}`, title: `${src.title} (Copy)`, startTime: Math.min(totalDuration - 0.5, src.startTime + 0.5) }
    ]);
  };

  const handleDeleteClip = (clipId) => {
    if (onDeleteAudioClip) {
      onDeleteAudioClip(clipId);
      return;
    }
    setLocalAudioClips(prev => (prev || resolvedAudioClips).filter(c => c.id !== clipId));
  };

  // Dialogue Audio Add / Edit Modal state
  const [audioModalState, setAudioModalState] = useState(null); // { mode: 'add'|'edit', clip?: object }

  // Dynamic Reorderable Track Keys (Actor(s), Background, Camera, Dialogue Audio)
  const [trackOrder, setTrackOrder] = useState(['actor-empty', 'background', 'camera', 'audio']);
  const [draggedTrackKey, setDraggedTrackKey] = useState(null);
  const [dragOverTrackKey, setDragOverTrackKey] = useState(null);

  const orderedTrackKeys = useMemo(() => {
    const actorKeys = actorTracks.length > 0 ? actorTracks.map(a => `actor:${a.uid}`) : ['actor-empty'];
    const baseKeys = [
      ...actorKeys,
      'background',
      ...(cameraState ? ['camera'] : []),
      'audio'
    ];
    const baseSet = new Set(baseKeys);
    const ordered = trackOrder.filter(k => baseSet.has(k));
    const orderedSet = new Set(ordered);
    for (const k of baseKeys) {
      if (!orderedSet.has(k)) {
        // Insert new actor tracks before 'background' when present
        if (k.startsWith('actor')) {
          const bgIdx = ordered.indexOf('background');
          if (bgIdx >= 0) ordered.splice(bgIdx, 0, k);
          else ordered.unshift(k);
        } else {
          ordered.push(k);
        }
      }
    }
    return ordered;
  }, [actorTracks, cameraState, trackOrder]);

  const moveTrack = (key, delta) => {
    const idx = orderedTrackKeys.indexOf(key);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= orderedTrackKeys.length) return;
    const next = [...orderedTrackKeys];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    setTrackOrder(next);
  };

  const reorderTracks = (fromKey, toKey) => {
    if (!fromKey || !toKey || fromKey === toKey) return;
    const fromIdx = orderedTrackKeys.indexOf(fromKey);
    const toIdx = orderedTrackKeys.indexOf(toKey);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...orderedTrackKeys];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setTrackOrder(next);
  };

  // Timeline Scrubbing State
  const [isScrubbing, setIsScrubbing] = useState(false);
  const timelineTracksRef = useRef(null);
  const playheadPercent = Math.min(100, Math.max(0, (currentTime / totalDuration) * 100));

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

  useEffect(() => {
    if (!isScrubbing) return undefined;
    const handlePointerMove = (e) => handleSeekFromEvent(e);
    const handlePointerUp = () => setIsScrubbing(false);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isScrubbing, handleSeekFromEvent]);

  const seekOnTrackClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * totalDuration;
    if (onSeek) onSeek(Math.max(0, Math.min(totalDuration, Number(newTime.toFixed(2)))));
  };

  // Generate 1-second interval labels for ruler
  const secondsMarkers = [];
  const numSeconds = Math.ceil(totalDuration);
  for (let i = 0; i <= numSeconds; i++) {
    secondsMarkers.push(i);
  }

  const renderTrackRow = (trackKey, rowIdx, totalRows) => {
    const isDropTarget = dragOverTrackKey === trackKey && draggedTrackKey !== trackKey;
    const dragProps = {
      draggable: true,
      onDragStart: (e) => {
        setDraggedTrackKey(trackKey);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', trackKey);
      },
      onDragOver: (e) => {
        e.preventDefault();
        if (draggedTrackKey && draggedTrackKey !== trackKey) {
          setDragOverTrackKey(trackKey);
        }
      },
      onDrop: (e) => {
        e.preventDefault();
        const fromKey = draggedTrackKey || e.dataTransfer.getData('text/plain');
        reorderTracks(fromKey, trackKey);
        setDraggedTrackKey(null);
        setDragOverTrackKey(null);
      },
      onDragEnd: () => {
        setDraggedTrackKey(null);
        setDragOverTrackKey(null);
      }
    };

    const rowWrapperStyle = {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      borderRadius: '8px',
      outline: isDropTarget ? '1.5px dashed #60a5fa' : 'none',
      backgroundColor: isDropTarget ? 'rgba(66, 133, 244, 0.08)' : 'transparent',
      opacity: draggedTrackKey === trackKey ? 0.5 : 1,
      flexShrink: 0
    };

    // 1. Actor / Character Motion Track
    if (trackKey === 'actor-empty' || trackKey.startsWith('actor:')) {
      const uid = trackKey.startsWith('actor:') ? trackKey.slice(6) : null;
      const act = uid ? actorTracks.find(a => a.uid === uid) : null;
      const isActive = activeLayerType !== 'background' && (act ? (act.uid === activeActorId || (!activeActorId && act.uid === actorTracks[0]?.uid)) : false);
      const rowCharName = act?.character?.name || 'No Character';
      const rowAnimName = (typeof act?.animation === 'string' ? act.animation : act?.animation?.name) || 'Idle';
      const rowVisible = act ? act.visible !== false : trackStates.char.visible;
      const rowLocked = act ? Boolean(act.locked) : trackStates.char.locked;

      return (
        <div key={trackKey} data-track-key={trackKey} {...dragProps} style={rowWrapperStyle}>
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
              cursor: act ? 'pointer' : 'grab',
              flexShrink: 0
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
              <GripVertical className="atd-timeline-grip" size={11} color="rgba(255,255,255,0.28)" style={{ flexShrink: 0, cursor: 'grab' }} />
              <User size={12} color={isActive ? '#60a5fa' : '#9ca3af'} style={{ flexShrink: 0 }} />
              <span style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#fff',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '104px'
              }}>
                {rowCharName}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <TrackOrderButtons
                onMoveUp={() => moveTrack(trackKey, -1)}
                onMoveDown={() => moveTrack(trackKey, 1)}
                disableUp={rowIdx === 0}
                disableDown={rowIdx === totalRows - 1}
              />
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
                className="atd-timeline-lock"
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
            onClick={seekOnTrackClick}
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
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#93c5fd', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {[
                      rowAnimName,
                      act.handAnimation ? '+Hands' : null,
                      act.legAnimation ? '+Legs' : null,
                      act.expressionAnimation ? '+Face' : null,
                      act.isSpeaking ? 'Speaking' : null
                    ].filter(Boolean).join(' • ')} ({act.animation?.durationSec || 2.5}s loop)
                  </span>
                </div>
                <span className="atd-hide-mobile" style={{ fontSize: '0.58rem', fontWeight: 700, color: 'rgba(147, 197, 253, 0.7)', backgroundColor: 'rgba(66,133,244,0.3)', padding: '1px 5px', borderRadius: '4px', whiteSpace: 'nowrap', flexShrink: 0 }}>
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

            {act && (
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
                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#6ee7b7', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Idle Transition
                </span>
              </div>
            )}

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
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Path A → B</span>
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
              width: '28px',
              height: '28px',
              borderRadius: '7px',
              backgroundColor: 'rgba(16, 185, 129, 0.14)',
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
    }

    // 2. Background Plate Track
    if (trackKey === 'background') {
      return (
        <div key={trackKey} data-track-key={trackKey} {...dragProps} style={rowWrapperStyle}>
          <div
            className="atd-timeline-label-col"
            onClick={() => { if (onSelectBgTrack) onSelectBgTrack(); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '5px 8px',
              backgroundColor: activeLayerType === 'background' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
              borderRadius: '8px',
              border: activeLayerType === 'background' ? '1px solid rgba(16, 185, 129, 0.45)' : '1px solid rgba(255, 255, 255, 0.06)',
              flexShrink: 0,
              cursor: onSelectBgTrack ? 'pointer' : 'grab'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
              <GripVertical className="atd-timeline-grip" size={11} color="rgba(255,255,255,0.28)" style={{ flexShrink: 0, cursor: 'grab' }} />
              <ImageIcon size={12} color="#34d399" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: activeLayerType === 'background' ? '#6ee7b7' : 'rgba(255,255,255,0.82)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Background Plate
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <TrackOrderButtons
                onMoveUp={() => moveTrack(trackKey, -1)}
                onMoveDown={() => moveTrack(trackKey, 1)}
                disableUp={rowIdx === 0}
                disableDown={rowIdx === totalRows - 1}
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onToggleLayer) onToggleLayer('bg', !bgVisible);
                  else setTrackStates(p => ({ ...p, bg: { ...p.bg, visible: !p.bg.visible } }));
                }}
                title={bgVisible ? 'Hide Background' : 'Show Background'}
                style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: bgVisible ? 'rgba(255,255,255,0.6)' : '#ef4444' }}
              >
                {bgVisible ? <Eye size={12} /> : <EyeOff size={12} />}
              </button>
              <button
                type="button"
                className="atd-timeline-lock"
                onClick={(e) => {
                  e.stopPropagation();
                  setTrackStates(p => ({ ...p, bg: { ...p.bg, locked: !p.bg.locked } }));
                }}
                title={trackStates.bg.locked ? 'Unlock Track' : 'Lock Track'}
                style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: trackStates.bg.locked ? '#f59e0b' : 'rgba(255,255,255,0.4)' }}
              >
                {trackStates.bg.locked ? <Lock size={12} /> : <Unlock size={12} />}
              </button>
            </div>
          </div>

          <div
            onClick={seekOnTrackClick}
            style={{
              position: 'relative',
              flex: 1,
              minWidth: 0,
              height: '28px',
              backgroundColor: 'rgba(0, 0, 0, 0.35)',
              borderRadius: '7px',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              overflow: 'hidden',
              cursor: 'pointer'
            }}
          >
            <div
              data-timeline-bg-clip="true"
              onClick={(e) => {
                e.stopPropagation();
                if (onSelectBgTrack) onSelectBgTrack();
                else if (onOpenDrawer) onOpenDrawer('assets');
              }}
              title="Click to edit background plate properties"
              style={{
                position: 'absolute',
                left: '0%',
                width: '100%',
                height: '100%',
                backgroundColor: activeLayerType === 'background' ? 'rgba(16, 185, 129, 0.25)' : 'rgba(16, 185, 129, 0.16)',
                border: activeLayerType === 'background' ? '1px solid rgba(16, 185, 129, 0.6)' : '1px solid rgba(16, 185, 129, 0.35)',
                borderRadius: '5px',
                display: 'flex',
                alignItems: 'center',
                padding: '0 8px',
                gap: '6px',
                boxSizing: 'border-box',
                cursor: 'pointer'
              }}
            >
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

          <button
            type="button"
            onClick={() => {
              if (onOpenDrawer) onOpenDrawer('assets');
              else showToast('Pick a new scene plate from the Backdrops drawer', 'info');
            }}
            title="Change Scene Plate"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '7px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: 'rgba(255, 255, 255, 0.65)',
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
    }

    // 3. Camera A->B Track
    if (trackKey === 'camera' && cameraState) {
      return (
        <div key={trackKey} data-track-key={trackKey} {...dragProps} style={rowWrapperStyle}>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
              <GripVertical className="atd-timeline-grip" size={11} color="rgba(255,255,255,0.28)" style={{ flexShrink: 0, cursor: 'grab' }} />
              <Camera size={12} color="#fb923c" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Camera A→B
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <TrackOrderButtons
                onMoveUp={() => moveTrack(trackKey, -1)}
                onMoveDown={() => moveTrack(trackKey, 1)}
                disableUp={rowIdx === 0}
                disableDown={rowIdx === totalRows - 1}
              />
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
          </div>

          <div
            onClick={seekOnTrackClick}
            style={{
              position: 'relative',
              flex: 1,
              minWidth: 0,
              height: '28px',
              backgroundColor: 'rgba(0, 0, 0, 0.35)',
              borderRadius: '7px',
              border: '1px solid rgba(255, 255, 255, 0.05)',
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
              width: '28px',
              height: '28px',
              borderRadius: '7px',
              backgroundColor: cameraState.showFrames ? 'rgba(249, 115, 22, 0.25)' : 'rgba(255, 255, 255, 0.05)',
              border: cameraState.showFrames ? '1px solid rgba(249, 115, 22, 0.55)' : '1px solid rgba(255, 255, 255, 0.08)',
              color: cameraState.showFrames ? '#fb923c' : 'rgba(255, 255, 255, 0.65)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            <Camera size={13} />
          </button>
        </div>
      );
    }

    // 4. Dialogue Audio Multi-Clip Interactive Track (auto-lanes overlapping clips cleanly)
    const audioLanes = [];
    const placedAudioClips = resolvedAudioClips.map((c) => {
      const s = Number(c.startTime || 0);
      const e = s + Number(c.duration || 0.3);
      let laneIdx = audioLanes.findIndex((laneEnd) => s >= laneEnd - 0.05);
      if (laneIdx === -1) {
        laneIdx = audioLanes.length;
        audioLanes.push(e);
      } else {
        audioLanes[laneIdx] = Math.max(audioLanes[laneIdx], e);
      }
      return { clip: c, laneIdx };
    });
    const numAudioLanes = Math.max(1, audioLanes.length);
    const audioTrackHeight = resolvedAudioClips.length === 0 ? 30 : Math.max(30, numAudioLanes * 26 + 4);

    return (
      <div key={trackKey} data-track-key="audio" {...dragProps} style={rowWrapperStyle}>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
            <GripVertical className="atd-timeline-grip" size={11} color="rgba(255,255,255,0.28)" style={{ flexShrink: 0, cursor: 'grab' }} />
            <Volume2 size={12} color="#a855f7" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'rgba(255,255,255,0.82)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Dialogue Audio
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <TrackOrderButtons
              onMoveUp={() => moveTrack(trackKey, -1)}
              onMoveDown={() => moveTrack(trackKey, 1)}
              disableUp={rowIdx === 0}
              disableDown={rowIdx === totalRows - 1}
            />
            <button
              type="button"
              onClick={() => {
                if (onToggleAudioMute) onToggleAudioMute();
                else setTrackStates(p => ({ ...p, audio: { ...p.audio, muted: !p.audio.muted } }));
              }}
              title={audioMuted ? 'Unmute Audio' : 'Mute Audio'}
              style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: audioMuted ? '#ef4444' : 'rgba(255,255,255,0.6)' }}
            >
              {audioMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
            </button>
            <button
              type="button"
              className="atd-timeline-lock"
              onClick={() => setTrackStates(p => ({ ...p, audio: { ...p.audio, locked: !p.audio.locked } }))}
              title={trackStates.audio.locked ? 'Unlock Track' : 'Lock Track'}
              style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: trackStates.audio.locked ? '#f59e0b' : 'rgba(255,255,255,0.4)' }}
            >
              {trackStates.audio.locked ? <Lock size={12} /> : <Unlock size={12} />}
            </button>
          </div>
        </div>

        <div
          onClick={seekOnTrackClick}
          style={{
            position: 'relative',
            flex: 1,
            minWidth: 0,
            height: `${audioTrackHeight}px`,
            backgroundColor: 'rgba(0, 0, 0, 0.35)',
            borderRadius: '7px',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            overflow: 'hidden',
            cursor: 'pointer'
          }}
        >
          {resolvedAudioClips.length === 0 ? (
            <div
              onClick={(e) => {
                e.stopPropagation();
                setAudioModalState({ mode: 'add', defaultStartTime: currentTime });
              }}
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                color: 'rgba(216, 180, 254, 0.55)',
                fontSize: '0.68rem',
                fontWeight: 600,
                border: '1px dashed rgba(168, 85, 247, 0.28)',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              <Plus size={12} />
              <span>Click + to add Dialogue Audio / SFX clip</span>
            </div>
          ) : (
            placedAudioClips.map(({ clip, laneIdx }, clipIdx) => {
              const clipLeftPct = Math.max(0, Math.min(96, (clip.startTime / totalDuration) * 100));
              const clipWidthPct = Math.max(6, Math.min(100 - clipLeftPct, (clip.duration / totalDuration) * 100));
              const isClipPlaying = isAudioPlaying && (playingAudioClipId === clip.id || (!playingAudioClipId && clipIdx === 0));
              const clipIsMuted = audioMuted || audioVolume <= 0 || clip.muted || (clip.gain ?? 100) <= 0;

              return (
                <div
                  key={clip.id}
                  data-testid={`audio-clip-${clip.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setAudioModalState({ mode: 'edit', clipId: clip.id });
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    setAudioModalState({ mode: 'edit', clipId: clip.id });
                  }}
                  title="Click or double-click to edit, trim, adjust gain, duplicate, or delete audio clip"
                  style={{
                    position: 'absolute',
                    left: `${clipLeftPct}%`,
                    width: `${clipWidthPct}%`,
                    top: `${laneIdx * 26 + 2}px`,
                    height: '24px',
                    backgroundColor: clipIsMuted
                      ? '#2b151a'
                      : isClipPlaying
                      ? '#431d6e'
                      : '#2a1842',
                    border: clipIsMuted
                      ? '1px solid rgba(239, 68, 68, 0.5)'
                      : isClipPlaying
                      ? '1px solid #c084fc'
                      : '1px solid rgba(168, 85, 247, 0.5)',
                    borderRadius: '5px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 6px',
                    gap: '4px',
                    fontSize: '0.62rem',
                    color: clipIsMuted ? '#fca5a5' : '#e9d5ff',
                    boxSizing: 'border-box',
                    cursor: 'pointer',
                    opacity: clipIsMuted ? 0.78 : 1,
                    overflow: 'hidden',
                    zIndex: isClipPlaying ? 4 : 2
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0, overflow: 'hidden' }}>
                    <button
                      type="button"
                      data-testid={`audio-clip-play-${clip.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (clipIsMuted) {
                          showToast('Dialogue audio clip is muted — unmute or raise gain first', 'warning');
                          return;
                        }
                        if (onToggleAudioPlay) {
                          onToggleAudioPlay(clip);
                          return;
                        }
                        const speechStr = clip.text || voiceText || 'Long ago, deep in the sacred river valley, lived Deepak...';
                        if (typeof window !== 'undefined' && window.speechSynthesis?.speaking) {
                          stopDialogue();
                        } else {
                          speakDialogue({ text: speechStr, voiceId: clip.voiceId || voiceVoice, volume: audioVolume });
                        }
                      }}
                      title={isClipPlaying ? 'Stop clip preview' : 'Play clip preview'}
                      style={{
                        background: 'rgba(168, 85, 247, 0.24)',
                        border: 'none',
                        borderRadius: '4px',
                        width: '16px',
                        height: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#e9d5ff',
                        cursor: 'pointer',
                        flexShrink: 0,
                        padding: 0
                      }}
                    >
                      {isClipPlaying ? <Square size={8} /> : <Play size={8} />}
                    </button>
                    <Music size={10} color={clipIsMuted ? '#f87171' : '#c084fc'} style={{ flexShrink: 0 }} />
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {audioMuted ? 'Audio Muted • ' : clip.muted ? 'Muted • ' : isClipPlaying ? 'Playing: ' : ''}
                      {clip.title}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    {(clip.gain ?? 100) !== 100 && (
                      <span style={{ fontSize: '0.54rem', fontWeight: 700, padding: '0 4px', borderRadius: '3px', backgroundColor: 'rgba(0,0,0,0.35)' }}>
                        {clip.gain}%
                      </span>
                    )}
                    <svg className="atd-hide-mobile" width="32" height="10" viewBox="0 0 48 12" fill="none" style={{ flexShrink: 0 }}>
                      <path d="M0 6 Q 4 1, 8 6 T 16 6 T 24 6 T 32 6 T 40 6 T 48 6" stroke={clipIsMuted ? '#f87171' : '#c084fc'} strokeWidth="1.5" />
                    </svg>
                  </div>
                </div>
              );
            })
          )}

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

        {/* Add Dialogue Audio Clip Button (+) */}
        <button
          type="button"
          data-testid="dialogue-audio-add-btn"
          onClick={() => setAudioModalState({ mode: 'add', defaultStartTime: currentTime })}
          title="Add Audio Clip (Upload MP3/WAV, Voiceover TTS, or SFX)"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '7px',
            backgroundColor: 'rgba(168, 85, 247, 0.16)',
            border: '1px solid rgba(168, 85, 247, 0.42)',
            color: '#d8b4fe',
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
  };

  const activeModalClip = audioModalState?.mode === 'edit'
    ? resolvedAudioClips.find(c => c.id === audioModalState.clipId) || null
    : null;

  return (
    <div
      className="atd-timeline-container"
      style={{
        backgroundColor: '#0E0F12',
        maxWidth: '100%',
        height: isCollapsed ? 'auto' : `${Math.max(88, Number(panelHeight) || 215)}px`,
        overflowX: 'auto',
        overflowY: 'hidden',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '6px 14px 8px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        userSelect: 'none',
        width: '100%',
        boxSizing: 'border-box'
      }}
    >
      {/* 1. Pinned Tracks Header & Time Ruler Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        height: '24px',
        flexShrink: 0
      }}>
        <div
          className="atd-timeline-label-col"
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 6px',
            gap: '6px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <button
              type="button"
              data-testid="timeline-collapse-btn"
              onClick={toggleCollapsed}
              title={isCollapsed ? 'Expand Tracks Panel' : 'Collapse Tracks Panel'}
              aria-label={isCollapsed ? 'Expand Tracks Panel' : 'Collapse Tracks Panel'}
              style={{
                background: 'rgba(255, 255, 255, 0.07)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '5px',
                color: 'rgba(255, 255, 255, 0.8)',
                cursor: 'pointer',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
                flexShrink: 0
              }}
            >
              {isCollapsed ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
            <span className="atd-timeline-tracks-title" style={{ fontSize: '0.68rem', fontWeight: 800, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
              Tracks
            </span>
          </div>
          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#60a5fa', fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
            {currentTime.toFixed(2)}s
          </span>
        </div>

        {/* Time Ruler Scrubber Bar */}
        <div
          ref={timelineTracksRef}
          onPointerDown={(e) => {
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
            touchAction: 'none',
            overflow: 'visible'
          }}
        >
          {secondsMarkers.map((sec) => {
            const leftPct = (sec / totalDuration) * 100;
            if (leftPct > 100) return null;
            const isStart = sec === 0;
            const isEnd = leftPct >= 99.5;
            return (
              <React.Fragment key={sec}>
                <div style={{
                  position: 'absolute',
                  left: isStart ? '4px' : isEnd ? 'calc(100% - 4px)' : `${leftPct}%`,
                  top: 0,
                  bottom: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isStart ? 'flex-start' : isEnd ? 'flex-end' : 'center',
                  transform: isStart ? 'none' : isEnd ? 'translateX(-100%)' : 'translateX(-50%)',
                  pointerEvents: 'none'
                }}>
                  <span style={{ fontSize: '0.62rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.45)', fontFamily: 'monospace', lineHeight: '14px' }}>
                    {sec}s
                  </span>
                  <div style={{ width: '1px', height: '6px', backgroundColor: 'rgba(255, 255, 255, 0.25)' }} />
                </div>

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

      {/* 2. Scrollable & Reorderable Tracks List (hidden when collapsed) */}
      {!isCollapsed && (
        <div
          data-testid="timeline-tracks-scroll"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            paddingRight: '2px'
          }}
        >
          {orderedTrackKeys.map((k, idx) => renderTrackRow(k, idx, orderedTrackKeys.length))}
        </div>
      )}

      {/* 3. Dialogue Audio Clip Add / Edit Inspector Modal */}
      {audioModalState && (audioModalState.mode === 'add' || activeModalClip) && (
        <DialogueAudioModal
          mode={audioModalState.mode}
          clip={activeModalClip}
          defaultStartTime={audioModalState.defaultStartTime ?? currentTime}
          totalDuration={totalDuration}
          defaultVoiceText={voiceText}
          defaultVoiceId={voiceVoice}
          masterVolume={audioVolume}
          isMasterMuted={audioMuted}
          onClose={() => setAudioModalState(null)}
          onAddClip={handleAddClip}
          onUpdateClip={handleUpdateClip}
          onDuplicateClip={handleDuplicateClip}
          onDeleteClip={handleDeleteClip}
        />
      )}
    </div>
  );
}
