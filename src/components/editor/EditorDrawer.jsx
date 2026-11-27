import React, { useState, useMemo, useRef } from 'react';
import {
  X,
  Upload,
  Plus,
  Film,
  Volume2,
  VolumeX,
  Trash2,
  Check,
  Search,
  Type,
  Palette,
  Wand2,
  Loader2,
  Play,
  Pause,
  Download,
  Grid,
  Camera,
  RotateCcw
} from 'lucide-react';
import { speakDialogue, stopDialogue, createSynthesizedWavUrl, SFX_PRESETS } from '../../utils/audioEngine';
import CharacterPanel from '../studio/CharacterPanel';
import AnimationLibrary from '../studio/AnimationLibrary';
import { CHARACTERS_DATA } from '../../data/charactersData';
import { SOLID_BACKDROPS, BACKGROUND_CATEGORIES, BACKGROUND_PRESETS, ALL_BACKGROUNDS } from '../../data/backgroundsData';
import { ALL_PROPS, PROPS_CATEGORIES } from '../../data/propsData';

export default function EditorDrawer({
  activePanel,
  onClose,
  // Character & Animation state
  character,
  activeAnimation,
  onSelectCharacter,
  onSelectAnimation,
  selectedAngle,
  onAngleChange,
  onOpenCharacterModal,
  actors = [],
  activeActorId = null,
  onSelectActor,
  onUpdateActor,
  onRemoveActor,
  libraryTrackRequest = null,
  // Background & Canvas Settings state
  currentBg,
  onSelectBg,
  backgroundPresets = BACKGROUND_PRESETS,
  aspectRatio = '16:9',
  onAspectRatioChange,
  zoomLevel = 100,
  onZoomChange,
  showGrid = false,
  onToggleGrid,
  showSafeZones = false,
  onToggleSafeZones,
  snapToGrid = false,
  onToggleSnapToGrid,
  bgOpacity = 100,
  onBgOpacityChange,
  bgBlur = 0,
  onBgBlurChange,
  bgFit = 'cover',
  onBgFitChange,
  onResetBg,
  assetTabRequest = null,
  // Props state
  currentProp,
  stageProps = [],
  onSelectProp,
  onRemoveProp,
  // Scenes state
  scenes = [],
  activeSceneId,
  onSelectScene,
  onAddScene,
  // Image & Video gen state
  onGenerateImage,
  onGenerateVideo,
  // Audio state
  voiceText,
  onVoiceTextChange,
  voiceVoice,
  onVoiceVoiceChange,
  onSynthesizeAudio,
  audioTrack = null,
  onSelectAudioTrack,
  onClearAudioTrack,
  isAudioPlaying = false,
  onToggleAudioPlay,
  audioSyncEnabled = true,
  onToggleAudioSync,
  audioVolume = 80,
  onAudioVolumeChange,
  isAudioMuted = false,
  onToggleAudioMute,
  // Text Overlay state
  onAddTextOverlay,
  textOverlays = [],
  onRemoveTextOverlay
}) {
  const [characterTab, setCharacterTab] = useState('animations'); // 'animations' or 'actors'
  const [characterSearch, setCharacterSearch] = useState('');
  const [characterCategory, setCharacterCategory] = useState('All');

  // Asset Tab states (Backgrounds vs Props)
  const [assetSubTab, setAssetSubTab] = useState('backgrounds'); // 'backgrounds' | 'props'
  React.useEffect(() => {
    if (activePanel === 'backgrounds') {
      setAssetSubTab('backgrounds');
    } else if (assetTabRequest?.tab) {
      setAssetSubTab(assetTabRequest.tab);
    }
  }, [activePanel, assetTabRequest]);
  const [propCategory, setPropCategory] = useState('All');
  const [propSearch, setPropSearch] = useState('');

  // AI Gen States
  const [imagePrompt, setImagePrompt] = useState('A tranquil Indian mountain temple with prayer flags and morning golden light, Studio Ghibli cinematic animation style, 4k');
  const [imageStyle, setImageStyle] = useState('Village Style');
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);

  const [cameraMotion, setCameraMotion] = useState('pan_right');
  const [motionStrength, setMotionStrength] = useState(65);
  const [isGeneratingVid, setIsGeneratingVid] = useState(false);

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Background states
  const [bgCategory, setBgCategory] = useState('All');
  const [bgSearch, setBgSearch] = useState('');
  const bgFileInputRef = useRef(null);
  const audioFileInputRef = useRef(null);

  // Thumbnail Generator states
  const [thumbTitle, setThumbTitle] = useState('Epic Story Episode 1');
  const [thumbBadge, setThumbBadge] = useState('4K ULTRA HD');
  const [thumbRatio, setThumbRatio] = useState('16:9');
  const [thumbTheme, setThumbTheme] = useState('cyber');
  const [isExportingThumb, setIsExportingThumb] = useState(false);

  const handleExportThumbnail = () => {
    setIsExportingThumb(true);
    setTimeout(() => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const width = thumbRatio === '9:16' ? 1080 : thumbRatio === '1:1' ? 1080 : 1920;
        const height = thumbRatio === '9:16' ? 1920 : thumbRatio === '1:1' ? 1080 : 1080;
        canvas.width = width;
        canvas.height = height;

        // Base Dark Background
        ctx.fillStyle = '#0a0b0e';
        ctx.fillRect(0, 0, width, height);

        // Accent Glow
        const accentColor = thumbTheme === 'gold' ? '#f59e0b' : thumbTheme === 'red' ? '#ef4444' : thumbTheme === 'neon' ? '#10b981' : '#4285F4';
        const radGrad = ctx.createRadialGradient(width * 0.7, height * 0.4, 50, width * 0.7, height * 0.4, width * 0.6);
        radGrad.addColorStop(0, accentColor + '44');
        radGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, width, height);

        // Dark gradient vignette at bottom
        const bottomGrad = ctx.createLinearGradient(0, height * 0.4, 0, height);
        bottomGrad.addColorStop(0, 'rgba(0,0,0,0)');
        bottomGrad.addColorStop(1, 'rgba(0,0,0,0.92)');
        ctx.fillStyle = bottomGrad;
        ctx.fillRect(0, 0, width, height);

        // Badge pill
        if (thumbBadge) {
          ctx.fillStyle = accentColor;
          ctx.fillRect(width * 0.06, height * 0.68, Math.max(220, thumbBadge.length * 20), 48);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 24px Inter, sans-serif';
          ctx.fillText(thumbBadge.toUpperCase(), width * 0.08, height * 0.68 + 33);
        }

        // Title text
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 68px Inter, sans-serif';
        ctx.fillText(thumbTitle || 'AnimDraft Animation', width * 0.06, height * 0.84);

        // Subtitle Branding
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.font = '600 28px Inter, sans-serif';
        ctx.fillText('Created with AnimDraft AI Studio', width * 0.06, height * 0.92);

        const dataUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `animdraft_thumbnail_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (err) {
        console.error('Thumbnail export error:', err);
      }
      setIsExportingThumb(false);
    }, 500);
  };

  const handleBgFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          onSelectBg(evt.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredCharacters = useMemo(() => {
    let list = CHARACTERS_DATA.filter(c => !c.isFront);
    if (characterCategory !== 'All') {
      list = list.filter(c => c.category === characterCategory);
    }
    if (characterSearch.trim()) {
      const q = characterSearch.toLowerCase();
      list = list.filter(c => 
        (c.name || '').toLowerCase().includes(q) ||
        (c.id || '').toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q) ||
        (c.tags && c.tags.some(t => String(t).toLowerCase().includes(q)))
      );
    }
    return list;
  }, [characterCategory, characterSearch]);

  const filteredProps = useMemo(() => {
    let list = ALL_PROPS;
    if (propCategory !== 'All') {
      list = list.filter(p => p.category === propCategory);
    }
    if (propSearch.trim()) {
      const q = propSearch.toLowerCase();
      list = list.filter(p => (p.name || '').toLowerCase().includes(q) || (p.id || '').toLowerCase().includes(q));
    }
    return list;
  }, [propCategory, propSearch]);

  if (!activePanel) return null;

  const getDrawerWidth = () => {
    switch (activePanel) {
      case 'characters':
      case 'assets':
      case 'backgrounds':
      case 'scenes':
      case 'image-gen':
      case 'video-gen':
      case 'audio-gen':
      case 'thumbnail-gen':
      case 'text':
      case 'settings':
        return '320px';
      default:
        return '320px';
    }
  };

  const getDrawerTitle = () => {
    switch (activePanel) {
      case 'characters': return 'Animations & Characters';
      case 'assets':
      case 'backgrounds': return 'Scenic Backgrounds & Assets';
      case 'scenes': return 'Scene Chapters';
      case 'image-gen': return 'AI Image Generator';
      case 'video-gen': return 'AI Video Synthesis';
      case 'audio-gen': return 'Voiceover & Dialogue';
      case 'thumbnail-gen': return 'Thumbnail Generator';
      case 'text': return 'Text Overlays & Titles';
      case 'settings': return 'Canvas Settings';
      default: return 'Panel';
    }
  };

  return (
    <div className="atd-editor-drawer" style={{
      width: getDrawerWidth(),
      maxWidth: '350px',
      backgroundColor: '#111215',
      borderRight: '1px solid rgba(255, 255, 255, 0.08)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      maxHeight: '100%',
      overflow: 'hidden',
      zIndex: 25,
      flexShrink: 0,
      boxShadow: '12px 0 32px rgba(0, 0, 0, 0.5)',
      transition: 'width 0.2s ease'
    }}>
      {/* Drawer Header */}
      <div style={{
        padding: '12px 18px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255, 255, 255, 0.02)',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <h3 style={{
            fontSize: '0.875rem',
            fontWeight: 800,
            color: '#fff',
            margin: 0,
            letterSpacing: '-0.01em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {getDrawerTitle()}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="Close Panel"
          style={{
            padding: '6px',
            minWidth: '30px',
            minHeight: '30px',
            borderRadius: '7px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'rgba(255, 255, 255, 0.85)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.85)'}
        >
          <X size={16} />
        </button>
      </div>

      {/* Drawer Content Body */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch', display: 'flex', flexDirection: 'column' }}>
        
        {/* TAB 1: CHARACTERS & BUILT-IN ANIMATIONS */}
        {/* TAB 1: CHARACTERS & BUILT-IN ANIMATIONS (AutoDraft Architecture) */}
        {activePanel === 'characters' && (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, height: '100%', overflow: 'hidden' }}>
            <AnimationLibrary
              character={character}
              activeAnimation={activeAnimation}
              onSelectAnimation={onSelectAnimation}
              onSelectCharacter={onSelectCharacter}
              selectedAngle={selectedAngle}
              onAngleChange={onAngleChange}
              actors={actors}
              activeActorId={activeActorId}
              onSelectActor={onSelectActor}
              onUpdateActor={onUpdateActor}
              onRemoveActor={onRemoveActor}
              libraryTrackRequest={libraryTrackRequest}
            />
          </div>
        )}

        {/* TAB 2: ASSETS & SCENIC BACKGROUNDS / PROPS */}
        {(activePanel === 'assets' || activePanel === 'backgrounds') && (
          <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '14px', flex: '0 0 auto', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
            {/* Sub-tab pills: Backgrounds vs Props */}
            <div style={{
              display: 'flex',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              padding: '3px',
              borderRadius: '8px',
              gap: '4px',
              flexShrink: 0
            }}>
              <button
                type="button"
                onClick={() => setAssetSubTab('backgrounds')}
                style={{
                  flex: 1,
                  padding: '7px 6px',
                  borderRadius: '6px',
                  backgroundColor: assetSubTab === 'backgrounds' ? '#4285F4' : 'transparent',
                  color: assetSubTab === 'backgrounds' ? '#fff' : 'rgba(255,255,255,0.6)',
                  border: 'none',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                Backdrops ({ALL_BACKGROUNDS.length})
              </button>
              <button
                type="button"
                onClick={() => setAssetSubTab('props')}
                style={{
                  flex: 1,
                  padding: '7px 6px',
                  borderRadius: '6px',
                  backgroundColor: assetSubTab === 'props' ? '#4285F4' : 'transparent',
                  color: assetSubTab === 'props' ? '#fff' : 'rgba(255,255,255,0.6)',
                  border: 'none',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                Props &amp; Items ({ALL_PROPS.length})
              </button>
            </div>

            {/* SUB-VIEW 1: BACKGROUND PLATES */}
            {assetSubTab === 'backgrounds' && (
              <>
                <div style={{ flexShrink: 0 }}>
                  <p style={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.75rem', margin: '0 0 10px 0', lineHeight: '1.4' }}>
                    Select from {ALL_BACKGROUNDS.length} official neural background plates across {BACKGROUND_CATEGORIES.length - 1} categories, chroma backdrops, or upload custom plates.
                  </p>

                  {/* Upload Dropzone */}
                  <input 
                    type="file" 
                    ref={bgFileInputRef} 
                    onChange={handleBgFileUpload} 
                    accept="image/*" 
                    style={{ display: 'none' }} 
                  />
                  <div
                    onClick={() => bgFileInputRef.current?.click()}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      border: '1px dashed rgba(66, 133, 244, 0.4)',
                      backgroundColor: 'rgba(66, 133, 244, 0.05)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      marginBottom: '12px',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = '#4285F4'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)'}
                  >
                    <Upload size={18} color="#60a5fa" />
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>
                      Upload Custom Plate
                    </span>
                    <span style={{ fontSize: '0.65rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                      PNG, WebP, JPG up to 25MB
                    </span>
                  </div>

                  {/* Search Bar */}
                  <div style={{ position: 'relative', marginBottom: '10px' }}>
                    <Search size={14} color="rgba(255,255,255,0.4)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      placeholder={`Search ${ALL_BACKGROUNDS.length}+ backgrounds...`}
                      value={bgSearch}
                      onChange={(e) => setBgSearch(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '7px 10px 7px 30px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        color: '#fff',
                        fontSize: '0.75rem',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                    {bgSearch && (
                      <button
                        type="button"
                        onClick={() => setBgSearch('')}
                        style={{
                          position: 'absolute',
                          right: '8px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: 'rgba(255,255,255,0.5)',
                          cursor: 'pointer'
                        }}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>

                  {/* Upload Custom Background & Clear Actions */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '8px', marginBottom: '10px' }}>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '7px 10px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(66, 133, 244, 0.12)',
                      border: '1px dashed rgba(66, 133, 244, 0.45)',
                      color: '#60a5fa',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}>
                      <Upload size={12} />
                      <span>Upload Custom</span>
                      <input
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
                    </label>

                    <button
                      type="button"
                      onClick={() => onSelectBg('studio')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '7px 10px',
                        borderRadius: '8px',
                        backgroundColor: currentBg === 'studio' ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        border: currentBg === 'studio' ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        color: currentBg === 'studio' ? '#60a5fa' : 'rgba(255, 255, 255, 0.75)',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      <RotateCcw size={12} />
                      <span>Studio Stage</span>
                    </button>
                  </div>

                  {/* Category Pills */}
                  <div style={{
                    display: 'flex',
                    gap: '6px',
                    overflowX: 'auto',
                    WebkitOverflowScrolling: 'touch',
                    paddingBottom: '8px',
                    scrollbarWidth: 'none',
                    marginBottom: '8px'
                  }}>
                    {Array.from(new Set(['All', 'Chroma & Solid', ...BACKGROUND_CATEGORIES])).map((cat) => {
                      const isSelected = bgCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setBgCategory(cat)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '14px',
                            border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                            backgroundColor: isSelected ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                            color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                            transition: 'all 0.12s'
                          }}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Solid / Chroma Backdrops Section */}
                {(bgCategory === 'All' || bgCategory === 'Chroma & Solid') && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Palette size={12} />
                        <span>Studio Chroma &amp; Solid Colors</span>
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                      {SOLID_BACKDROPS.map((bd, i) => {
                        const isSelected = currentBg === bd.value;
                        return (
                          <div
                            key={i}
                            onClick={() => onSelectBg(bd.value)}
                            title={bd.name}
                            style={{
                              height: '42px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              background: bd.preview,
                              border: isSelected ? '2px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.15)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              position: 'relative',
                              overflow: 'hidden'
                            }}
                          >
                            {isSelected && (
                              <div style={{
                                backgroundColor: '#4285F4',
                                borderRadius: '50%',
                                width: '14px',
                                height: '14px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                <Check size={9} color="#fff" strokeWidth={3} />
                              </div>
                            )}
                            <span style={{
                              position: 'absolute',
                              bottom: '2px',
                              left: '2px',
                              fontSize: '0.52rem',
                              color: bd.value === '#ffffff' ? '#000' : '#fff',
                              fontWeight: 700,
                              backgroundColor: 'rgba(0,0,0,0.4)',
                              padding: '1px 3px',
                              borderRadius: '3px'
                            }}>
                              {bd.name.split(' ')[0]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Official Preset Categories */}
                {bgCategory !== 'Chroma & Solid' && backgroundPresets && Object.entries(backgroundPresets).map(([categoryName, urls]) => {
                  if (bgCategory !== 'All' && bgCategory !== categoryName) return null;
                  
                  let visibleUrls = urls;
                  if (bgSearch.trim()) {
                    const q = bgSearch.toLowerCase();
                    visibleUrls = urls.filter((u, i) => `${categoryName} ${i + 1}`.toLowerCase().includes(q) || categoryName.toLowerCase().includes(q));
                  }

                  if (visibleUrls.length === 0) return null;

                  return (
                    <div key={categoryName} style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.8)' }}>
                          {categoryName}
                        </span>
                        <span style={{ fontSize: '0.62rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                          {visibleUrls.length} plates
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                        {visibleUrls.map((bgUrl, i) => {
                          const isSelected = currentBg === bgUrl;
                          return (
                            <div
                              key={i}
                              onClick={() => onSelectBg(bgUrl)}
                              style={{
                                borderRadius: '8px',
                                overflow: 'hidden',
                                aspectRatio: '16/9',
                                cursor: 'pointer',
                                border: isSelected ? '2px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.1)',
                                position: 'relative',
                                backgroundColor: '#000',
                                transition: 'transform 0.15s, border-color 0.15s'
                              }}
                              onMouseEnter={(e) => {
                                if (!isSelected) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                              }}
                              onMouseLeave={(e) => {
                                if (!isSelected) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                              }}
                            >
                              <img
                                src={bgUrl}
                                alt={`${categoryName} ${i + 1}`}
                                loading="lazy"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                              {isSelected && (
                                <div style={{
                                  position: 'absolute',
                                  top: '4px',
                                  right: '4px',
                                  backgroundColor: '#4285F4',
                                  borderRadius: '50%',
                                  width: '16px',
                                  height: '16px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  boxShadow: '0 2px 6px rgba(0,0,0,0.6)'
                                }}>
                                  <Check size={10} color="#fff" strokeWidth={3} />
                                </div>
                              )}
                              <div style={{
                                position: 'absolute',
                                bottom: '0',
                                left: '0',
                                right: '0',
                                padding: '2px 4px',
                                background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                                fontSize: '0.55rem',
                                color: 'rgba(255,255,255,0.7)',
                                fontWeight: 600
                              }}>
                                Scene {i + 1}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* SUB-VIEW 2: OFFICIAL PROPS & ACCESSORIES ({ALL_PROPS.length} Items) */}
            {assetSubTab === 'props' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flexShrink: 0, width: '100%', minWidth: 0 }}>
                <p style={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.75rem', margin: '0', lineHeight: '1.4' }}>
                  Equip weapons, items, vehicles, and tools directly onto the 2D canvas stage.
                </p>

                {/* Active Equipped Prop Status */}
                {currentProp && (
                  <div style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(66, 133, 244, 0.12)',
                    border: '1px solid rgba(66, 133, 244, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <img src={currentProp.url || currentProp.thumbnail || currentProp.image} alt={currentProp.name} style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fff' }}>{currentProp.name}</div>
                        <div style={{ fontSize: '0.62rem', color: '#60a5fa' }}>{currentProp.category}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveProp && onRemoveProp()}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#f87171',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: '2px 6px'
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}

                {/* Search Bar */}
                <div style={{ position: 'relative' }}>
                  <Search size={14} color="rgba(255,255,255,0.4)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    placeholder={`Search ${ALL_PROPS.length} props, tools & weapons...`}
                    value={propSearch}
                    onChange={(e) => setPropSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 10px 7px 30px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff',
                      fontSize: '0.75rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                  {propSearch && (
                    <button
                      type="button"
                      onClick={() => setPropSearch('')}
                      style={{
                        position: 'absolute',
                        right: '8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: 'rgba(255,255,255,0.5)',
                        cursor: 'pointer'
                      }}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Category Pills */}
                <div style={{
                  display: 'flex',
                  gap: '6px',
                  overflowX: 'auto',
                  WebkitOverflowScrolling: 'touch',
                  paddingBottom: '8px',
                  scrollbarWidth: 'none',
                  flexShrink: 0
                }}>
                  {PROPS_CATEGORIES.map((cat) => {
                    const isSelected = propCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setPropCategory(cat)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '14px',
                          border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                          backgroundColor: isSelected ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                          color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                          fontSize: '0.68rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          transition: 'all 0.12s'
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {/* Props Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {filteredProps.map((p) => {
                    const isSelected = currentProp?.id === p.id || stageProps.some(sp => sp.prop?.id === p.id);
                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          if (onSelectProp) onSelectProp(p);
                        }}
                        title={`${p.name} (${p.category})`}
                        style={{
                          aspectRatio: '1',
                          borderRadius: '8px',
                          backgroundColor: '#07080a',
                          border: isSelected ? '2px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '6px',
                          cursor: 'pointer',
                          position: 'relative',
                          transition: 'transform 0.15s, border-color 0.15s'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                        }}
                      >
                        <img
                          src={p.url || p.thumbnail || p.image}
                          alt={p.name}
                          loading="lazy"
                          style={{ maxWidth: '85%', maxHeight: '85%', objectFit: 'contain' }}
                        />
                        {isSelected && (
                          <div style={{
                            position: 'absolute',
                            top: '4px',
                            right: '4px',
                            backgroundColor: '#4285F4',
                            borderRadius: '50%',
                            width: '14px',
                            height: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.6)'
                          }}>
                            <Check size={9} color="#fff" strokeWidth={3} />
                          </div>
                        )}
                        <span style={{
                          position: 'absolute',
                          bottom: '2px',
                          left: '2px',
                          right: '2px',
                          fontSize: '0.52rem',
                          color: 'rgba(255, 255, 255, 0.7)',
                          textAlign: 'center',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {p.name.replace(/ #\d+/, '')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SCENES SEQUENCER */}
        {activePanel === 'scenes' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.6)' }}>
                {scenes.length} Sequences in Project
              </span>
              <button
                type="button"
                onClick={onAddScene}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  backgroundColor: '#4285F4',
                  color: '#fff',
                  border: 'none',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Plus size={12} />
                <span>Add Scene</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {scenes.map((scene, idx) => {
                const isActive = activeSceneId === scene.id;
                return (
                  <div
                    key={scene.id || idx}
                    onClick={() => onSelectScene && onSelectScene(scene)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      backgroundColor: isActive ? 'rgba(66, 133, 244, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      border: isActive ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                      cursor: 'pointer',
                      display: 'flex',
                      gap: '10px',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{
                      width: '64px',
                      height: '42px',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      backgroundColor: '#000',
                      flexShrink: 0
                    }}>
                      <img
                        src={scene.img || scene.image}
                        alt={scene.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
                          {scene.title || `Sequence ${idx + 1}`}
                        </span>
                        <span style={{ fontSize: '0.65rem', color: '#60a5fa', fontWeight: 600 }}>
                          {scene.duration || '5.0s'}
                        </span>
                      </div>
                      <p style={{
                        fontSize: '0.68rem',
                        color: 'rgba(255, 255, 255, 0.5)',
                        margin: '3px 0 0 0',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {scene.prompt || scene.dialogue}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: IMAGE GEN */}
        {activePanel === 'image-gen' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.75rem', margin: 0 }}>
              Generate new scenery, background plates, or texture maps using AnimDraft Neural Diffusion (100% Free).
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.7)' }}>
                Prompt Description
              </label>
              <textarea
                rows={4}
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  fontSize: '0.8rem',
                  resize: 'none',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.7)' }}>
                Style Model
              </label>
              <select
                value={imageStyle}
                onChange={(e) => setImageStyle(e.target.value)}
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  backgroundColor: '#18191c',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  fontSize: '0.78rem'
                }}
              >
                <option value="Village Style">Village Style LoRA v2.4 (25 HD Plates)</option>
                <option value="Aesthetic Anime">Aesthetic Anime 4K (36 HD Plates)</option>
                <option value="Western Animation">Western Animation (36 HD Plates)</option>
                <option value="Chibi 2D">Chibi 2D Cartoon (36 HD Plates)</option>
                <option value="Cyberpunk 2D">Cyberpunk 2D (36 HD Plates)</option>
                <option value="Fantasy Concept">Fantasy Concept (36 HD Plates)</option>
              </select>
            </div>

            <button
              type="button"
              disabled={isGeneratingImg}
              onClick={() => {
                setIsGeneratingImg(true);
                if (onGenerateImage) {
                  onGenerateImage(imagePrompt, imageStyle);
                }
                setTimeout(() => setIsGeneratingImg(false), 1200);
              }}
              style={{
                padding: '12px',
                borderRadius: '10px',
                background: 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.89) 100%)',
                color: '#fff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: isGeneratingImg ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '8px',
                boxShadow: '0 4px 16px rgba(86, 77, 255, 0.35)'
              }}
            >
              {isGeneratingImg ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
              <span>{isGeneratingImg ? 'Diffusion Neural Synthesizing...' : 'Generate Background Plate (Free)'}</span>
            </button>
          </div>
        )}

        {/* TAB 5: VIDEO GEN */}
        {activePanel === 'video-gen' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.75rem', margin: 0 }}>
              Synthesize smooth camera motion, atmospheric particle effects, and dynamic shot transitions (100% Free).
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.7)' }}>
                Camera Motion Path
              </label>
              <select
                value={cameraMotion}
                onChange={(e) => setCameraMotion(e.target.value)}
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  backgroundColor: '#18191c',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  fontSize: '0.78rem'
                }}
              >
                <option value="pan_right">Slow Pan Right (Cinematic)</option>
                <option value="zoom_in">Slow Push-In / Zoom In</option>
                <option value="pedestal_up">Pedestal Crane Up</option>
                <option value="orbit_left">Subtle Orbit Left</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.7)' }}>
                Motion Strength: {motionStrength}%
              </label>
              <input
                type="range"
                min="10"
                max="100"
                value={motionStrength}
                onChange={(e) => setMotionStrength(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#4285F4', cursor: 'pointer' }}
              />
            </div>

            <button
              type="button"
              disabled={isGeneratingVid}
              onClick={() => {
                setIsGeneratingVid(true);
                if (onGenerateVideo) {
                  onGenerateVideo(cameraMotion, motionStrength);
                }
                setTimeout(() => setIsGeneratingVid(false), 1200);
              }}
              style={{
                padding: '12px',
                borderRadius: '10px',
                background: 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.89) 100%)',
                color: '#fff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: isGeneratingVid ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '8px',
                boxShadow: '0 4px 16px rgba(86, 77, 255, 0.35)'
              }}
            >
              {isGeneratingVid ? <Loader2 size={16} className="animate-spin" /> : <Film size={16} />}
              <span>{isGeneratingVid ? 'Synthesizing Keyframe Motion...' : 'Synthesize Video Sequence (Free)'}</span>
            </button>
          </div>
        )}

        {/* TAB 6: AUDIO GEN */}
        {activePanel === 'audio-gen' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.75rem', margin: 0 }}>
              Synthesize character speech, upload .mp3/.wav tracks, or attach studio SFX onto the Dialogue Audio timeline track.
            </p>

            {/* Mute / Volume Controls */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: '8px 10px',
              borderRadius: '8px',
              backgroundColor: (isAudioMuted || audioVolume <= 0) ? 'rgba(239, 68, 68, 0.14)' : 'rgba(255, 255, 255, 0.04)',
              border: (isAudioMuted || audioVolume <= 0) ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              <button
                type="button"
                onClick={() => onToggleAudioMute && onToggleAudioMute()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: 'none',
                  border: 'none',
                  color: (isAudioMuted || audioVolume <= 0) ? '#f87171' : '#c084fc',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                {(isAudioMuted || audioVolume <= 0) ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span>{(isAudioMuted || audioVolume <= 0) ? 'Audio Muted (Unmute)' : `Volume ${audioVolume}%`}</span>
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isAudioMuted ? 0 : audioVolume}
                onChange={(e) => onAudioVolumeChange && onAudioVolumeChange(Number(e.target.value))}
                style={{ width: '110px', accentColor: '#a855f7', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.7)' }}>
                Voiceover Script
              </label>
              <textarea
                rows={3}
                value={voiceText}
                onChange={(e) => onVoiceTextChange && onVoiceTextChange(e.target.value)}
                placeholder="Enter character dialogue or narration..."
                style={{
                  width: '100%',
                  padding: '9px 10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  fontSize: '0.78rem',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.7)' }}>
                Actor Voice
              </label>
              <select
                value={voiceVoice}
                onChange={(e) => onVoiceVoiceChange && onVoiceVoiceChange(e.target.value)}
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  backgroundColor: '#18191c',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  fontSize: '0.78rem'
                }}
              >
                <option value="Rohan">Rohan (Hindi / English Narrative Warm)</option>
                <option value="Aditi">Aditi (Expressive Storyteller)</option>
                <option value="Kabir">Kabir (Deep &amp; Resonant Elder)</option>
                <option value="Priya">Priya (Bright &amp; Energetic)</option>
                <option value="Elara">Elara (Cinematic Narrator)</option>
              </select>
            </div>

            {/* Play / Stop Dialogue Audio */}
            <button
              type="button"
              onClick={() => {
                if (isAudioMuted && onToggleAudioMute) {
                  onToggleAudioMute();
                }
                if (onToggleAudioPlay) {
                  onToggleAudioPlay(true);
                  return;
                }
                if (isAudioPlaying) {
                  stopDialogue();
                  setIsPlayingAudio(false);
                } else {
                  speakDialogue({
                    text: voiceText,
                    voiceId: voiceVoice,
                    volume: isAudioMuted ? 80 : audioVolume,
                    onStart: () => setIsPlayingAudio(true),
                    onEnd: () => setIsPlayingAudio(false)
                  });
                }
                if (onSynthesizeAudio) onSynthesizeAudio(voiceText, voiceVoice);
              }}
              style={{
                padding: '11px',
                borderRadius: '10px',
                background: isAudioPlaying || isPlayingAudio
                  ? 'linear-gradient(90deg, #dc2626 0%, #ea580c 100%)'
                  : 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.89) 100%)',
                color: '#fff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 16px rgba(86, 77, 255, 0.35)'
              }}
            >
              {(isAudioPlaying || isPlayingAudio) ? <Pause size={16} /> : <Volume2 size={16} />}
              <span>{(isAudioPlaying || isPlayingAudio) ? 'Stop Audio Preview' : 'Synthesize & Play Voiceover'}</span>
            </button>

            {/* Timeline Auto-Sync Toggle */}
            <label style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '0.73rem',
              color: '#e2e8f0',
              cursor: 'pointer'
            }}>
              <span>Play Audio Automatically on Scene Play</span>
              <input
                type="checkbox"
                checked={audioSyncEnabled}
                onChange={() => onToggleAudioSync && onToggleAudioSync()}
                style={{ accentColor: '#a855f7', cursor: 'pointer' }}
              />
            </label>

            {/* Upload Custom Audio File (.mp3, .wav, .ogg, .m4a) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
                Import Custom Audio / SFX
              </span>
              <input
                ref={audioFileInputRef}
                type="file"
                accept="audio/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = URL.createObjectURL(file);
                  const tmpAudio = new window.Audio(url);
                  tmpAudio.onloadedmetadata = () => {
                    onSelectAudioTrack && onSelectAudioTrack({
                      title: file.name,
                      url,
                      kind: 'upload',
                      duration: Number.isFinite(tmpAudio.duration) ? tmpAudio.duration : 5.0
                    });
                  };
                  tmpAudio.onerror = () => {
                    onSelectAudioTrack && onSelectAudioTrack({ title: file.name, url, kind: 'upload', duration: 5.0 });
                  };
                  e.target.value = '';
                }}
              />
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => audioFileInputRef.current?.click()}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    color: '#fff',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Upload size={14} />
                  <span>Upload MP3 / WAV</span>
                </button>
                {audioTrack?.url && (
                  <a
                    href={audioTrack.url}
                    download={audioTrack.title || 'animdraft-audio.wav'}
                    title="Download active audio file"
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(16, 185, 129, 0.16)',
                      border: '1px solid rgba(16, 185, 129, 0.4)',
                      color: '#34d399',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textDecoration: 'none'
                    }}
                  >
                    <Download size={14} />
                  </a>
                )}
              </div>

              {/* Studio Built-in SFX Clips */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
                {SFX_PRESETS.map((sfx) => (
                  <button
                    key={sfx.id}
                    type="button"
                    onClick={() => {
                      const url = createSynthesizedWavUrl({ presetId: sfx.id, durationSec: sfx.durationSec });
                      onSelectAudioTrack && onSelectAudioTrack({
                        title: `SFX: ${sfx.label}.wav`,
                        url,
                        kind: 'sfx',
                        duration: sfx.durationSec
                      });
                    }}
                    style={{
                      padding: '6px 8px',
                      borderRadius: '7px',
                      backgroundColor: audioTrack?.title === `SFX: ${sfx.label}.wav` ? 'rgba(168, 85, 247, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                      border: audioTrack?.title === `SFX: ${sfx.label}.wav` ? '1px solid #a855f7' : '1px solid rgba(255, 255, 255, 0.09)',
                      color: '#e2e8f0',
                      fontSize: '0.68rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    + {sfx.label}
                  </button>
                ))}
              </div>

              {audioTrack && (
                <div style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(168, 85, 247, 0.14)',
                  border: '1px solid rgba(168, 85, 247, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px'
                }}>
                  <span style={{ fontSize: '0.72rem', color: '#e9d5ff', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Track: {audioTrack.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => onClearAudioTrack && onClearAudioTrack()}
                    title="Revert to Voiceover TTS Track"
                    style={{ background: 'none', border: 'none', color: '#fca5a5', fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 7: TEXT OVERLAYS */}
        {activePanel === 'text' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.75rem', margin: 0 }}>
              Add cinematic titles, character speech subtitles, and watermark overlays to your 2D Studio Canvas.
            </p>

            <button
              type="button"
              onClick={() => onAddTextOverlay && onAddTextOverlay({
                id: `title-${Date.now()}`,
                type: 'title',
                text: 'EPIC RIVER LEGEND',
                fontSize: 28,
                color: '#ffffff',
                x: 50,
                y: 14
              })}
              style={{
                padding: '14px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#fff',
                fontSize: '1.1rem',
                fontWeight: 800,
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span>+ Add Main Title</span>
              <Type size={16} color="#60a5fa" />
            </button>

            <button
              type="button"
              onClick={() => onAddTextOverlay && onAddTextOverlay({
                id: `sub-${Date.now()}`,
                type: 'subtitle',
                text: 'Chapter 1: The Sacred Bells',
                fontSize: 18,
                color: '#93c5fd',
                x: 50,
                y: 24
              })}
              style={{
                padding: '12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: 'rgba(255, 255, 255, 0.85)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span>+ Add Subtitle</span>
              <Type size={14} color="#93c5fd" />
            </button>

            <button
              type="button"
              onClick={() => onAddTextOverlay && onAddTextOverlay({
                id: `dial-${Date.now()}`,
                type: 'dialogue',
                text: "Deepak: 'The ancient current leads us home.'",
                fontSize: 16,
                color: '#fef08a',
                x: 50,
                y: 84
              })}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: '0.78rem',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span>+ Add Dialogue Caption</span>
              <Type size={14} color="#fef08a" />
            </button>

            {textOverlays.length > 0 && (
              <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Active Overlays ({textOverlays.length})
                </span>
                {textOverlays.map((to) => (
                  <div
                    key={to.id}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span style={{ fontSize: '0.75rem', color: to.color, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                      {to.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveTextOverlay && onRemoveTextOverlay(to.id)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 7: THUMBNAIL GENERATOR */}
        {activePanel === 'thumbnail-gen' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px', flex: '0 0 auto', width: '100%', boxSizing: 'border-box' }}>
            <div>
              <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.75rem', margin: '0 0 12px 0', lineHeight: '1.4' }}>
                Capture 4K thumbnails with titles, badges, and branding for YouTube, Shorts &amp; Reels.
              </p>

              {/* Live Preview Card */}
              <div style={{
                borderRadius: '12px',
                aspectRatio: thumbRatio === '9:16' ? '9/16' : thumbRatio === '1:1' ? '1/1' : '16/9',
                maxHeight: '180px',
                backgroundColor: '#0a0b0e',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: '12px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                margin: '0 auto 14px',
                width: '100%'
              }}>
                {/* Background Plate / Current Bg */}
                {currentBg && currentBg.startsWith('http') ? (
                  <img src={currentBg} alt="Thumbnail plate" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                ) : (
                  <div style={{ position: 'absolute', inset: 0, background: currentBg || 'radial-gradient(circle at 70% 30%, #4285F433 0%, #0a0b0e 70%)' }} />
                )}

                {/* Dark Vignette Overlay */}
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.85) 100%)' }} />

                {/* Live Elements */}
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {thumbBadge && (
                    <span style={{
                      backgroundColor: thumbTheme === 'gold' ? '#f59e0b' : thumbTheme === 'red' ? '#ef4444' : thumbTheme === 'neon' ? '#10b981' : '#4285F4',
                      color: '#fff',
                      fontSize: '0.58rem',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      width: 'fit-content',
                      letterSpacing: '0.04em'
                    }}>
                      {thumbBadge.toUpperCase()}
                    </span>
                  )}
                  <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#fff', lineHeight: '1.2', textShadow: '0 2px 6px rgba(0,0,0,0.8)' }}>
                    {thumbTitle || 'AnimDraft Animation'}
                  </div>
                </div>
              </div>
            </div>

            {/* Ratio Selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>
                Aspect Ratio
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {[
                  { id: '16:9', label: '16:9 (YouTube)' },
                  { id: '9:16', label: '9:16 (Shorts)' },
                  { id: '1:1', label: '1:1 (Square)' }
                ].map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setThumbRatio(r.id)}
                    style={{
                      padding: '6px 4px',
                      borderRadius: '6px',
                      border: thumbRatio === r.id ? '1px solid #4285F4' : '1px solid rgba(255,255,255,0.08)',
                      backgroundColor: thumbRatio === r.id ? 'rgba(66, 133, 244, 0.15)' : 'rgba(255,255,255,0.04)',
                      color: thumbRatio === r.id ? '#60a5fa' : 'rgba(255,255,255,0.7)',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Title Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>
                Headline Title
              </label>
              <input
                type="text"
                value={thumbTitle}
                onChange={(e) => setThumbTitle(e.target.value)}
                placeholder="Enter compelling thumbnail headline..."
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff',
                  fontSize: '0.78rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Badge Text Input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>
                Badge Pill
              </label>
              <input
                type="text"
                value={thumbBadge}
                onChange={(e) => setThumbBadge(e.target.value)}
                placeholder="e.g. 4K ULTRA HD, EPISODE 1, NEW..."
                style={{
                  padding: '8px 10px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff',
                  fontSize: '0.78rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Accent Theme Colors */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>
                Accent Theme
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[
                  { id: 'cyber', label: 'Blue', color: '#4285F4' },
                  { id: 'gold', label: 'Gold', color: '#f59e0b' },
                  { id: 'red', label: 'Red', color: '#ef4444' },
                  { id: 'neon', label: 'Green', color: '#10b981' }
                ].map(thm => (
                  <button
                    key={thm.id}
                    type="button"
                    onClick={() => setThumbTheme(thm.id)}
                    style={{
                      flex: 1,
                      padding: '6px 8px',
                      borderRadius: '6px',
                      border: thumbTheme === thm.id ? `2px solid ${thm.color}` : '1px solid rgba(255,255,255,0.08)',
                      backgroundColor: 'rgba(255,255,255,0.04)',
                      color: thumbTheme === thm.id ? thm.color : 'rgba(255,255,255,0.7)',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {thm.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Export Button */}
            <button
              type="button"
              disabled={isExportingThumb}
              onClick={handleExportThumbnail}
              style={{
                marginTop: '8px',
                padding: '12px',
                borderRadius: '10px',
                backgroundColor: '#4285F4',
                color: '#fff',
                border: 'none',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: isExportingThumb ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(66, 133, 244, 0.4)',
                opacity: isExportingThumb ? 0.7 : 1
              }}
            >
              {isExportingThumb ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Rendering Thumbnail...</span>
                </>
              ) : (
                <>
                  <Download size={16} />
                  <span>Export 4K Thumbnail (PNG)</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* TAB 8: INTERACTIVE CANVAS & PROJECT SETTINGS */}
        {activePanel === 'settings' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
              Canvas &amp; Viewport Settings
            </span>

            {/* Aspect Ratio Selector */}
            {onAspectRatioChange && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>Stage Aspect Ratio</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                  {['16:9', '9:16', '1:1'].map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onAspectRatioChange(r)}
                      style={{
                        padding: '6px 0',
                        borderRadius: '6px',
                        border: aspectRatio === r ? '1px solid #4285F4' : '1px solid rgba(255,255,255,0.1)',
                        backgroundColor: aspectRatio === r ? 'rgba(66,133,244,0.2)' : 'rgba(255,255,255,0.04)',
                        color: aspectRatio === r ? '#60a5fa' : '#fff',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stage Zoom Slider */}
            {onZoomChange && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem' }}>
                  <span style={{ color: 'rgba(255,255,255,0.75)' }}>Canvas Zoom</span>
                  <span style={{ fontWeight: 700, color: '#60a5fa' }}>{zoomLevel}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="160"
                  value={zoomLevel}
                  onChange={(e) => onZoomChange(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#4285F4' }}
                />
              </div>
            )}

            {/* Guide & Snap Toggles */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
                Guides &amp; Alignment
              </span>
              {onToggleGrid && (
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: '#e2e8f0', cursor: 'pointer' }}>
                  <span>Rule-of-Thirds Grid (G)</span>
                  <input type="checkbox" checked={showGrid} onChange={onToggleGrid} style={{ accentColor: '#4285F4' }} />
                </label>
              )}
              {onToggleSafeZones && (
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: '#e2e8f0', cursor: 'pointer' }}>
                  <span>Title &amp; Action Safe Zones</span>
                  <input type="checkbox" checked={showSafeZones} onChange={onToggleSafeZones} style={{ accentColor: '#f59e0b' }} />
                </label>
              )}
              {onToggleSnapToGrid && (
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: '#e2e8f0', cursor: 'pointer' }}>
                  <span>Snap Positions to 5% Grid</span>
                  <input type="checkbox" checked={snapToGrid} onChange={onToggleSnapToGrid} style={{ accentColor: '#10b981' }} />
                </label>
              )}
            </div>

            {/* Backdrop Fitting & Effects */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
                Backdrop Display
              </span>
              {onBgOpacityChange && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem' }}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>Opacity</span>
                    <span style={{ fontWeight: 700 }}>{bgOpacity}%</span>
                  </div>
                  <input type="range" min="0" max="100" value={bgOpacity} onChange={(e) => onBgOpacityChange(Number(e.target.value))} style={{ width: '100%', accentColor: '#a78bfa' }} />
                </div>
              )}
              {onBgBlurChange && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem' }}>
                    <span style={{ color: 'rgba(255,255,255,0.7)' }}>Depth Blur</span>
                    <span style={{ fontWeight: 700 }}>{bgBlur}px</span>
                  </div>
                  <input type="range" min="0" max="20" value={bgBlur} onChange={(e) => onBgBlurChange(Number(e.target.value))} style={{ width: '100%', accentColor: '#a78bfa' }} />
                </div>
              )}
              {onBgFitChange && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                  {[{ id: 'cover', label: 'Fill Frame' }, { id: 'contain', label: 'Fit Image' }, { id: 'fill', label: 'Stretch' }].map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onBgFitChange(f.id)}
                      style={{
                        padding: '6px 4px',
                        borderRadius: '6px',
                        border: bgFit === f.id ? '1px solid #a78bfa' : '1px solid rgba(255,255,255,0.1)',
                        backgroundColor: bgFit === f.id ? 'rgba(167,139,250,0.2)' : 'rgba(255,255,255,0.04)',
                        color: bgFit === f.id ? '#ddd6fe' : '#fff',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}
              {onResetBg && (
                <button
                  type="button"
                  onClick={onResetBg}
                  style={{
                    padding: '6px',
                    borderRadius: '6px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    color: '#cbd5e1',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Reset Backdrop Settings
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '0.74rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'rgba(255,255,255,0.55)' }}>Stage Engine</span>
                <span style={{ fontWeight: 700, color: '#4ade80' }}>Spine 2D WebGL 4.2</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'rgba(255,255,255,0.55)' }}>Frame Rate</span>
                <span style={{ fontWeight: 700 }}>60 FPS Adaptive</span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
