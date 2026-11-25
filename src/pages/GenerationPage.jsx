import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Sparkles,
  Share2,
  Copy,
  Check,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Film,
  Wand2,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Crop,
  ShieldCheck,
  Eye,
  Paintbrush,
  Sun,
  Moon,
  ChevronDown,
  Move
} from 'lucide-react';

const GENERATION_PRESETS = {
  '20466082': {
    id: '20466082',
    title: 'Vibrant Indian River Village at Golden Hour',
    prompt: 'A vibrant Indian village with a thatched hut by the sacred river during golden hour, ultra-detailed textures, warm atmospheric sunlight, cinematic cartoon animation style, 4k octane render',
    negativePrompt: 'blurry, low quality, bad anatomy, distorted face, text, watermark, bad lighting, lowres artifacts, deformed limbs',
    model: 'Village Style LoRA v2',
    styleId: 'Village Style',
    checkpoint: 'AnimDraft SDXL Turbo Engine v2.4',
    aspectRatio: '16:9',
    resolution: '1920 × 1080',
    seed: '20466082',
    steps: 30,
    cfgScale: 7.5,
    promptStrength: 0.85,
    conditionFactor: 0.70,
    conditionScale: 1.15,
    imageStrength: 0.65,
    sampler: 'DPM++ 2M Karras',
    createdTime: 'Today at 01:25 AM',
    author: 'Biplab Studio',
    image: 'https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp',
    variations: [
      { id: '20466081', image: 'https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp', title: 'Shot 1: Wide Riverbed' },
      { id: '20466082', image: 'https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp', title: 'Shot 2: Golden Hour Hut (Current)' },
      { id: '20466083', image: 'https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp', title: 'Shot 3: Temple & River' },
      { id: '20466084', image: 'https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp', title: 'Shot 4: Village Morning' }
    ]
  }
};

const POSES = [
  { id: 'walking', name: 'Walking Front', icon: '🚶' },
  { id: 'sitting', name: 'Sitting Peaceful', icon: '🧘' },
  { id: 'standing', name: 'Standing Heroic', icon: '🧍' },
  { id: 'dancing', name: 'Dancing Joyful', icon: '💃' },
  { id: 'waving', name: 'Waving Hand', icon: '👋' },
  { id: 'karate', name: 'Action Combat', icon: '🥋' }
];

export default function GenerationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, deductCredits, showToast } = useAuth();

  const generationId = id || '20466082';
  const genData = GENERATION_PRESETS[generationId] || {
    ...GENERATION_PRESETS['20466082'],
    id: generationId,
    seed: generationId
  };

  // Active view states
  const [activeImageIndex, setActiveImageIndex] = useState(1);
  const [activeImage, setActiveImage] = useState(genData.variations[1]?.image || genData.image);
  const [currentPrompt, setCurrentPrompt] = useState(genData.prompt);
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [editedPromptText, setEditedPromptText] = useState(genData.prompt);

  // Canvas Viewport Controls
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, initialPanX: 0, initialPanY: 0 });
  const canvasViewportRef = useRef(null);

  // AI Painting / Masking state
  const [isPaintMode, setIsPaintMode] = useState(false);
  const [brushSize, setBrushSize] = useState(28);
  const [maskStrokes, setMaskStrokes] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const paintCanvasRef = useRef(null);

  // Image processing & transformation states
  const [isUpscaling, setIsUpscaling] = useState(false);
  const [upscaleType, setUpscaleType] = useState('creative'); // 'creative' or 'normal'
  const [upscaleFactor, setUpscaleFactor] = useState('4x');
  const [isUpscaled, setIsUpscaled] = useState(false);
  const [isBgRemoved, setIsBgRemoved] = useState(false);
  const [lightingMode, setLightingMode] = useState('day'); // 'day' or 'night'
  const [selectedPose, setSelectedPose] = useState('walking');

  // Sliders
  const [promptStrength, setPromptStrength] = useState(genData.promptStrength);
  const [conditionFactor, setConditionFactor] = useState(genData.conditionFactor);
  const [conditionScale, setConditionScale] = useState(genData.conditionScale);
  const [imageStrength, setImageStrength] = useState(genData.imageStrength);

  // Feedback & Copy states
  const [rating, setRating] = useState(null);
  const [ratingCommentOpen, setRatingCommentOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSeedCopied, setIsSeedCopied] = useState(false);
  const [downloadDropdownOpen, setDownloadDropdownOpen] = useState(false);
  const [showCreativeUpscaleTooltip, setShowCreativeUpscaleTooltip] = useState(false);

  // Switch image by index
  const selectImageByIndex = (newIdx) => {
    if (newIdx >= 0 && newIdx < genData.variations.length) {
      setActiveImageIndex(newIdx);
      setActiveImage(genData.variations[newIdx].image);
      setMaskStrokes([]);
      showToast(`Switched to ${genData.variations[newIdx].title}`, 'info');
    }
  };

  // Keyboard navigation: ArrowLeft and ArrowRight to navigate variations
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') {
        selectImageByIndex((activeImageIndex - 1 + genData.variations.length) % genData.variations.length);
      } else if (e.key === 'ArrowRight') {
        selectImageByIndex((activeImageIndex + 1) % genData.variations.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeImageIndex, genData.variations.length]);

  // Handle canvas mouse drag / pan
  const handleMouseDown = (e) => {
    if (isPaintMode) {
      setIsDrawing(true);
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setMaskStrokes((prev) => [...prev, { x, y, size: brushSize }]);
    } else if (e.button === 0 && zoomLevel > 1) {
      setIsDraggingCanvas(true);
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        initialPanX: panPosition.x,
        initialPanY: panPosition.y
      };
    }
  };

  const handleMouseMove = (e) => {
    if (isPaintMode && isDrawing) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setMaskStrokes((prev) => [...prev, { x, y, size: brushSize }]);
    } else if (isDraggingCanvas) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPanPosition({
        x: dragStartRef.current.initialPanX + dx,
        y: dragStartRef.current.initialPanY + dy
      });
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    setIsDraggingCanvas(false);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(currentPrompt);
    setIsCopied(true);
    showToast('Prompt copied to clipboard!', 'success');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleAutoOptimizePrompt = () => {
    const optimized = `${currentPrompt}, masterpiece, atmospheric sunlight, octane render 4k, trending on artstation, photorealistic cinematic lighting, ultra-high detail`;
    setCurrentPrompt(optimized);
    setEditedPromptText(optimized);
    showToast('Auto-Optimised prompt with cinematic modifiers!', 'success');
  };

  const handleSavePromptEdit = () => {
    setCurrentPrompt(editedPromptText);
    setIsEditingPrompt(false);
    showToast('Prompt updated successfully!', 'success');
  };

  const handleCopySeed = () => {
    navigator.clipboard?.writeText(genData.seed);
    setIsSeedCopied(true);
    showToast(`Seed #${genData.seed} copied!`, 'info');
    setTimeout(() => setIsSeedCopied(false), 2000);
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url);
    showToast('Public generation link copied to clipboard!', 'success');
  };

  const handleUpscale = (type = 'creative') => {
    setIsUpscaling(true);
    setUpscaleType(type);
    showToast(type === 'creative' 
      ? 'A detailed image enhancement effectively enhancing lost details by upscaling individual pixels using prompt as reference (100% Free)...' 
      : 'Applying standard super-resolution upscaling (100% Free)...', 'info');

    setTimeout(() => {
      setIsUpscaling(false);
      setIsUpscaled(true);
      showToast('4K Super-Resolution Upscale Completed! (100% Free Lifetime Access)', 'success');
    }, 1500);
  };

  const handleRemoveBg = () => {
    setIsBgRemoved(!isBgRemoved);
    showToast(isBgRemoved ? 'Restored original background' : 'Extracted cutout subject with transparent background (100% Free)!', 'success');
  };

  const handleToggleDayNight = (targetMode) => {
    if (lightingMode === targetMode) return;
    setLightingMode(targetMode);
    if (targetMode === 'night') {
      setActiveImage('https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp');
      showToast('Transformed scene into atmospheric Night-Time with moonlight shadows!', 'success');
    } else {
      setActiveImage(genData.variations[activeImageIndex].image);
      showToast('Transformed scene into golden daytime sunlight!', 'success');
    }
  };

  const handleDownload = (format = 'png') => {
    setDownloadDropdownOpen(false);
    showToast(`Preparing ${format.toUpperCase()} asset download...`, 'info');
    const link = document.createElement('a');
    link.href = activeImage;
    link.download = `animdraft-generation-${generationId}-${lightingMode}.${format === 'svg' ? 'svg' : format === 'jpg' ? 'jpg' : 'png'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloaded generation as ${format.toUpperCase()}!`, 'success');
  };

  const handleApplyPose = (poseId) => {
    setSelectedPose(poseId);
    showToast(`Applied Pose: ${POSES.find(p => p.id === poseId)?.name}. Move to Canvas to animate!`, 'success');
  };

  return (
    <div style={{
      height: '100vh',
      width: '100%',
      backgroundColor: '#0b0c10',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    }}>
      {/* 1. TOP HEADER BAR (Ky in AutoDraft architecture) */}
      <header className="atd-editor-header" style={{
        height: '60px',
        backgroundColor: '#14151a',
        borderBottom: '1px solid #232426',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        flexShrink: 0,
        zIndex: 40
      }}>
        {/* Left Side: AutoDraft Logo + Back button + Title & Status Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="#3b82f6" />
              <path d="M2 17L12 22L22 17" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M2 12L12 17L22 12" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>
              auto<span style={{ color: '#3b82f6' }}>draft</span>
            </span>
          </Link>

          <div style={{ width: '1px', height: '20px', backgroundColor: '#2d2e36' }} />

          <button
            type="button"
            onClick={() => navigate('/studio')}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              padding: '6px 12px',
              color: '#d1d5db',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.813rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background 0.2s'
            }}
          >
            <ArrowLeft size={14} />
            Back to Studio
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.01em' }}>
              Generation #{generationId}
            </span>
            <span className="atd-hide-mobile" style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#34d399',
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <CheckCircle2 size={12} />
              Generation Complete
            </span>
            <span className="atd-hide-mobile" style={{ color: '#6b7280', fontSize: '0.78rem' }}>• {genData.model}</span>
          </div>
        </div>

        {/* Right Side: Header Sub-bar & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {/* Resolution & Aspect ratio badges */}
          <span className="atd-hide-mobile" style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: '#9ca3af',
            fontSize: '0.75rem',
            padding: '4px 8px',
            borderRadius: '6px',
            whiteSpace: 'nowrap'
          }}>
            {isUpscaled ? '3840×2160' : genData.resolution}
          </span>
          <span className="atd-hide-mobile" style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: '#9ca3af',
            fontSize: '0.75rem',
            padding: '4px 8px',
            borderRadius: '6px'
          }}>
            {genData.aspectRatio}
          </span>

          {/* Download Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setDownloadDropdownOpen(!downloadDropdownOpen)}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                padding: '6px 10px',
                color: '#e5e7eb',
                fontSize: '0.813rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                whiteSpace: 'nowrap'
              }}
            >
              <Download size={14} />
              Download
              <ChevronDown size={12} />
            </button>

            {downloadDropdownOpen && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                backgroundColor: '#1b1c22',
                border: '1px solid #303138',
                borderRadius: '10px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.6)',
                padding: '6px',
                minWidth: '180px',
                zIndex: 60,
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
              }}>
                <button
                  type="button"
                  onClick={() => handleDownload('png')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    color: '#e5e7eb',
                    fontSize: '0.813rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span>PNG High-Res</span>
                  <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>4K</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('jpg')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    color: '#e5e7eb',
                    fontSize: '0.813rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span>JPEG Standard</span>
                  <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>Standard</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('svg')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    color: '#60a5fa',
                    fontSize: '0.813rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(59,130,246,0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span>Vector Download</span>
                  <span style={{ color: '#3b82f6', fontSize: '0.75rem' }}>SVG</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleShare}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              padding: '6px 10px',
              color: '#e5e7eb',
              fontSize: '0.813rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              whiteSpace: 'nowrap'
            }}
          >
            <Share2 size={14} />
            Share
          </button>

          {/* PRIMARY BUTTON: Move to Canvas */}
          <Link
            to={`/studio?template=${encodeURIComponent(genData.styleId)}&generation=${generationId}&pose=${selectedPose}`}
            style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '7px 14px',
              fontSize: '0.813rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              textDecoration: 'none',
              boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)',
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}
          >
            <Film size={14} />
            Move to Canvas
          </Link>
        </div>
      </header>

      {/* 2. MAIN 2-COLUMN WORKSPACE (e4, t4, Gy) */}
      <div className="atd-generation-layout" style={{
        flex: 1,
        overflow: 'hidden'
      }}>
        {/* LEFT COLUMN: The Structure Canvas Workspace (64% / 1fr) */}
        <div style={{
          backgroundColor: '#0e0f14',
          borderRight: '1px solid #232426',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Canvas Sub-Header Bar: Zoom tools, Paint toggle, and Navigation controls */}
          <div style={{
            height: '48px',
            backgroundColor: '#121318',
            borderBottom: '1px solid #232426',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            zIndex: 20
          }}>
            {/* Left: View mode toggles */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setIsPaintMode(false)}
                style={{
                  background: !isPaintMode ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                  border: !isPaintMode ? '1px solid #3b82f6' : '1px solid transparent',
                  color: !isPaintMode ? '#60a5fa' : '#9ca3af',
                  borderRadius: '6px',
                  padding: '4px 10px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <Eye size={13} />
                Inspect Canvas
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPaintMode(!isPaintMode);
                  showToast(isPaintMode ? 'Canvas inspection active' : 'AI Inpaint / Eraser Brush active! Draw on canvas.', 'info');
                }}
                style={{
                  background: isPaintMode ? 'rgba(168, 85, 247, 0.2)' : 'transparent',
                  border: isPaintMode ? '1px solid #a855f7' : '1px solid transparent',
                  color: isPaintMode ? '#c084fc' : '#9ca3af',
                  borderRadius: '6px',
                  padding: '4px 10px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <Paintbrush size={13} />
                AI Paint / Inpaint Brush
              </button>

              {isPaintMode && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '6px' }}>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Size:</span>
                  <input
                    type="range"
                    min="10"
                    max="60"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    style={{ width: '80px', accentColor: '#a855f7' }}
                  />
                  <span style={{ fontSize: '0.75rem', color: '#c084fc' }}>{brushSize}px</span>
                  {maskStrokes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMaskStrokes([])}
                      style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        color: '#f87171',
                        borderRadius: '4px',
                        padding: '2px 8px',
                        fontSize: '0.7rem',
                        cursor: 'pointer'
                      }}
                    >
                      Clear Mask
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Right: Zoom & Reset tools */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '4px'
                }}
                title="Zoom Out"
              >
                <ZoomOut size={15} />
              </button>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af', minWidth: '40px', textAlign: 'center' }}>
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(3, z + 0.25))}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '4px'
                }}
                title="Zoom In"
              >
                <ZoomIn size={15} />
              </button>
              <button
                type="button"
                onClick={() => { setZoomLevel(1); setPanPosition({ x: 0, y: 0 }); }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '4px'
                }}
                title="Reset View"
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </div>

          {/* Central Interactive Canvas Viewport */}
          <div
            ref={canvasViewportRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
              cursor: isPaintMode ? 'crosshair' : zoomLevel > 1 ? (isDraggingCanvas ? 'grabbing' : 'grab') : 'default',
              padding: '24px'
            }}
          >
            {/* Left Prev Arrow Button */}
            <button
              type="button"
              onClick={() => selectImageByIndex((activeImageIndex - 1 + genData.variations.length) % genData.variations.length)}
              style={{
                position: 'absolute',
                left: '20px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'rgba(20, 21, 26, 0.8)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                cursor: 'pointer',
                zIndex: 30,
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(20, 21, 26, 0.8)'}
            >
              <ArrowLeft size={18} />
            </button>

            {/* Right Next Arrow Button */}
            <button
              type="button"
              onClick={() => selectImageByIndex((activeImageIndex + 1) % genData.variations.length)}
              style={{
                position: 'absolute',
                right: '20px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'rgba(20, 21, 26, 0.8)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                cursor: 'pointer',
                zIndex: 30,
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(20, 21, 26, 0.8)'}
            >
              <ArrowRight size={18} />
            </button>

            {/* Canvas Stage Area */}
            <div style={{
              width: '100%',
              maxWidth: '820px',
              aspectRatio: '16/9',
              borderRadius: '12px',
              overflow: 'hidden',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.85)',
              border: '1px solid #282930',
              background: isBgRemoved 
                ? 'repeating-conic-gradient(#1f2026 0% 25%, #2a2b34 0% 50%) 50% / 20px 20px'
                : '#000',
              transform: `translate(${panPosition.x}px, ${panPosition.y}px) scale(${zoomLevel})`,
              transformOrigin: 'center center',
              transition: isDraggingCanvas ? 'none' : 'transform 0.15s ease-out'
            }}>
              {/* Image element */}
              <img
                src={activeImage}
                alt={genData.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  userSelect: 'none',
                  filter: isUpscaled ? 'contrast(1.04) saturate(1.08)' : 'none'
                }}
                draggable={false}
              />

              {/* Inpaint Paint Strokes Layer */}
              {maskStrokes.map((stroke, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: `${stroke.x}%`,
                    top: `${stroke.y}%`,
                    width: `${stroke.size}px`,
                    height: `${stroke.size}px`,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(239, 68, 68, 0.55)',
                    transform: 'translate(-50%, -50%)',
                    pointerEvents: 'none'
                  }}
                />
              ))}

              {/* Upscaling in-progress overlay */}
              {isUpscaling && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(11, 12, 16, 0.85)',
                  backdropFilter: 'blur(10px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  zIndex: 25
                }}>
                  <RefreshCw size={36} color="#3b82f6" className="animate-spin" />
                  <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.95rem' }}>
                    {upscaleType === 'creative' 
                      ? 'Generating Creative Neural Details with Prompt Guidance...' 
                      : 'Super-Resolution Pixel Upscaling (4K)...'}
                  </span>
                </div>
              )}

              {/* Top-Right Quick Download Icon (KN in AutoDraft) */}
              <button
                type="button"
                onClick={() => handleDownload('png')}
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  backgroundColor: 'rgba(0, 0, 0, 0.65)',
                  backdropFilter: 'blur(6px)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '6px',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  cursor: 'pointer',
                  zIndex: 20
                }}
                title="Quick Download PNG"
              >
                <Download size={16} />
              </button>

              {/* Floating Feedback Rating Widget (ZN in AutoDraft) */}
              <div style={{
                position: 'absolute',
                bottom: '16px',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'rgba(35, 36, 38, 0.88)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '8px',
                padding: '6px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                zIndex: 20,
                boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
              }}>
                {rating === null ? (
                  <>
                    <span style={{ fontSize: '0.813rem', color: '#e5e7eb', fontWeight: 500 }}>
                      Do you like the output?
                    </span>
                    <button
                      type="button"
                      onClick={() => { setRating('up'); showToast('Thank you for your rating!', 'success'); }}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1rem', padding: '2px 4px' }}
                    >
                      👍
                    </button>
                    <button
                      type="button"
                      onClick={() => { setRating('down'); showToast('Feedback recorded. Model will optimize.', 'info'); }}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1rem', padding: '2px 4px' }}
                    >
                      👎
                    </button>
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: '0.813rem', color: '#34d399', fontWeight: 600 }}>
                      Thank you!
                    </span>
                    <span style={{ color: '#4b5563' }}>•</span>
                    <button
                      type="button"
                      onClick={() => showToast('Thank you for helping us improve our generative models!', 'info')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#60a5fa',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        textDecoration: 'underline'
                      }}
                    >
                      Tell us more
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Filmstrip Variations Row (Xy in AutoDraft architecture) */}
          <div style={{
            height: '110px',
            backgroundColor: '#121318',
            borderTop: '1px solid #232426',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            padding: '12px 24px',
            flexShrink: 0
          }}>
            {genData.variations.map((v, idx) => (
              <div
                key={v.id}
                onClick={() => selectImageByIndex(idx)}
                style={{
                  height: '80px',
                  aspectRatio: '16/9',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  position: 'relative',
                  border: activeImageIndex === idx ? '2px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.1)',
                  cursor: 'pointer',
                  boxShadow: activeImageIndex === idx ? '0 0 15px rgba(59, 130, 246, 0.4)' : 'none',
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <img
                  src={v.image}
                  alt={v.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: 'rgba(0, 0, 0, 0.75)',
                  padding: '2px 6px',
                  fontSize: '0.688rem',
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {v.title}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: The Inspector & AI Generation Tools Panel (36% / Gy) */}
        <div style={{
          backgroundColor: '#14151a',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          padding: '20px',
          gap: '16px'
        }}>
          {/* Header of Inspector */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '12px',
            borderBottom: '1px solid #232426'
          }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 600 }}>
                Created on
              </span>
              <div style={{ fontSize: '0.813rem', color: '#e5e7eb', marginTop: '2px' }}>
                {genData.createdTime}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{
                backgroundColor: 'rgba(59, 130, 246, 0.15)',
                color: '#60a5fa',
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: '6px'
              }}>
                Text to Image
              </span>
            </div>
          </div>

          {/* Prompt Section with Edit & Copy */}
          <div style={{
            backgroundColor: '#1b1c22',
            border: '1px solid #2c2d35',
            borderRadius: '10px',
            padding: '14px',
            position: 'relative'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700 }}>
                Prompt
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleAutoOptimizePrompt}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#f59e0b',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  title="Auto-Optimise with AI"
                >
                  <Wand2 size={12} />
                  Auto-Optimise
                </button>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: isCopied ? '#10b981' : '#60a5fa',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {isCopied ? <Check size={12} /> : <Copy size={12} />}
                  {isCopied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            {isEditingPrompt ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <textarea
                  value={editedPromptText}
                  onChange={(e) => setEditedPromptText(e.target.value)}
                  rows={4}
                  style={{
                    width: '100%',
                    backgroundColor: '#121318',
                    border: '1px solid #3b82f6',
                    borderRadius: '6px',
                    color: '#fff',
                    padding: '8px',
                    fontSize: '0.813rem',
                    fontFamily: 'inherit',
                    resize: 'vertical'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setIsEditingPrompt(false)}
                    style={{ background: 'transparent', border: 'none', color: '#9ca3af', fontSize: '0.75rem', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePromptEdit}
                    style={{ background: '#3b82f6', border: 'none', borderRadius: '4px', color: '#fff', padding: '4px 10px', fontSize: '0.75rem', cursor: 'pointer' }}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p style={{
                color: '#e5e7eb',
                fontSize: '0.813rem',
                lineHeight: '1.5',
                margin: 0
              }}>
                "{currentPrompt}"
              </p>
            )}
          </div>

          {/* Negative Prompt */}
          <div style={{
            backgroundColor: '#16171d',
            border: '1px solid #262730',
            borderRadius: '8px',
            padding: '10px 12px'
          }}>
            <span style={{ fontSize: '0.7rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
              Negative Prompts
            </span>
            <p style={{ color: '#6b7280', fontSize: '0.75rem', margin: 0, lineHeight: '1.4' }}>
              {genData.negativePrompt}
            </p>
          </div>

          {/* Parameters Matrix (SN in AutoDraft) */}
          <div style={{
            backgroundColor: '#1b1c22',
            border: '1px solid #2c2d35',
            borderRadius: '10px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
              <span style={{ color: '#9ca3af' }}>Model Checkpoint:</span>
              <span style={{ color: '#fff', fontWeight: 600 }}>{genData.model}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
              <span style={{ color: '#9ca3af' }}>Seed:</span>
              <span
                onClick={handleCopySeed}
                style={{ color: '#60a5fa', fontWeight: 600, cursor: 'pointer', fontFamily: 'monospace' }}
                title="Click to copy seed"
              >
                #{genData.seed} {isSeedCopied ? '✓' : ''}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
              <span style={{ color: '#9ca3af' }}>Steps:</span>
              <span style={{ color: '#e5e7eb', fontWeight: 600 }}>{genData.steps} iterations</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
              <span style={{ color: '#9ca3af' }}>CFG Scale:</span>
              <span style={{ color: '#e5e7eb', fontWeight: 600 }}>{genData.cfgScale}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
              <span style={{ color: '#9ca3af' }}>Sampler:</span>
              <span style={{ color: '#e5e7eb', fontWeight: 600 }}>{genData.sampler}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
              <span style={{ color: '#9ca3af' }}>Commercial Rights:</span>
              <span style={{ color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck size={13} /> Full YouTube Monetization
              </span>
            </div>
          </div>

          {/* Interactive Sliders (Prompt Strength, Condition Factor) */}
          <div style={{
            backgroundColor: '#1b1c22',
            border: '1px solid #2c2d35',
            borderRadius: '10px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
                <span style={{ color: '#d1d5db' }}>Prompt Strength</span>
                <span style={{ color: '#60a5fa', fontWeight: 600 }}>{promptStrength}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={promptStrength}
                onChange={(e) => setPromptStrength(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#3b82f6', cursor: 'pointer' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
                <span style={{ color: '#d1d5db' }}>Condition Factor</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>{conditionFactor}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={conditionFactor}
                onChange={(e) => setConditionFactor(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#10b981', cursor: 'pointer' }}
              />
            </div>
          </div>

          {/* AI EDIT & TOOLS GRID (kN in AutoDraft) */}
          <div style={{
            backgroundColor: '#1b1c22',
            border: '1px solid #2c2d35',
            borderRadius: '10px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <span style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700 }}>
              AI Edit &amp; Tools
            </span>

            {/* 4 Quick Tools: Img2Img, Remove BG, Day to Night, Night to Day */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {/* Day to Night Toggle */}
              <button
                type="button"
                onClick={() => handleToggleDayNight(lightingMode === 'day' ? 'night' : 'day')}
                style={{
                  backgroundColor: lightingMode === 'night' ? 'rgba(139, 92, 246, 0.2)' : '#14151a',
                  border: lightingMode === 'night' ? '1px solid #8b5cf6' : '1px solid #2d2e36',
                  borderRadius: '8px',
                  padding: '10px',
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.78rem',
                  fontWeight: 600
                }}
              >
                {lightingMode === 'day' ? <Moon size={16} color="#8b5cf6" /> : <Sun size={16} color="#eab308" />}
                <span>{lightingMode === 'day' ? 'Day to Night' : 'Night to Day'}</span>
              </button>

              {/* Remove BG Toggle */}
              <button
                type="button"
                onClick={handleRemoveBg}
                style={{
                  backgroundColor: isBgRemoved ? 'rgba(59, 130, 246, 0.2)' : '#14151a',
                  border: isBgRemoved ? '1px solid #3b82f6' : '1px solid #2d2e36',
                  borderRadius: '8px',
                  padding: '10px',
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.78rem',
                  fontWeight: 600
                }}
              >
                <Crop size={16} color="#3b82f6" />
                <span>{isBgRemoved ? 'Restore BG' : 'Remove BG'}</span>
              </button>
            </div>

            {/* Creative Upscale Card */}
            <div style={{
              backgroundColor: '#14151a',
              border: '1px solid #2d2e36',
              borderRadius: '8px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.813rem', color: '#fff', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} color="#60a5fa" />
                  Creative 4K Upscale
                </span>
                <span style={{ fontSize: '0.7rem', color: '#4ade80', fontWeight: 700 }}>FREE (Unlimited)</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0, lineHeight: '1.4' }}>
                Enhances lost pixel details using prompt context as neural guide.
              </p>
              <button
                type="button"
                onClick={() => handleUpscale('creative')}
                disabled={isUpscaling}
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  marginTop: '4px'
                }}
              >
                <Sparkles size={13} />
                {isUpscaling ? 'Upscaling...' : 'Apply 4K Creative Upscale'}
              </button>
            </div>

            {/* Pose Maker Quick Selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600 }}>
                Rigging Pose Mannequin
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {POSES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleApplyPose(p.id)}
                    style={{
                      backgroundColor: selectedPose === p.id ? 'rgba(16, 185, 129, 0.2)' : '#14151a',
                      border: selectedPose === p.id ? '1px solid #10b981' : '1px solid #262730',
                      borderRadius: '6px',
                      padding: '6px 4px',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '0.72rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '2px'
                    }}
                  >
                    <span>{p.icon}</span>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
                      {p.name.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Move to Canvas Banner */}
          <Link
            to={`/studio?template=${encodeURIComponent(genData.styleId)}&generation=${generationId}&pose=${selectedPose}`}
            style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              padding: '14px',
              fontSize: '0.875rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              textDecoration: 'none',
              boxShadow: '0 6px 20px rgba(59, 130, 246, 0.35)',
              marginTop: 'auto'
            }}
          >
            <Film size={16} />
            Move to Studio Timeline Canvas
          </Link>
        </div>
      </div>
    </div>
  );
}
