import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Upload,
  Sparkles,
  Mic,
  Play,
  Square,
  Copy,
  Trash2,
  Music
} from 'lucide-react';
import {
  SFX_PRESETS,
  createSynthesizedWavUrl,
  speakDialogue,
  stopDialogue
} from '../../utils/audioEngine';

const VOICE_OPTIONS = [
  { id: 'Rohan', label: 'Rohan (Hindi / English Narrative Warm)' },
  { id: 'Aditi', label: 'Aditi (Expressive Storyteller)' },
  { id: 'Kabir', label: 'Kabir (Deep & Resonant Elder)' },
  { id: 'Priya', label: 'Priya (Bright & Energetic)' },
  { id: 'Elara', label: 'Elara (Cinematic Narrator)' }
];

/**
 * Modal inspector for adding new Dialogue Audio clips (TTS Voiceover, File Upload, SFX)
 * and editing/replacing, trimming, gaining, muting, duplicating, or deleting existing clips.
 */
export default function DialogueAudioModal({
  mode = 'add', // 'add' | 'edit'
  clip = null,
  defaultStartTime = 0,
  totalDuration = 5.0,
  defaultVoiceText = '',
  defaultVoiceId = 'Rohan',
  masterVolume = 80,
  isMasterMuted = false,
  onClose,
  onAddClip,
  onUpdateClip,
  onDuplicateClip,
  onDeleteClip
}) {
  const initialTab = mode === 'edit' && clip
    ? (clip.kind === 'upload' ? 'upload' : clip.kind === 'sfx' ? 'sfx' : 'tts')
    : 'tts';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [title, setTitle] = useState(clip?.title || 'Voiceover Dialogue');
  const [text, setText] = useState(clip?.text ?? defaultVoiceText ?? 'Long ago, deep in the sacred river valley...');
  const [voiceId, setVoiceId] = useState(clip?.voiceId || defaultVoiceId || 'Rohan');
  const [url, setUrl] = useState(clip?.url || null);
  const [kind, setKind] = useState(clip?.kind || 'tts');
  const [sourceDuration, setSourceDuration] = useState(clip?.sourceDuration || clip?.duration || 3.5);
  const [startTime, setStartTime] = useState(
    clip ? Number(clip.startTime || 0) : Math.max(0, Math.min(totalDuration - 0.5, Number(defaultStartTime || 0)))
  );
  const [duration, setDuration] = useState(
    clip ? Number(clip.duration || 2.5) : Math.min(2.8, totalDuration)
  );
  const [trimStart, setTrimStart] = useState(clip ? Number(clip.trimStart || 0) : 0);
  const [gain, setGain] = useState(clip ? Number(clip.gain ?? 100) : 100);
  const [muted, setMuted] = useState(Boolean(clip?.muted));
  const [isPreviewing, setIsPreviewing] = useState(false);

  const fileInputRef = useRef(null);
  const previewAudioRef = useRef(null);

  const stopPreview = () => {
    stopDialogue();
    if (previewAudioRef.current) {
      try {
        previewAudioRef.current.pause();
      } catch {
        // Ignore pause error
      }
      previewAudioRef.current = null;
    }
    setIsPreviewing(false);
  };

  useEffect(() => () => stopPreview(), []);

  const clampStartAndDur = (nextStart, nextDur) => {
    const s = Math.max(0, Math.min(totalDuration - 0.3, Number(nextStart) || 0));
    const maxAvail = Math.max(0.3, totalDuration - s);
    const d = Math.max(0.3, Math.min(maxAvail, Number(nextDur) || 0.3));
    return { s: Number(s.toFixed(2)), d: Number(d.toFixed(2)) };
  };

  // Apply timing edits immediately when editing an existing clip
  const commitEditPatch = (patch) => {
    if (mode === 'edit' && clip?.id && onUpdateClip) {
      onUpdateClip(clip.id, patch);
    }
  };

  const handleFileUpload = (file) => {
    if (!file) return;
    stopPreview();
    const objectUrl = URL.createObjectURL(file);
    const probe = new window.Audio(objectUrl);
    const applyLoaded = (detectedDur) => {
      const safeSrcDur = Math.max(0.4, Number.isFinite(detectedDur) ? detectedDur : 3.2);
      const { s, d } = clampStartAndDur(startTime, Math.min(safeSrcDur, totalDuration - startTime));
      setUrl(objectUrl);
      setKind('upload');
      setTitle(file.name);
      setSourceDuration(Number(safeSrcDur.toFixed(2)));
      setTrimStart(0);
      setStartTime(s);
      setDuration(d);
      commitEditPatch({
        kind: 'upload',
        title: file.name,
        url: objectUrl,
        sourceDuration: Number(safeSrcDur.toFixed(2)),
        trimStart: 0,
        startTime: s,
        duration: d
      });
    };
    probe.onloadedmetadata = () => applyLoaded(probe.duration);
    probe.onerror = () => applyLoaded(3.0);
  };

  const handleSelectSfx = (preset) => {
    stopPreview();
    const wavUrl = createSynthesizedWavUrl({
      presetId: preset.id,
      durationSec: preset.durationSec,
      seedText: preset.label
    });
    const nextTitle = `SFX: ${preset.label}.wav`;
    const { s, d } = clampStartAndDur(startTime, Math.min(preset.durationSec, totalDuration - startTime));
    setUrl(wavUrl);
    setKind('sfx');
    setTitle(nextTitle);
    setSourceDuration(preset.durationSec);
    setTrimStart(0);
    setStartTime(s);
    setDuration(d);
    commitEditPatch({
      kind: 'sfx',
      title: nextTitle,
      url: wavUrl,
      sourceDuration: preset.durationSec,
      trimStart: 0,
      startTime: s,
      duration: d
    });
  };

  const handleTogglePreview = () => {
    if (isPreviewing) {
      stopPreview();
      return;
    }
    if (muted || isMasterMuted || masterVolume <= 0 || gain <= 0) {
      setIsPreviewing(false);
      return;
    }
    const effectiveVol = Math.max(0, Math.min(1, (masterVolume / 100) * (gain / 100)));
    if ((kind === 'upload' || kind === 'sfx') && url) {
      const audio = new window.Audio(url);
      previewAudioRef.current = audio;
      audio.volume = effectiveVol;
      audio.currentTime = Math.max(0, Math.min(trimStart || 0, Number.isFinite(audio.duration) ? audio.duration : 0));
      audio.onended = () => setIsPreviewing(false);
      audio.onerror = () => setIsPreviewing(false);
      audio.play().then(() => setIsPreviewing(true)).catch(() => setIsPreviewing(false));
      return;
    }

    speakDialogue({
      text,
      voiceId,
      volume: Math.round(effectiveVol * 100),
      onStart: () => setIsPreviewing(true),
      onEnd: () => setIsPreviewing(false)
    });
  };

  const handleSubmitNewClip = () => {
    stopPreview();
    const { s, d } = clampStartAndDur(startTime, duration);
    if (activeTab === 'tts') {
      const wavPreviewUrl = createSynthesizedWavUrl({
        presetId: 'voice_cadence',
        durationSec: Math.max(1.5, d),
        seedText: text
      });
      onAddClip && onAddClip({
        kind: 'tts',
        title: title?.trim() || `Voiceover (${voiceId})`,
        text: text.trim() || 'New voiceover line...',
        voiceId,
        url: wavPreviewUrl,
        startTime: s,
        duration: d,
        trimStart,
        gain,
        muted,
        sourceDuration: Math.max(d, 4.0)
      });
    } else if (activeTab === 'sfx' && !url) {
      const firstPreset = SFX_PRESETS[0];
      const wavUrl = createSynthesizedWavUrl({
        presetId: firstPreset.id,
        durationSec: firstPreset.durationSec,
        seedText: firstPreset.label
      });
      onAddClip && onAddClip({
        kind: 'sfx',
        title: `SFX: ${firstPreset.label}.wav`,
        url: wavUrl,
        startTime: s,
        duration: Math.min(firstPreset.durationSec, d),
        trimStart: 0,
        gain,
        muted,
        sourceDuration: firstPreset.durationSec
      });
    } else {
      if (!url) return;
      onAddClip && onAddClip({
        kind: kind === 'tts' ? 'upload' : kind,
        title: title || 'Audio Clip',
        url,
        startTime: s,
        duration: d,
        trimStart,
        gain,
        muted,
        sourceDuration
      });
    }
    onClose && onClose();
  };

  const handleSaveEdit = () => {
    stopPreview();
    const { s, d } = clampStartAndDur(startTime, duration);
    onUpdateClip && clip && onUpdateClip(clip.id, {
      kind: activeTab === 'tts' ? 'tts' : kind,
      title: activeTab === 'tts' ? (title || `Voiceover (${voiceId})`) : title,
      text,
      voiceId,
      url: activeTab === 'tts' ? clip.url : url,
      startTime: s,
      duration: d,
      trimStart,
      gain,
      muted,
      sourceDuration
    });
    onClose && onClose();
  };

  return (
    <div
      data-testid="dialogue-audio-modal"
      onClick={() => { stopPreview(); onClose && onClose(); }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        backgroundColor: 'rgba(6, 7, 10, 0.76)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '470px',
          backgroundColor: '#121318',
          border: '1px solid rgba(168, 85, 247, 0.35)',
          borderRadius: '14px',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.85)',
          overflow: 'hidden',
          color: '#f8fafc',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <div style={{
          padding: '13px 16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(90deg, rgba(168, 85, 247, 0.14), transparent)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Music size={16} color="#c084fc" />
            <span style={{ fontSize: '0.86rem', fontWeight: 800 }}>
              {mode === 'edit' ? 'Edit Dialogue Audio Clip' : 'Add Dialogue Audio Clip'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => { stopPreview(); onClose && onClose(); }}
            aria-label="Close audio clip editor"
            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.55)', cursor: 'pointer', padding: '2px', display: 'flex' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Source Mode Switcher Tabs */}
        <div style={{ display: 'flex', gap: '6px', padding: '10px 16px 0 16px' }}>
          {[
            { id: 'tts', label: 'Voiceover TTS', icon: Mic },
            { id: 'upload', label: 'Upload MP3 / WAV', icon: Upload },
            { id: 'sfx', label: 'SFX Presets', icon: Sparkles }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'tts') setKind('tts');
                }}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  padding: '7px 8px',
                  borderRadius: '8px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: active ? 'rgba(168, 85, 247, 0.22)' : 'rgba(255, 255, 255, 0.04)',
                  border: active ? '1px solid rgba(168, 85, 247, 0.6)' : '1px solid rgba(255, 255, 255, 0.08)',
                  color: active ? '#e9d5ff' : 'rgba(255, 255, 255, 0.65)'
                }}
              >
                <Icon size={12} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '70vh', overflowY: 'auto' }}>
          {/* Clip Title */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)' }}>
              Clip Label
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                commitEditPatch({ title: e.target.value });
              }}
              placeholder="Clip name on timeline..."
              style={{
                padding: '7px 10px',
                borderRadius: '8px',
                backgroundColor: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#fff',
                fontSize: '0.78rem'
              }}
            />
          </div>

          {activeTab === 'tts' && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)' }}>
                  Dialogue Script
                </label>
                <textarea
                  rows={3}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    commitEditPatch({ text: e.target.value, kind: 'tts' });
                  }}
                  placeholder="Enter dialogue text for voice synthesis..."
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    fontSize: '0.76rem',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)' }}>
                  Voice Actor
                </label>
                <select
                  value={voiceId}
                  onChange={(e) => {
                    setVoiceId(e.target.value);
                    commitEditPatch({ voiceId: e.target.value, kind: 'tts' });
                  }}
                  style={{
                    padding: '7px 10px',
                    borderRadius: '8px',
                    backgroundColor: '#18191f',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    fontSize: '0.76rem'
                  }}
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>{v.label}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {activeTab === 'upload' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: '12px',
                  borderRadius: '9px',
                  backgroundColor: 'rgba(168, 85, 247, 0.12)',
                  border: '1px dashed rgba(168, 85, 247, 0.5)',
                  color: '#e9d5ff',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Upload size={14} />
                <span>{url && kind === 'upload' ? `Replace File (${title})` : 'Choose .MP3 / .WAV / .OGG Audio File'}</span>
              </button>
            </div>
          )}

          {activeTab === 'sfx' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
              {SFX_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectSfx(preset)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    backgroundColor: title.includes(preset.label) ? 'rgba(168, 85, 247, 0.25)' : 'rgba(255,255,255,0.04)',
                    border: title.includes(preset.label) ? '1px solid #c084fc' : '1px solid rgba(255,255,255,0.1)',
                    color: '#e9d5ff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <span>+ {preset.label}</span>
                  <span style={{ fontSize: '0.62rem', opacity: 0.7 }}>{preset.durationSec}s</span>
                </button>
              ))}
            </div>
          )}

          {/* Timing & Trim Controls */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
            padding: '10px',
            borderRadius: '10px',
            backgroundColor: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.64rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>
                Start (s)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max={Number((totalDuration - 0.3).toFixed(1))}
                value={startTime}
                onChange={(e) => {
                  const { s, d } = clampStartAndDur(e.target.value, duration);
                  setStartTime(s);
                  setDuration(d);
                  commitEditPatch({ startTime: s, duration: d });
                }}
                style={{
                  width: '100%',
                  padding: '5px 7px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(0,0,0,0.45)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontSize: '0.75rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.64rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>
                Duration (s)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.3"
                max={Number((totalDuration - startTime).toFixed(1))}
                value={duration}
                onChange={(e) => {
                  const { s, d } = clampStartAndDur(startTime, e.target.value);
                  setDuration(d);
                  commitEditPatch({ startTime: s, duration: d });
                }}
                style={{
                  width: '100%',
                  padding: '5px 7px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(0,0,0,0.45)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontSize: '0.75rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.64rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>
                Trim In (s)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max={Math.max(5, sourceDuration)}
                value={trimStart}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value) || 0);
                  setTrimStart(val);
                  commitEditPatch({ trimStart: val });
                }}
                style={{
                  width: '100%',
                  padding: '5px 7px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(0,0,0,0.45)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontSize: '0.75rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Volume / Gain & Clip Mute */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '9px 10px',
            borderRadius: '9px',
            backgroundColor: muted ? 'rgba(239, 68, 68, 0.12)' : 'rgba(255,255,255,0.03)',
            border: muted ? '1px solid rgba(239, 68, 68, 0.35)' : '1px solid rgba(255,255,255,0.08)'
          }}>
            <button
              type="button"
              onClick={() => {
                const nextMuted = !muted;
                setMuted(nextMuted);
                commitEditPatch({ muted: nextMuted });
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                background: 'none',
                border: 'none',
                color: muted ? '#f87171' : '#d8b4fe',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0
              }}
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span>{muted ? 'Clip Muted' : `Clip Gain ${gain}%`}</span>
            </button>
            <input
              type="range"
              min="0"
              max="200"
              value={muted ? 0 : gain}
              onChange={(e) => {
                const g = Number(e.target.value);
                setGain(g);
                if (g > 0 && muted) setMuted(false);
                if (g === 0 && !muted) setMuted(true);
                commitEditPatch({ gain: g, muted: g === 0 });
              }}
              style={{ width: '150px', accentColor: '#a855f7', cursor: 'pointer' }}
            />
          </div>

          {/* Edit Mode Quick Utility Row (Preview / Duplicate / Delete) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleTogglePreview}
              style={{
                flex: 1,
                padding: '8px 10px',
                borderRadius: '8px',
                backgroundColor: isPreviewing ? 'rgba(220, 38, 38, 0.25)' : 'rgba(168, 85, 247, 0.18)',
                border: isPreviewing ? '1px solid #ef4444' : '1px solid rgba(168, 85, 247, 0.45)',
                color: '#fff',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              {isPreviewing ? <Square size={12} /> : <Play size={12} />}
              <span>{isPreviewing ? 'Stop Preview' : 'Preview Clip'}</span>
            </button>

            {mode === 'edit' && clip && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    stopPreview();
                    onDuplicateClip && onDuplicateClip(clip.id);
                    onClose && onClose();
                  }}
                  title="Duplicate Clip"
                  style={{
                    padding: '8px 11px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#e2e8f0',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <Copy size={13} />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopPreview();
                    onDeleteClip && onDeleteClip(clip.id);
                    onClose && onClose();
                  }}
                  title="Delete Clip"
                  style={{
                    padding: '8px 11px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    color: '#fca5a5',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <Trash2 size={13} />
                  <span>Delete</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Footer Confirm */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '8px',
          backgroundColor: 'rgba(0,0,0,0.25)'
        }}>
          <button
            type="button"
            onClick={() => { stopPreview(); onClose && onClose(); }}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#cbd5e1',
              fontSize: '0.76rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={mode === 'add' && activeTab === 'upload' && !url}
            onClick={mode === 'edit' ? handleSaveEdit : handleSubmitNewClip}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              background: 'linear-gradient(90deg, #7c3aed, #a855f7)',
              border: 'none',
              color: '#fff',
              fontSize: '0.76rem',
              fontWeight: 700,
              cursor: (mode === 'add' && activeTab === 'upload' && !url) ? 'not-allowed' : 'pointer',
              opacity: (mode === 'add' && activeTab === 'upload' && !url) ? 0.5 : 1
            }}
          >
            {mode === 'edit' ? 'Apply Changes' : 'Add to Track'}
          </button>
        </div>
      </div>
    </div>
  );
}
