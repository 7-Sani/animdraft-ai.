import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  Film,
  Camera,
  RefreshCw,
  Volume2,
  VolumeX,
  Check,
  Loader2,
  Layers
} from 'lucide-react';
import { RESOLUTION_OPTIONS, CAMERA_SHOTS, CAMERA_ANGLES, CINEMA_VOICES } from '../../data/cinemaDefaultData';

export default function EditSceneModal({
  isOpen,
  scene,
  chapterId,
  aspectRatio = '16:9',
  onClose,
  onSave,
  onAddToTimeline,
  showToast = () => {}
}) {
  if (!isOpen || !scene) return null;

  const [mediaMode, setMediaMode] = useState(scene.mediaMode || 'image');
  const [scenePrompt, setScenePrompt] = useState(scene.scenePrompt || scene.desc || '');
  const [videoPrompt, setVideoPrompt] = useState(scene.videoPrompt || scene.desc || '');
  const [narration, setNarration] = useState(scene.narration || '');
  const [dialogueText, setDialogueText] = useState(
    scene.dialogues?.[0]?.dialogue || (typeof scene.dialogue === 'string' ? scene.dialogue : '')
  );
  const [dialogueSpeaker, setDialogueSpeaker] = useState(scene.dialogues?.[0]?.subject || 'Hero');
  const [dialogueEmotion, setDialogueEmotion] = useState(scene.dialogues?.[0]?.emotion || 'Determined');
  const [cameraShot, setCameraShot] = useState(scene.camera || 'Wide Shot');
  const [cameraAngle, setCameraAngle] = useState(scene.angle || 'Low Angle');
  const [duration, setDuration] = useState(scene.duration || '5.0s');
  const [videoResolution, setVideoResolution] = useState(scene.videoResolution || '1080');
  const [selectedVoice, setSelectedVoice] = useState(CINEMA_VOICES[0].id);

  // Loading states
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [isGeneratingVid, setIsGeneratingVid] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentImg, setCurrentImg] = useState(scene.img);
  const [currentVideo, setCurrentVideo] = useState(scene.videoUrl);

  const videoRef = useRef(null);

  useEffect(() => {
    if (scene) {
      setMediaMode(scene.mediaMode || 'image');
      setScenePrompt(scene.scenePrompt || scene.desc || '');
      setVideoPrompt(scene.videoPrompt || scene.desc || '');
      setNarration(scene.narration || '');
      setDialogueText(scene.dialogues?.[0]?.dialogue || (typeof scene.dialogue === 'string' ? scene.dialogue : ''));
      setDialogueSpeaker(scene.dialogues?.[0]?.subject || 'Hero');
      setDialogueEmotion(scene.dialogues?.[0]?.emotion || 'Determined');
      setCameraShot(scene.camera || 'Wide Shot');
      setCameraAngle(scene.angle || 'Low Angle');
      setDuration(scene.duration || '5.0s');
      setVideoResolution(scene.videoResolution || '1080');
      setCurrentImg(scene.img);
      setCurrentVideo(scene.videoUrl);
    }
  }, [scene]);

  // Web Speech API Voiceover Synthesizer
  const handleToggleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech synthesis not supported in this browser', 'info');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = narration.trim() || dialogueText.trim() || scene.desc;
    if (!textToSpeak) {
      showToast('No narration or dialogue text to speak', 'error');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    showToast(`Playing speech synthesis with ${selectedVoice} voice model`, 'info');
  };

  // Simulate Neural Diffusion Regenerate Image
  const handleRegenerateImage = () => {
    setIsGeneratingImg(true);
    showToast('Synthesizing new HD visual plate with consistent LoRA...', 'info');

    const alternativePlates = [
      'https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/7.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/8.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/9.webp'
    ];

    setTimeout(() => {
      const nextPlate = alternativePlates[Math.floor(Math.random() * alternativePlates.length)];
      setCurrentImg(nextPlate);
      setMediaMode('image');
      setIsGeneratingImg(false);
      showToast('Visual plate regenerated with neural consistency!', 'success');
    }, 1200);
  };

  // Simulate Motion Synthesis Generate Video
  const handleGenerateVideo = () => {
    setIsGeneratingVid(true);
    showToast(`Synthesizing ${videoResolution}p motion sequence (${cameraShot} / ${cameraAngle})...`, 'info');

    const videoClips = [
      'https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4',
      'https://az-assets.autodraft.kr/internal-assets/animation-studio.mp4',
      'https://ovh-assets.autodraft.kr/ad-studio-preview-1.3x.mp4'
    ];

    setTimeout(() => {
      const nextVideo = videoClips[Math.floor(Math.random() * videoClips.length)];
      setCurrentVideo(nextVideo);
      setMediaMode('video');
      setIsGeneratingVid(false);
      showToast(`${videoResolution}p video rendered successfully!`, 'success');
    }, 1800);
  };

  // Save changes
  const handleSave = () => {
    const updatedScene = {
      ...scene,
      mediaMode,
      scenePrompt,
      videoPrompt,
      narration,
      camera: cameraShot,
      angle: cameraAngle,
      duration,
      videoResolution,
      img: currentImg,
      videoUrl: currentVideo,
      imageStatus: 'Ready',
      videoStatus: 'Ready',
      dialogues: dialogueText
        ? [{ subject: dialogueSpeaker, emotion: dialogueEmotion, dialogue: dialogueText }]
        : scene.dialogues
    };

    onSave(updatedScene, chapterId);
    showToast(`Saved changes to ${scene.title}!`, 'success');
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(5, 6, 9, 0.82)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '980px',
          maxHeight: '92vh',
          backgroundColor: '#111215',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '20px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.7)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'rgba(255, 255, 255, 0.02)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'rgba(66, 133, 244, 0.2)',
                color: '#60a5fa',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Film size={16} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                  Edit Scene: {scene.title || `Sequence ${scene.seq}`}
                </h3>
                <span
                  style={{
                    backgroundColor: 'rgba(66, 133, 244, 0.15)',
                    color: '#60a5fa',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}
                >
                  Seq {scene.seq}
                </span>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                Fine-tune prompts, motion direction, voiceover, and visual plates
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.7)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body - 2 Columns (Responsive) */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px 24px',
            display: 'grid',
            gap: '24px'
          }}
          className="atd-edit-scene-grid"
        >
          {/* LEFT: Live Preview & Media Switcher */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Media Mode Toggle */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                borderRadius: '10px'
              }}
            >
              <div style={{ display: 'flex', gap: '4px', width: '100%' }}>
                <button
                  type="button"
                  onClick={() => setMediaMode('image')}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: mediaMode === 'image' ? '#4285F4' : 'transparent',
                    color: mediaMode === 'image' ? '#fff' : 'rgba(255, 255, 255, 0.5)'
                  }}
                >
                  <Camera size={13} />
                  <span>Image Plate</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMediaMode('video')}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: mediaMode === 'video' ? '#4285F4' : 'transparent',
                    color: mediaMode === 'video' ? '#fff' : 'rgba(255, 255, 255, 0.5)'
                  }}
                >
                  <Film size={13} />
                  <span>Video Clip ({videoResolution}p)</span>
                </button>
              </div>
            </div>

            {/* Preview Viewport */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: aspectRatio === '9:16' ? '9/16' : '16/9',
                backgroundColor: '#000',
                borderRadius: '14px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {mediaMode === 'video' ? (
                <video
                  ref={videoRef}
                  src={currentVideo}
                  poster={currentImg}
                  loop
                  autoPlay
                  muted
                  playsInline
                  controls
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <img
                  src={currentImg}
                  alt={scene.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              )}

              {/* Generating Spinner Overlay */}
              {(isGeneratingImg || isGeneratingVid) && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.75)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    zIndex: 10
                  }}
                >
                  <Loader2 size={32} className="animate-spin text-[#4285F4]" />
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fff' }}>
                    {isGeneratingImg ? 'Diffusion Neural Rendering...' : `Synthesizing ${videoResolution}p Motion...`}
                  </span>
                </div>
              )}

              {/* Badges Overlay */}
              <div
                style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  display: 'flex',
                  gap: '6px',
                  pointerEvents: 'none'
                }}
              >
                <span
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.75)',
                    color: '#fff',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '4px'
                  }}
                >
                  {duration}
                </span>
                <span
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.75)',
                    color: '#93c5fd',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '4px'
                  }}
                >
                  {cameraShot}
                </span>
              </div>
            </div>

            {/* Camera Direction Selectors */}
            <div
              className="atd-camera-params-grid"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '12px',
                padding: '12px',
                display: 'grid',
                gap: '8px'
              }}
            >
              <div>
                <label style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '4px' }}>
                  Camera Shot
                </label>
                <select
                  value={cameraShot}
                  onChange={(e) => setCameraShot(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '6px',
                    padding: '6px 8px',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    outline: 'none'
                  }}
                >
                  {CAMERA_SHOTS.map(s => (
                    <option key={s} value={s} style={{ backgroundColor: '#111215' }}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '4px' }}>
                  Camera Angle
                </label>
                <select
                  value={cameraAngle}
                  onChange={(e) => setCameraAngle(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '6px',
                    padding: '6px 8px',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    outline: 'none'
                  }}
                >
                  {CAMERA_ANGLES.map(a => (
                    <option key={a} value={a} style={{ backgroundColor: '#111215' }}>{a}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '4px' }}>
                  Duration
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '6px',
                    padding: '6px 8px',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    outline: 'none'
                  }}
                >
                  {['3.0s', '4.0s', '4.5s', '5.0s', '6.0s', '7.0s', '8.0s'].map(d => (
                    <option key={d} value={d} style={{ backgroundColor: '#111215' }}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Add to Timeline Button */}
            {onAddToTimeline && (
              <button
                type="button"
                onClick={() => {
                  onAddToTimeline({
                    ...scene,
                    img: currentImg,
                    videoUrl: currentVideo,
                    mediaMode,
                    duration
                  });
                  showToast(`Added ${scene.title} to multi-track timeline!`, 'success');
                }}
                style={{
                  width: '100%',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(66, 133, 244, 0.12)',
                  border: '1px solid rgba(66, 133, 244, 0.3)',
                  color: '#60a5fa',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <Layers size={13} />
                <span>Add This Scene to 2D Studio Timeline</span>
              </button>
            )}
          </div>

          {/* RIGHT: Editable Prompts, Video Synthesis, and Audio TTS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* 1. Scene Prompt (Image Generation) */}
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                  Visual Scene Prompt
                </label>
                <button
                  type="button"
                  onClick={handleRegenerateImage}
                  disabled={isGeneratingImg}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(66, 133, 244, 0.15)',
                    border: '1px solid rgba(66, 133, 244, 0.3)',
                    color: '#60a5fa',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    cursor: isGeneratingImg ? 'not-allowed' : 'pointer'
                  }}
                >
                  <RefreshCw size={11} className={isGeneratingImg ? 'animate-spin' : ''} />
                  <span>{isGeneratingImg ? 'Generating...' : 'Regenerate Image'}</span>
                </button>
              </div>
              <textarea
                rows={3}
                value={scenePrompt}
                onChange={(e) => setScenePrompt(e.target.value)}
                placeholder="Describe visual background plate and character appearance..."
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  color: '#fff',
                  fontSize: '0.78rem',
                  lineHeight: 1.5,
                  outline: 'none',
                  resize: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* 2. Video Prompt & Resolution Selector */}
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                  Camera Motion &amp; Video Prompt
                </label>

                {/* Resolution Switcher */}
                <div style={{ display: 'flex', gap: '4px', backgroundColor: 'rgba(0,0,0,0.3)', padding: '2px', borderRadius: '8px' }}>
                  {RESOLUTION_OPTIONS.map((resOpt) => {
                    const isSelected = videoResolution === resOpt.value;
                    return (
                      <button
                        key={resOpt.value}
                        type="button"
                        onClick={() => setVideoResolution(resOpt.value)}
                        style={{
                          position: 'relative',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          border: 'none',
                          fontSize: '0.64rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                          backgroundColor: isSelected ? '#4285F4' : 'transparent',
                          color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.5)'
                        }}
                      >
                        {resOpt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <textarea
                rows={2}
                value={videoPrompt}
                onChange={(e) => setVideoPrompt(e.target.value)}
                placeholder="Describe motion dynamics (e.g. slow cinematic pan right across water with floating embers)..."
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  color: '#fff',
                  fontSize: '0.78rem',
                  lineHeight: 1.5,
                  outline: 'none',
                  resize: 'none',
                  boxSizing: 'border-box'
                }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={handleGenerateVideo}
                  disabled={isGeneratingVid}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    backgroundColor: '#4285F4',
                    border: 'none',
                    color: '#fff',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    cursor: isGeneratingVid ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 14px rgba(66, 133, 244, 0.3)'
                  }}
                >
                  {isGeneratingVid ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                  <span>Generate {videoResolution}p Video Clip</span>
                </button>
              </div>
            </div>

            {/* 3. Spoken Dialogue & Narration with Voice Audio Synthesis */}
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                  Narration &amp; Dialogue Audio
                </label>

                {/* Voice Model Selector & Audio Playback Button */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <select
                    value={selectedVoice}
                    onChange={(e) => setSelectedVoice(e.target.value)}
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: '6px',
                      padding: '3px 6px',
                      color: '#60a5fa',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      outline: 'none'
                    }}
                  >
                    {CINEMA_VOICES.map(v => (
                      <option key={v.id} value={v.id} style={{ backgroundColor: '#111215', color: '#fff' }}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleToggleSpeak}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      backgroundColor: isSpeaking ? '#ef4444' : 'rgba(34, 197, 94, 0.2)',
                      border: `1px solid ${isSpeaking ? '#ef4444' : 'rgba(34, 197, 94, 0.4)'}`,
                      color: '#fff',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {isSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                    <span>{isSpeaking ? 'Stop' : 'Listen TTS'}</span>
                  </button>
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '4px' }}>
                  Narrator Voiceover
                </span>
                <input
                  type="text"
                  value={narration}
                  onChange={(e) => setNarration(e.target.value)}
                  placeholder="Enter narration text spoken during this shot..."
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '0.78rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '4px' }}>
                    Speaking Character
                  </span>
                  <input
                    type="text"
                    value={dialogueSpeaker}
                    onChange={(e) => setDialogueSpeaker(e.target.value)}
                    placeholder="Deepak / Elara / Elder"
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      color: '#fff',
                      fontSize: '0.78rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '4px' }}>
                    Character Emotion
                  </span>
                  <input
                    type="text"
                    value={dialogueEmotion}
                    onChange={(e) => setDialogueEmotion(e.target.value)}
                    placeholder="Determined / Awe / Peaceful"
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      color: '#fff',
                      fontSize: '0.78rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              <div>
                <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '4px' }}>
                  Spoken Dialogue
                </span>
                <input
                  type="text"
                  value={dialogueText}
                  onChange={(e) => setDialogueText(e.target.value)}
                  placeholder="Dialogue words spoken by character..."
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    color: '#fff',
                    fontSize: '0.78rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Bar */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            backgroundColor: '#0c0d10',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={handleSave}
              style={{
                padding: '9px 24px',
                borderRadius: '8px',
                backgroundColor: '#4285F4',
                border: 'none',
                color: '#fff',
                fontSize: '0.82rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 16px rgba(66, 133, 244, 0.35)'
              }}
            >
              <Check size={14} strokeWidth={3} />
              <span>Save Scene Changes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
