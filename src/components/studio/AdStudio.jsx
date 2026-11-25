import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Download,
  Volume2,
  VolumeX,
  Layers,
  Video,
  ShoppingBag,
  Flame,
  Loader2
} from 'lucide-react';
import { CINEMA_VOICES } from '../../data/cinemaDefaultData';

export const AD_PRESETS = [
  {
    id: 'ad-sneakers',
    name: 'Sneaker Drop 2026',
    category: 'E-Commerce / Footwear',
    brand: 'AeroKicks',
    usp: 'Ultra-lightweight cloud cushioning made with recycled ocean plastics.',
    cta: 'Shop Now - 40% Off',
    platform: 'Instagram Reels',
    aspect: '9:16',
    duration: '15s',
    videoUrl: 'https://ovh-assets.autodraft.kr/ad-studio-preview-1.3x.mp4',
    poster: 'https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp',
    scenes: [
      { id: 1, title: 'Hook: Street Impact', text: 'Tired of heavy, uncomfortable shoes slowing your stride?', duration: '3.5s', shot: 'Extreme Close-Up' },
      { id: 2, title: 'Solution: Cloud Cushion', text: 'Meet AeroKicks: 180g of featherweight foam engineered for all-day comfort.', duration: '5.0s', shot: 'Product Macro Rotation' },
      { id: 3, title: 'Call To Action', text: 'Limited drop. Use code AEROPRO for 40% off today only.', duration: '6.5s', shot: 'Dynamic Hero Angle' }
    ]
  },
  {
    id: 'ad-saas',
    name: 'AI Workflow Assistant',
    category: 'Tech / Software',
    brand: 'FlowCraft AI',
    usp: 'Automate 80% of repetitive creator tasks in seconds with generative AI.',
    cta: 'Start Free Trial',
    platform: 'YouTube Shorts',
    aspect: '9:16',
    duration: '30s',
    videoUrl: 'https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4',
    poster: 'https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp',
    scenes: [
      { id: 1, title: 'Hook: The Creator Burnout', text: 'Spending 6 hours editing one YouTube video? Stop wasting your nights.', duration: '5.0s', shot: 'Close-Up Screen Zoom' },
      { id: 2, title: 'Feature: 1-Click Storyboard', text: 'FlowCraft AI turns your raw ideas into full animation sequences in 60 seconds.', duration: '12.0s', shot: 'High-Tech UI Demo' },
      { id: 3, title: 'CTA: 100% Free VIP', text: 'No credit card required. Claim your free 1,000 credits now.', duration: '13.0s', shot: 'Modern Kinetic Typography' }
    ]
  },
  {
    id: 'ad-coffee',
    name: 'Artisan Cold Brew',
    category: 'Food & Beverage',
    brand: 'Misty Peak Roasters',
    usp: 'Slow-steeped organic single-origin Arabica beans with zero bitterness.',
    cta: 'Order Cold Pack',
    platform: 'TikTok Ads',
    aspect: '9:16',
    duration: '15s',
    videoUrl: 'https://az-assets.autodraft.kr/internal-assets/animation-studio.mp4',
    poster: 'https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp',
    scenes: [
      { id: 1, title: 'Sensory Hook', text: 'Hear that crisp morning crack? Pure nitrogen-infused cold brew bliss.', duration: '4.0s', shot: 'Slow-Motion Pouring Shot' },
      { id: 2, title: 'Craftsmanship', text: 'Roasted in small batches from high-altitude Himalayan estates.', duration: '6.0s', shot: 'Warm Coffee Farm Landscape' },
      { id: 3, title: 'First Order Bonus', text: 'Get free express shipping on your first cold brew box.', duration: '5.0s', shot: 'Pack Shot with Discount Badge' }
    ]
  }
];

export default function AdStudio({ showToast = () => {}, onOpenStudio = () => {} }) {
  const [selectedPreset, setSelectedPreset] = useState(AD_PRESETS[0]);
  const [brandName, setBrandName] = useState(selectedPreset.brand);
  const [productTitle, setProductTitle] = useState(selectedPreset.name);
  const [productUsp, setProductUsp] = useState(selectedPreset.usp);
  const [ctaText, setCtaText] = useState(selectedPreset.cta);
  const [targetPlatform, setTargetPlatform] = useState(selectedPreset.platform);
  const [aspectRatio, setAspectRatio] = useState(selectedPreset.aspect);
  const [selectedVoiceId, setSelectedVoiceId] = useState('rohan');
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [activeScenes, setActiveScenes] = useState(selectedPreset.scenes);
  const [activeVideoUrl, setActiveVideoUrl] = useState(selectedPreset.videoUrl);
  const [activePoster, setActivePoster] = useState(selectedPreset.poster);

  const videoRef = useRef(null);

  const handleSelectPreset = (preset) => {
    setSelectedPreset(preset);
    setBrandName(preset.brand);
    setProductTitle(preset.name);
    setProductUsp(preset.usp);
    setCtaText(preset.cta);
    setTargetPlatform(preset.platform);
    setAspectRatio(preset.aspect);
    setActiveScenes(preset.scenes);
    setActiveVideoUrl(preset.videoUrl);
    setActivePoster(preset.poster);
    showToast(`Loaded "${preset.name}" ad campaign template!`, 'success');
  };

  const handleAuditionVoice = (voiceId) => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech synthesis not supported in this browser', 'info');
      return;
    }
    if (isPlayingVoice) {
      window.speechSynthesis.cancel();
      setIsPlayingVoice(false);
      return;
    }
    const voice = CINEMA_VOICES.find(v => v.id === voiceId) || CINEMA_VOICES[0];
    const text = `${brandName}. ${productUsp} ${ctaText}!`;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.0;
    u.pitch = voice.gender === 'Female' ? 1.1 : 0.95;
    u.onstart = () => setIsPlayingVoice(true);
    u.onend = () => setIsPlayingVoice(false);
    u.onerror = () => setIsPlayingVoice(false);
    window.speechSynthesis.speak(u);
    showToast(`Auditioning ad voiceover (${voice.name})`, 'info');
  };

  const handleGenerateAd = () => {
    if (!productTitle.trim() || !productUsp.trim()) {
      showToast('Please enter a product title and key benefits.', 'error');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(15);

    const timer = setInterval(() => {
      setGenerationProgress(p => {
        if (p >= 100) {
          clearInterval(timer);
          setIsGenerating(false);

          // Update scenes dynamically based on user input
          const newScenes = [
            { id: 1, title: 'Viral Hook', text: `Stop scrolling! Discover ${productTitle} from ${brandName}.`, duration: '3.5s', shot: 'Fast Push-In Hook' },
            { id: 2, title: 'The Problem & Value', text: productUsp, duration: '6.0s', shot: 'Product Showcase' },
            { id: 3, title: 'Exclusive Offer & CTA', text: `Don't miss out. ${ctaText} today!`, duration: '5.5s', shot: 'Hero End-Card' }
          ];
          setActiveScenes(newScenes);
          showToast(`Viral ad campaign for ${brandName} generated successfully!`, 'success');
          return 100;
        }
        return p + 25;
      });
    }, 400);
  };

  const handleDownloadAdMP4 = () => {
    showToast(`Downloading high-converting ${brandName} ad video...`, 'info');
    const a = document.createElement('a');
    a.href = activeVideoUrl;
    a.download = `${brandName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-ad-${aspectRatio.replace(':', 'x')}.mp4`;
    a.target = '_blank';
    a.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1360px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
      
      {/* 1. Header Banner */}
      <div style={{
        position: 'relative',
        borderRadius: '20px',
        overflow: 'hidden',
        backgroundColor: '#0c0d10',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '32px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)'
      }}>
        <div style={{ maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'rgba(66, 133, 244, 0.18)',
            border: '1px solid rgba(66, 133, 244, 0.35)',
            padding: '4px 12px',
            borderRadius: '20px',
            color: '#93c5fd',
            fontSize: '0.72rem',
            fontWeight: 800,
            letterSpacing: '0.04em',
            width: 'fit-content'
          }}>
            <ShoppingBag size={12} color="#60a5fa" />
            ANIMDRAFT AD STUDIO • E-COMMERCE &amp; SOCIAL VIDEO ADS
          </div>

          <h1 style={{ fontSize: '2.1rem', fontWeight: 900, color: '#fff', margin: 0, letterSpacing: '-0.03em' }}>
            High-Converting Social Video Ads
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.5, margin: 0 }}>
            Generate viral Reels, TikTok ads, and YouTube Shorts for any product in 60 seconds with AI avatars, voiceovers, and marketing hooks.
          </p>
        </div>

        {/* 1-Click Viral Campaign Presets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            ⚡ 1-Click Viral Templates
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {AD_PRESETS.map(p => {
              const isActive = selectedPreset.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '10px',
                    backgroundColor: isActive ? 'rgba(66, 133, 244, 0.22)' : 'rgba(255, 255, 255, 0.04)',
                    border: isActive ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                    color: isActive ? '#60a5fa' : 'rgba(255, 255, 255, 0.8)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Flame size={12} color={isActive ? '#60a5fa' : '#f59e0b'} />
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Main 2-Column Workable Grid */}
      <div 
        className="atd-ad-studio-grid"
        style={{
          display: 'grid',
          gap: '24px',
          alignItems: 'start'
        }}
      >
        
        {/* LEFT COLUMN: Ad Configuration Form */}
        <div style={{
          backgroundColor: '#111215',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '18px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)'
        }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', margin: '0 0 4px 0' }}>
              Ad Campaign Settings
            </h2>
            <p style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.45)', margin: 0 }}>
              Specify your product value proposition, target platform, and voice actor.
            </p>
          </div>

          {/* Row 1: Brand & Product Name */}
          <div className="atd-form-row-2col" style={{ display: 'grid', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '6px' }}>
                Brand or Company Name
              </label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="e.g. AeroKicks, FlowCraft AI"
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  color: '#fff',
                  fontSize: '0.84rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '6px' }}>
                Product / Offer Title
              </label>
              <input
                type="text"
                value={productTitle}
                onChange={(e) => setProductTitle(e.target.value)}
                placeholder="e.g. Sneaker Drop 2026"
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  color: '#fff',
                  fontSize: '0.84rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Product USP & Value Proposition */}
          <div>
            <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '6px' }}>
              Key Benefits &amp; Product Description
            </label>
            <textarea
              rows={3}
              value={productUsp}
              onChange={(e) => setProductUsp(e.target.value)}
              placeholder="What problem does it solve? Mention key specs, discounts, or guarantees..."
              style={{
                width: '100%',
                backgroundColor: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px',
                padding: '12px 14px',
                color: '#fff',
                fontSize: '0.86rem',
                lineHeight: 1.5,
                outline: 'none',
                resize: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Target Platform & Aspect Ratio */}
          <div className="atd-form-row-2col" style={{ display: 'grid', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '6px' }}>
                Target Ad Channel
              </label>
              <select
                value={targetPlatform}
                onChange={(e) => {
                  setTargetPlatform(e.target.value);
                  if (e.target.value === 'YouTube Landscape') setAspectRatio('16:9');
                  else if (e.target.value === 'Facebook Feed') setAspectRatio('1:1');
                  else setAspectRatio('9:16');
                }}
                style={{
                  width: '100%',
                  backgroundColor: '#181a20',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  color: '#fff',
                  fontSize: '0.84rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="Instagram Reels">Instagram Reels (9:16)</option>
                <option value="TikTok Ads">TikTok Ads (9:16)</option>
                <option value="YouTube Shorts">YouTube Shorts (9:16)</option>
                <option value="YouTube Landscape">YouTube In-Stream (16:9)</option>
                <option value="Facebook Feed">Facebook Feed (1:1)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '6px' }}>
                Call To Action (CTA Button)
              </label>
              <input
                type="text"
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                placeholder="e.g. Shop Now - 40% Off"
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  color: '#fff',
                  fontSize: '0.84rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Voiceover Presenter Selector */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>
                Ad Voiceover Actor
              </label>
              <button
                type="button"
                onClick={() => handleAuditionVoice(selectedVoiceId)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'none',
                  border: 'none',
                  color: '#60a5fa',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {isPlayingVoice ? <VolumeX size={12} /> : <Volume2 size={12} />}
                <span>{isPlayingVoice ? 'Stop Sample' : 'Listen Voice Preview'}</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {CINEMA_VOICES.slice(0, 3).map(v => {
                const isSelected = selectedVoiceId === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVoiceId(v.id)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                      border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                      color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div>{v.name}</div>
                    <div style={{ fontSize: '0.64rem', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>{v.style}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <span style={{ fontSize: '0.72rem', color: '#4ade80', fontWeight: 700 }}>
              ✓ Unlimited AI Video Ad Generations
            </span>

            <button
              type="button"
              onClick={handleGenerateAd}
              disabled={isGenerating}
              style={{
                padding: '12px 28px',
                borderRadius: '12px',
                border: 'none',
                background: 'linear-gradient(135deg, #4285F4 0%, #1a73e8 100%)',
                color: '#fff',
                fontSize: '0.86rem',
                fontWeight: 800,
                cursor: isGenerating ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 16px rgba(66, 133, 244, 0.35)',
                transition: 'all 0.15s ease'
              }}
            >
              {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              <span>{isGenerating ? `Synthesizing Ad (${generationProgress}%)...` : 'Generate Viral Ad Video'}</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Video Ad Preview & Storyboard */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          {/* Master Video Player Card */}
          <div style={{
            backgroundColor: '#111215',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '18px',
            overflow: 'hidden',
            boxShadow: '0 12px 36px rgba(0, 0, 0, 0.5)'
          }}>
            <div style={{
              width: '100%',
              aspectRatio: aspectRatio === '16:9' ? '16/9' : aspectRatio === '1:1' ? '1/1' : '9/16',
              maxHeight: '440px',
              backgroundColor: '#000',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden'
            }}>
              <video
                ref={videoRef}
                src={activeVideoUrl}
                poster={activePoster}
                autoPlay
                loop
                muted
                playsInline
                controls
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />

              {/* Dynamic Ad Overlays */}
              <div style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                backgroundColor: 'rgba(0, 0, 0, 0.75)',
                backdropFilter: 'blur(8px)',
                padding: '4px 10px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#fff',
                fontSize: '0.72rem',
                fontWeight: 800
              }}>
                {brandName}
              </div>

              {/* Bottom CTA Overlay */}
              <div style={{
                position: 'absolute',
                bottom: '48px',
                left: '16px',
                right: '16px',
                padding: '8px 14px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, rgba(66, 133, 244, 0.95), rgba(26, 115, 232, 0.95))',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.5)'
              }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>{ctaText}</span>
                <span style={{ fontSize: '0.68rem', opacity: 0.9 }}>Swipe Up ↗</span>
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div style={{
              padding: '16px 20px',
              backgroundColor: '#0c0d10',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff', display: 'block' }}>
                  {productTitle} • {targetPlatform}
                </span>
                <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                  Resolution: 1080p Full HD • Format: MP4
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleDownloadAdMP4}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Download size={13} />
                  <span>Download MP4</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenStudio(activePoster)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(66, 133, 244, 0.18)',
                    border: '1px solid rgba(66, 133, 244, 0.35)',
                    color: '#60a5fa',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Layers size={13} />
                  <span>Edit in 2D Studio</span>
                </button>
              </div>
            </div>
          </div>

          {/* Ad Script Storyboard Breakdown */}
          <div style={{
            backgroundColor: '#111215',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              📋 3-Beat Ad Storyboard Script
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {activeScenes.map((sc, sIdx) => (
                <div
                  key={sc.id}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ backgroundColor: '#4285F4', color: '#fff', fontSize: '0.62rem', fontWeight: 800, padding: '2px 6px', borderRadius: '4px' }}>
                        Beat {sIdx + 1}
                      </span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff' }}>
                        {sc.title}
                      </span>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                        ({sc.shot})
                      </span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.75)', margin: 0, lineHeight: 1.4 }}>
                      {sc.text}
                    </p>
                  </div>
                  <span style={{ fontSize: '0.68rem', color: '#60a5fa', fontWeight: 700, flexShrink: 0 }}>
                    {sc.duration}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
