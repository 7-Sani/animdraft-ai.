import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { channelsData } from '../data/channelsData';
import { faqsData } from '../data/faqsData';
import {
  Sparkles,
  ArrowRight,
  Play,
  Pause,
  Film,
  Zap,
  Sliders,
  ExternalLink,
  Clapperboard
} from 'lucide-react';

const DEMO_ACTORS = [
  {
    id: "deepak",
    name: "Deepak (Hero Villager)",
    category: "Village & Rural",
    sideAvatar: "https://assets.autodraft.kr/canvas-animations/characters/deepak/Idle.png",
    frontAvatar: "https://assets.autodraft.kr/canvas-animations/characters/deepak_Front/Idle.png"
  },
  {
    id: "Prince",
    name: "Prince Rajkumar",
    category: "Royals & Warriors",
    sideAvatar: "https://assets.autodraft.kr/canvas-animations/characters/Prince/Idle.png",
    frontAvatar: "https://assets.autodraft.kr/canvas-animations/characters/Prince_Front/Idle.png"
  },
  {
    id: "Boy_5",
    name: "Sameer Office Youth",
    category: "Kids & Modern",
    sideAvatar: "https://assets.autodraft.kr/canvas-animations/characters/Boy_5/Idle.png",
    frontAvatar: "https://assets.autodraft.kr/canvas-animations/characters/Boy_5_Front/Idle.png"
  },
  {
    id: "King1",
    name: "Maharaja Vikram",
    category: "Royals & Warriors",
    sideAvatar: "https://assets.autodraft.kr/canvas-animations/characters/King1/Idle.png",
    frontAvatar: "https://assets.autodraft.kr/canvas-animations/characters/King1_Front/Idle.png"
  },
  {
    id: "Horror_Man1",
    name: "Haunted Spirit",
    category: "Horror & Mystery",
    sideAvatar: "https://assets.autodraft.kr/canvas-animations/characters/Horror_Man1/Idle.png",
    frontAvatar: "https://assets.autodraft.kr/canvas-animations/characters/Horror_Man1_Front/Idle.png"
  }
];

const DEMO_MOTIONS = [
  { id: "idle", label: "Idle Breath", icon: "🧘", animClass: "anim-idle", speed: "1.0s" },
  { id: "walk", label: "Walking Loop", icon: "🚶‍♂️", animClass: "anim-walk", speed: "1.2s" },
  { id: "dance", label: "Dancing Groove", icon: "💃", animClass: "anim-dance", speed: "1.6s" },
  { id: "talk", label: "Dialogue Speech", icon: "🗣️", animClass: "anim-talk", speed: "1.8s" },
  { id: "attack", label: "Action Attack", icon: "⚔️", animClass: "anim-attack", speed: "1.4s" }
];

export default function HomePage({ onOpenAuth }) {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Live Studio Mini-Stage State
  const [selectedActor, setSelectedActor] = useState(DEMO_ACTORS[0]);
  const [selectedMotion, setSelectedMotion] = useState(DEMO_MOTIONS[0]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFrontView, setIsFrontView] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? -1 : index);
  };

  const keywords = [
    "Cartoon Maker",
    "Animation",
    "AI Cartoon Background Maker",
    "AI Image Generator",
    "AI Cartoon Voice",
    "AI Character Creator",
    "AI Video",
    "AI Image to Video",
    "AI Background Sound Generator",
    "Free Cartoon Animation Maker",
    "Online Character Creator",
    "AI Free Background Remover",
    "AI Eraser"
  ];

  const currentCharacterImg = isFrontView ? selectedActor.frontAvatar : selectedActor.sideAvatar;

  return (
    <main className="atd-landing" data-mobile="0">
      {/* ================= HERO SECTION ================= */}
      <section className="atd-hero-v2" id="hero_section">
        <div className="atd-orb atd-orb-left"></div>
        <div className="atd-orb atd-orb-right"></div>

        <div className="atd-hero-shell">
          <div className="atd-tag-row">
            <div className="atd-pill-tag">
              <span className="atd-bolt">⚡</span>
              5x Faster Channel Growth
            </div>
          </div>

          <h1 className="atd-h1">Best AI Animation Tool for YouTubers &amp; Creators</h1>
          <h2 className="atd-h2">
            Create stunning cartoon stories with AI. Generate consistent characters, dynamic backgrounds, authentic voices, and full 2D animation rigs in minutes.
          </h2>

          <div className="atd-cta-col">
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link 
                to="/home?tab=dashboard" 
                className="atd-btn atd-btn-primary" 
                style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <span>Open Dashboard</span>
                <ArrowRight size={16} />
              </Link>
              <Link 
                to="/studio" 
                style={{
                  color: '#ffffff',
                  background: 'rgba(66, 133, 244, 0.18)',
                  border: '1px solid rgba(66, 133, 244, 0.45)',
                  borderRadius: '3rem',
                  padding: '0.875rem 1.75rem',
                  fontSize: '1rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s'
                }}
              >
                <span>2D Animation Studio</span>
              </Link>
              <Link 
                to="/characters" 
                style={{
                  color: '#ffffff',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '3rem',
                  padding: '0.875rem 1.75rem',
                  fontSize: '1rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s'
                }}
              >
                <span>Explore 134+ Characters</span>
              </Link>
            </div>
            
            <div className="atd-subproof">1500+ channels monetized with AnimDraft AI</div>

            {/* Channels Marquee Carousel */}
            <div 
              className="atd-marquee-wrap" 
              style={{
                WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
                maskImage: 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)'
              }}
            >
              <div className="atd-marquee">
                {[...channelsData, ...channelsData].map((channel, idx) => (
                  <div className="atd-channel-card" key={idx}>
                    <div className="atd-channel-avatar">
                      <img src={channel.avatar} alt={channel.name} loading="lazy" />
                    </div>
                    <div className="atd-channel-name">{channel.name}</div>
                    <div className="atd-channel-subs">{channel.views}</div>
                    <div className="atd-channel-money">$ Monetized</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= INTERACTIVE STUDIO MINI-STAGE DEMO ================= */}
      <section className="atd-stage-wrapper" id="interactive_stage">
        <div className="atd-stage-header">
          <div className="atd-stage-title-wrap">
            <h3>
              <Zap size={20} color="#4285F4" />
              Live Interactive 2D Studio Demo
            </h3>
            <p>Test real character rigs and built-in animation motions before opening the editor</p>
          </div>
          <Link 
            to={`/studio?character=${selectedActor.id}&anim=${selectedMotion.id}`}
            className="atd-stage-canvas-cta"
          >
            <span>Open in 2D Studio Canvas</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="atd-stage-grid">
          {/* Left Controls: Select Actor & Motion */}
          <div className="atd-stage-controls">
            <div>
              <div className="atd-control-label">
                <span>Select 2D Character</span>
                <span>{DEMO_ACTORS.length} Available</span>
              </div>
              <div className="atd-actors-list">
                {DEMO_ACTORS.map((actor) => (
                  <button
                    key={actor.id}
                    className={`atd-actor-btn ${selectedActor.id === actor.id ? 'active' : ''}`}
                    onClick={() => setSelectedActor(actor)}
                  >
                    <div className="atd-actor-avatar">
                      <img src={actor.sideAvatar} alt={actor.name} />
                    </div>
                    <div className="atd-actor-info">
                      <div className="atd-actor-name">{actor.name}</div>
                      <div className="atd-actor-category">{actor.category}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="atd-control-label">
                <span>Animation Presets</span>
                <span>Spine 2D Mesh</span>
              </div>
              <div className="atd-motions-list">
                {DEMO_MOTIONS.map((motion) => (
                  <button
                    key={motion.id}
                    className={`atd-motion-btn ${selectedMotion.id === motion.id ? 'active' : ''}`}
                    onClick={() => setSelectedMotion(motion)}
                  >
                    <span>{motion.icon}</span>
                    <span>{motion.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Viewport: Live Animated Stage */}
          <div className="atd-stage-viewport">
            <div className="atd-stage-viewport-overlay"></div>

            {/* Top Bar inside Viewport */}
            <div className="atd-stage-topbar">
              <div className="atd-stage-badge">
                <span className="atd-stage-badge-dot"></span>
                <span>Active: {selectedActor.name}</span>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="atd-stage-icon-btn"
                  onClick={() => setIsFrontView(!isFrontView)}
                  title="Toggle Camera View Angle"
                >
                  <Sliders size={13} />
                  <span>{isFrontView ? 'Front Angle' : 'Side 3/4 Angle'}</span>
                </button>
                <div className="atd-stage-badge">
                  <span>Motion: {selectedMotion.label}</span>
                </div>
              </div>
            </div>

            {/* Center Canvas with Animated Character */}
            <div className="atd-stage-center-canvas">
              <div className="atd-character-platform">
                <div className="atd-character-shadow"></div>
                <img 
                  src={currentCharacterImg} 
                  alt={selectedActor.name}
                  className={`atd-stage-character-img ${isPlaying ? selectedMotion.animClass : ''}`}
                  style={{
                    animationDuration: `${parseFloat(selectedMotion.speed) / speedMultiplier}s`
                  }}
                />
              </div>
            </div>

            {/* Bottom Bar inside Viewport */}
            <div className="atd-stage-bottombar">
              <div className="atd-stage-playback-tools">
                <button 
                  className="atd-stage-icon-btn"
                  onClick={() => setIsPlaying(!isPlaying)}
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button 
                  className="atd-stage-icon-btn"
                  onClick={() => setSpeedMultiplier(prev => prev === 1 ? 1.5 : prev === 1.5 ? 0.75 : 1)}
                >
                  <span>Speed: {speedMultiplier}x</span>
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                  30 FPS • GPU Rigging
                </span>
                <Link 
                  to="/characters" 
                  style={{
                    fontSize: '0.78rem',
                    color: '#93c5fd',
                    textDecoration: 'none',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>Catalog</span>
                  <ExternalLink size={12} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= STATS / MILESTONES ================= */}
      <section className="atd-milestones-wrap" id="stats_section">
        <div className="atd-milestones-card">
          <div className="atd-milestones-grid">
            <div className="atd-milestone-item">
              <div className="atd-milestone-icon">◉</div>
              <div className="atd-milestone-label">Trusted By</div>
              <div className="atd-milestone-value">400K+ Creators</div>
            </div>
            <div className="atd-milestone-item">
              <div className="atd-milestone-icon">⬇</div>
              <div className="atd-milestone-label">Animation Downloaded</div>
              <div className="atd-milestone-value">6M+ Mins</div>
            </div>
            <div className="atd-milestone-item">
              <div className="atd-milestone-icon">▦</div>
              <div className="atd-milestone-label">Assets Created</div>
              <div className="atd-milestone-value">30M+ Assets</div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURES SECTION ================= */}
      <section className="atd-section atd-features" id="tools_section">
        <div className="atd-features-bg-ring"></div>
        <div className="atd-star-tag">Built for Storytellers</div>
        <h2>Advanced AI Tools With Creative Controls</h2>
        <p>AnimDraft AI helps you generate premium quality assets &amp; animations in consistent styles</p>

        <div className="atd-feature-grid">
          {/* Feature 1 */}
          <article className="atd-feature-card">
            <h3>Generate AI Voiceover</h3>
            <p>Generate lifelike AI Voiceover from 100s of voice presets with emotional tone modulation</p>
            <div style={{
              height: '240px',
              borderRadius: '12px',
              marginTop: '16px',
              overflow: 'hidden',
              backgroundColor: '#000',
              border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <video
                src="https://assets.autodraft.kr/images/landing/gifs/ai-voice.webm"
                autoPlay
                loop
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </article>

          {/* Feature 2 */}
          <article className="atd-feature-card">
            <h3>Generate AI Backgrounds</h3>
            <p>Generate consistent style backgrounds from storyboards, sketches and references</p>
            <div style={{
              height: '240px',
              borderRadius: '12px',
              marginTop: '16px',
              overflow: 'hidden',
              backgroundColor: '#000',
              border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <video
                src="https://assets.autodraft.kr/images/landing/gifs/bg-creator.webm"
                autoPlay
                loop
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </article>

          {/* Feature 3 (Wide) */}
          <article className="atd-feature-card atd-feature-wide">
            <div className="atd-feature-wide-copy">
              <div className="atd-star-tag atd-feature-inline-tag">Advanced Rigging Tools</div>
              <h3>Generate AI Characters</h3>
              <p>Generate AI animated characters using prompts with high detail, multiple turnaround angles, and turnarounds ready for animation.</p>
              <Link to="/characters" className="atd-btn atd-feature-inline-btn" style={{ textDecoration: 'none' }}>
                Explore Characters Catalog
              </Link>
            </div>
            <div className="atd-feature-wide-media" style={{ height: '280px', overflow: 'hidden', borderRadius: '12px', backgroundColor: '#000' }}>
              <video 
                src="https://assets.autodraft.kr/images/landing/gifs/ai-char.mp4" 
                autoPlay
                loop
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </article>

          {/* Feature 4 (Wide Reverse) */}
          <article className="atd-feature-card atd-feature-wide atd-feature-wide-reverse">
            <div className="atd-feature-wide-media" style={{ height: '280px', overflow: 'hidden', borderRadius: '12px', backgroundColor: '#000' }}>
              <video 
                src="https://assets.autodraft.kr/images/landing/gifs/video-edit.webm" 
                autoPlay
                loop
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div className="atd-feature-wide-copy">
              <div className="atd-star-tag atd-feature-inline-tag">Studio Suite</div>
              <h3>Editing Tools</h3>
              <p>Effects, chroma key, multi-layer control, and automated speech-to-speech for polished outputs.</p>
              <div className="atd-feature-inline-list">
                <span>Effects &amp; Chroma Key</span>
                <span>Layer Management</span>
              </div>
              <Link to="/studio" className="atd-btn atd-feature-inline-btn" style={{ textDecoration: 'none' }}>
                Open Studio
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* ================= CINEMA STUDIO: TURN PROMPTS INTO FILM ================= */}
      <section className="atd-section atd-cinema-studio" id="cinema_studio_section" style={{
        position: 'relative',
        padding: '5rem 0',
        background: 'linear-gradient(180deg, rgba(17, 19, 21, 0.6) 0%, rgba(13, 14, 18, 0.95) 100%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div className="atd-star-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Clapperboard size={13} color="#4285F4" />
            <span>All-In-One CinePrompt Pipeline</span>
          </div>

          <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', fontWeight: 900, letterSpacing: '-0.03em', margin: '14px 0 10px 0', color: '#fff' }}>
            Turn Prompts Into Film with Cinema Studio
          </h2>

          <p style={{ maxWidth: '640px', color: 'rgba(255, 255, 255, 0.65)', fontSize: '1.05rem', lineHeight: 1.6, margin: '0 0 32px 0' }}>
            From a single story idea to full animated films: automated 3-act scripts, consistent character casting, multi-camera storyboard panels, and unified multi-track video timeline editing.
          </p>

          {/* Stepper Pipeline Badges */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginBottom: '32px' }}>
            {[
              { num: '1', title: 'Prompt & Idea', desc: 'Text or script upload' },
              { num: '2', title: 'Script Review', desc: 'Narrative breakdown & pacing' },
              { num: '3', title: 'Consistent Cast', desc: '100% facial LoRA lock' },
              { num: '4', title: 'Storyboard', desc: 'Multi-camera scene generation' },
              { num: '5', title: 'Video Production', desc: 'Master 4K timeline render' }
            ].map(st => (
              <div key={st.num} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                <div style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  backgroundColor: '#4285F4',
                  color: '#fff',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {st.num}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fff', display: 'block' }}>{st.title}</span>
                  <span style={{ fontSize: '0.66rem', color: 'rgba(255,255,255,0.45)' }}>{st.desc}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Master Video Display Box */}
          <div style={{
            width: '100%',
            maxWidth: '960px',
            borderRadius: '20px',
            overflow: 'hidden',
            border: '1px solid rgba(66, 133, 244, 0.3)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(66, 133, 244, 0.2)',
            backgroundColor: '#000',
            position: 'relative'
          }}>
            <video
              src="https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4"
              autoPlay
              loop
              muted
              playsInline
              controls
              poster="https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>

          {/* Action CTAs */}
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '36px' }}>
            <Link
              to="/home?tab=cinema"
              className="atd-btn atd-btn-primary"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <Clapperboard size={16} />
              <span>Launch Cinema Studio</span>
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/studio?mode=cineprompt"
              style={{
                color: '#ffffff',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '3rem',
                padding: '0.875rem 1.75rem',
                fontSize: '1rem',
                fontWeight: 600,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s'
              }}
            >
              <Sparkles size={16} color="#60a5fa" />
              <span>Open Fullscreen CinePrompt</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ================= ADVANCED ANIMATION CONTROLS ================= */}
      <section className="atd-section atd-animation" id="controls_section">
        <div className="atd-animation-bg-light"></div>
        <div className="atd-star-tag">Built for Storytellers</div>
        <h2>Advanced Animation Controls</h2>
        <p>AnimDraft AI provides various controls for Expressions, Lip Syncing, Props, Primary Animations, Secondary Animations and so on...</p>

        <div className="atd-anim-grid">
          <article className="atd-anim-card atd-anim-card-action" style={{ backgroundImage: "url('https://assets.autodraft.kr/images/landing/action-controls-bg.webp?width=512')" }}>
            <h3>1000+ Action Controls</h3>
            <p style={{ color: '#9ca3af', fontSize: '0.813rem', margin: '6px 0 12px 0' }}>
              Locomotion, Sprint, Jump, Dance, Rural Hal &amp; Roti Making directly rigged to characters.
            </p>
            <div style={{ height: '170px', overflow: 'hidden', borderRadius: '12px', backgroundColor: '#000' }}>
              <video
                autoPlay
                loop
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              >
                <source src="https://assets.autodraft.kr/images/landing/gifs/new/action-controls.webm" type="video/webm" />
                <source src="https://assets.autodraft.kr/images/landing/gifs/action-controls.mp4" type="video/mp4" />
              </video>
            </div>
            <Link 
              to="/characters" 
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                marginTop: '12px',
                padding: '8px 14px',
                background: 'rgba(16, 185, 129, 0.2)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                borderRadius: '8px',
                color: '#34d399',
                fontSize: '0.813rem',
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              Explore Animations ➔
            </Link>
          </article>

          <article className="atd-anim-card atd-anim-card-expression" style={{ backgroundImage: "url('https://assets.autodraft.kr/images/landing/expression-bg.webp?width=512')" }}>
            <h3>100+ Expressions &amp; Lip-Syncing</h3>
            <p style={{ color: '#9ca3af', fontSize: '0.813rem', margin: '6px 0 12px 0' }}>
              Dialogue speech sync, emotional modulation, laughter, anger, fear and sad weep poses.
            </p>
            <div style={{ height: '170px', overflow: 'hidden', borderRadius: '12px', backgroundColor: '#000' }}>
              <video
                autoPlay
                loop
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              >
                <source src="https://assets.autodraft.kr/images/landing/gifs/new/expression.webm" type="video/webm" />
                <source src="https://assets.autodraft.kr/images/landing/gifs/expression.mp4" type="video/mp4" />
              </video>
            </div>
            <Link 
              to="/studio?tab=animation&anim=Talking" 
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                marginTop: '12px',
                padding: '8px 14px',
                background: 'rgba(59, 130, 246, 0.2)',
                border: '1px solid rgba(59, 130, 246, 0.4)',
                borderRadius: '8px',
                color: '#60a5fa',
                fontSize: '0.813rem',
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              Try Lip-Sync Rig ➔
            </Link>
          </article>

          <article className="atd-anim-card atd-anim-card-props" style={{ backgroundImage: "url('https://assets.autodraft.kr/images/landing/props-bg.webp?width=512')" }}>
            <h3>Power Of Custom Props</h3>
            <p style={{ color: '#9ca3af', fontSize: '0.813rem', margin: '6px 0 12px 0' }}>
              240+ weapons, tools, lanterns, and vehicles dynamically attachable to hands and environments.
            </p>
            <div style={{ height: '170px', overflow: 'hidden', borderRadius: '12px', backgroundColor: '#000' }}>
              <video
                autoPlay
                loop
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              >
                <source src="https://assets.autodraft.kr/images/landing/gifs/new/props.webm" type="video/webm" />
                <source src="https://assets.autodraft.kr/images/landing/gifs/props.mp4" type="video/mp4" />
              </video>
            </div>
            <Link 
              to="/studio?tab=animation" 
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                marginTop: '12px',
                padding: '8px 14px',
                background: 'rgba(245, 158, 11, 0.2)',
                border: '1px solid rgba(245, 158, 11, 0.4)',
                borderRadius: '8px',
                color: '#fbbf24',
                fontSize: '0.813rem',
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              View Props &amp; Animations ➔
            </Link>
          </article>
        </div>

        {/* Multiplatform Card */}
        <div className="atd-platform-card">
          <h3>Multiplatform Support</h3>
          <p>Supports Android &amp; IOS and Desktop &amp; Laptop</p>
          <img 
            src="https://assets.autodraft.kr/images/landing/multiplatform.webp?width=512" 
            alt="Multiplatform" 
            loading="lazy" 
          />
        </div>
      </section>

      {/* ================= FAQ SECTION ================= */}
      <section className="atd-section atd-faq" id="faq_section">
        <div className="atd-faq-bg"></div>
        <div className="atd-star-tag">Your Questions answered</div>
        <h2>Frequently Asked Questions</h2>
        <p>Everything you need to know about AnimDraft AI and cartoon production</p>

        <div className="atd-faq-list">
          {faqsData.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div className="atd-faq-item" key={index}>
                <button 
                  className="atd-faq-q" 
                  onClick={() => toggleFaq(index)}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}
                >
                  <span style={{ fontWeight: 600 }}>{faq.question}</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 700, color: isOpen ? '#60a5fa' : '#9ca3af' }}>
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div className="atd-faq-a" style={{ display: 'block', animation: 'fadeInDown 0.2s' }}>
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= KEYWORDS CLOUD ================= */}
      <section className="atd-section atd-keywords">
        <div className="atd-star-tag atd-keyword-tag">Best Cartoon Animation Maker out there</div>
        <h2>Supercharge your Cartoon Animation Process For Free!</h2>

        <div className="atd-keyword-wrap">
          {keywords.map((kw, i) => (
            <span className="atd-keyword" key={i}>{kw}</span>
          ))}
        </div>

        <Link to="/studio" className="atd-btn atd-btn-primary atd-keyword-cta" style={{ textDecoration: 'none' }}>
          Explore More Tools
        </Link>
      </section>

      {/* ================= COMMUNITY SECTION ================= */}
      <section className="atd-section atd-community" id="community_section">
        <div className="atd-community-inner">
          <div className="atd-community-copy">
            <h2>Be a part of our <em>vibrant community!</em></h2>
            <div className="atd-community-badge">2000+ Active Members</div>
            <div className="atd-community-actions">
              <a className="atd-link" href="https://t.me/animdraftai" target="_blank" rel="noreferrer">
                Join Telegram
              </a>
              <a className="atd-link atd-discord" href="https://discord.gg/9NNzswGBH7" target="_blank" rel="noreferrer">
                Discord
              </a>
            </div>
          </div>
          <img 
            className="atd-community-globe" 
            src="https://assets.autodraft.kr/images/landing/globe.webp?width=512" 
            alt="Community globe" 
            loading="lazy" 
          />
        </div>
      </section>

      {/* ================= READY TO CREATE BANNER ================= */}
      <section className="atd-ready">
        <div className="atd-ready-inner">
          <img 
            className="atd-ready-bg" 
            src="https://assets.autodraft.kr/images/landing/bg-blue-light.webp?width=512" 
            alt="Ready section background" 
            loading="lazy" 
          />
          <div className="atd-ready-content">
            <div className="atd-ready-copy">
              <div className="atd-ready-tag-row">
                <span className="atd-ready-tag">No Credit Card Required</span>
                <span className="atd-ready-tag">Unlimited Downloads</span>
              </div>
              <h2>Ready to Create Amazing Animations?</h2>
              <img 
                className="atd-ready-people" 
                src="https://assets.autodraft.kr/images/landing/community-ppl.png?width=512" 
                alt="Community people" 
                loading="lazy" 
              />
              <div className="atd-ready-cta-wrap">
                <Link to="/studio" className="atd-btn atd-btn-primary" style={{ textDecoration: 'none' }}>
                  Create Animations Free
                </Link>
              </div>
            </div>
            <div className="atd-ready-device-wrap">
              <img 
                className="atd-ready-device" 
                src="https://assets.autodraft.kr/images/landing/macbook.webp?width=512" 
                alt="AnimDraft device preview" 
                loading="lazy" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer Glow */}
      <div className="atd-footer-glow-wrap">
        <img 
          className="atd-footer-glow" 
          src="https://assets.autodraft.kr/images/landing/footer-glow.webp?width=512" 
          alt="Footer glow" 
          loading="lazy" 
        />
      </div>
    </main>
  );
}
