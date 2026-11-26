import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { channelsData } from '../data/channelsData';
import { faqsData } from '../data/faqsData';
import { CHARACTERS_DATA } from '../data/charactersData';
import { templatesData } from '../data/templatesData';
import SpineCanvasActor from '../components/studio/SpineCanvasActor';
import { CHARACTER_TURNAROUND_VIEWS } from '../utils/sceneAnimationMath';
import { getLocalCharacterPortraitUrl } from '../utils/spineConverter';
import {
  ArrowRight,
  ChevronDown,
  Clapperboard,
  ExternalLink,
  Eye,
  Film,
  Layers,
  Palette,
  Pause,
  Play,
  PlayCircle,
  Sliders,
  Sparkles,
  Users,
  Wand2,
  Zap
} from 'lucide-react';
import './HomePage.css';

const SANDBOX_CAST_IDS = [
  'Fire_Man',
  'Village_Girl',
  'business_man',
  'Business_Woman',
  'Police',
  'Western_Girl1'
];

const SANDBOX_MOTIONS = [
  { id: 'Idle', label: 'Idle Breath', trackLabel: 'Full Body' },
  { id: 'Walk', label: 'Walk Cycle', trackLabel: 'Locomotion' },
  { id: 'Talking', label: 'Talking Sync', trackLabel: 'Dialogue' },
  { id: 'Claping', label: 'Clap & Cheer', trackLabel: 'Emotion' },
  { id: 'Namaskar', label: 'Greeting Pose', trackLabel: 'Gesture' },
  { id: 'Talking_On_Mobile', label: 'Phone Dialogue', trackLabel: 'Prop / Story' }
];

const STAGE_BACKDROPS = [
  {
    id: 'village',
    label: 'Village Courtyard',
    url: '/assets/backgrounds/CM2000335/templates/17.webp'
  },
  {
    id: 'anime_cafe',
    label: 'Anime Interior',
    url: '/assets/backgrounds/CM2000348/templates/1.webp'
  },
  {
    id: 'studio_grid',
    label: 'Studio Blueprint',
    url: ''
  }
];

const CINEPROMPT_STEPS = [
  {
    num: '1',
    title: 'Prompt & Story',
    desc: 'Turn a one-line premise or script into a structured multi-scene outline.',
    detail: 'AI expands your premise into 3-act scenes with camera notes, speaker dialogue, and atmosphere cues.'
  },
  {
    num: '2',
    title: 'Script Breakdown',
    desc: 'Refine timing, pacing, and dialogue blocks.',
    detail: 'Edit voiceover lines, shot durations, and transitions cleanly before generating artwork.'
  },
  {
    num: '3',
    title: 'Consistent Casting',
    desc: 'Lock faces, outfits & Spine 2D rigs.',
    detail: 'Assign migrated multi-angle Spine characters or LoRA models so every shot stays on-model.'
  },
  {
    num: '4',
    title: 'Storyboard Plates',
    desc: 'Multi-camera backdrops in 100+ styles.',
    detail: 'Regenerate individual angles with matched lighting across Village, Anime, Kids 2D, and Webtoon styles.'
  },
  {
    num: '5',
    title: '4K Studio Render',
    desc: 'Multi-track timeline with voice & camera A→B.',
    detail: 'Fine-tune character paths, lip-sync tracks, SFX, and camera motion before exporting.'
  }
];

export default function HomePage() {
  const sandboxCast = useMemo(() => {
    const resolved = SANDBOX_CAST_IDS
      .map((id) => CHARACTERS_DATA.find((c) => c.id === id))
      .filter(Boolean);
    return resolved.length > 0 ? resolved : CHARACTERS_DATA.filter((c) => !c.isFront).slice(0, 6);
  }, []);

  const [heroTab, setHeroTab] = useState('studio');
  const [selectedActor, setSelectedActor] = useState(() => sandboxCast[0]);
  const [selectedMotion, setSelectedMotion] = useState(SANDBOX_MOTIONS[0]);
  const [selectedAngle, setSelectedAngle] = useState('front-side');
  const [backdropId, setBackdropId] = useState(STAGE_BACKDROPS[0].id);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showBones, setShowBones] = useState(false);

  const [activeCineStep, setActiveCineStep] = useState(0);
  const [activeStyleId, setActiveStyleId] = useState(templatesData[0]?.id);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [showAllFaqs, setShowAllFaqs] = useState(false);

  const activeBackdrop = STAGE_BACKDROPS.find((b) => b.id === backdropId) || STAGE_BACKDROPS[0];
  const activeStyle = templatesData.find((t) => t.id === activeStyleId) || templatesData[0];
  const visibleFaqs = showAllFaqs ? faqsData : faqsData.slice(0, 7);

  const showcaseActors = useMemo(() => {
    const fireMan = CHARACTERS_DATA.find((c) => c.id === 'Fire_Man') || sandboxCast[0];
    const villageGirl = CHARACTERS_DATA.find((c) => c.id === 'Village_Girl') || sandboxCast[1];
    return [fireMan, villageGirl].filter(Boolean);
  }, [sandboxCast]);

  return (
    <main className="atd-lp">
      <div className="atd-lp-bg-grid" />

      {/* ================= HERO SECTION ================= */}
      <section className="atd-lp-hero" id="hero_section">
        <div className="atd-lp-container">
          <div className="atd-lp-hero-grid">
            <div className="atd-lp-hero-copy">
              <div className="atd-lp-eyebrow">
                <span className="atd-lp-eyebrow-dot" />
                <span>⚡ 5x Faster Channel Growth • Spine 2D &amp; CinePrompt</span>
              </div>

              <h1 className="atd-lp-hero-h1">
                Best <span className="atd-lp-gradient-text">AI Animation</span> Tool for YouTubers &amp; Creators.
              </h1>

              <p className="atd-lp-hero-sub">
                Create stunning cartoon stories with AI. Generate consistent characters, dynamic backgrounds, authentic voices, and full 2D Spine rigs in minutes—all running cleanly in one studio.
              </p>

              <div className="atd-lp-cta-row">
                <Link to="/studio" className="atd-lp-btn atd-lp-btn-primary">
                  <Film size={16} />
                  <span>Open 2D Studio</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/home?tab=cinema" className="atd-lp-btn atd-lp-btn-secondary">
                  <Clapperboard size={16} color="#93c5fd" />
                  <span>Launch CinePrompt</span>
                </Link>
                <Link to="/characters" className="atd-lp-btn atd-lp-btn-ghost">
                  <span>Browse 134+ Rigs</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="atd-lp-trust-metrics">
                <div className="atd-lp-metric">
                  <strong>400K+</strong>
                  <span>Active Creators</span>
                </div>
                <div className="atd-lp-metric">
                  <strong>1,500+</strong>
                  <span>Monetized Channels</span>
                </div>
                <div className="atd-lp-metric">
                  <strong>134 / 394</strong>
                  <span>Spine Rigs &amp; Motions</span>
                </div>
                <div className="atd-lp-metric">
                  <strong>100%</strong>
                  <span>Commercial Rights</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Studio Command Preview */}
            <div className="atd-lp-console">
              <div className="atd-lp-console-chrome">
                <div className="atd-lp-window-dots" aria-hidden="true">
                  <span style={{ background: '#ef4444' }} />
                  <span style={{ background: '#f59e0b' }} />
                  <span style={{ background: '#10b981' }} />
                </div>

                <div className="atd-lp-console-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={heroTab === 'studio'}
                    className={`atd-lp-console-tab ${heroTab === 'studio' ? 'active' : ''}`}
                    onClick={() => setHeroTab('studio')}
                  >
                    2D Studio
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={heroTab === 'cinema'}
                    className={`atd-lp-console-tab ${heroTab === 'cinema' ? 'active' : ''}`}
                    onClick={() => setHeroTab('cinema')}
                  >
                    CinePrompt
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={heroTab === 'turnaround'}
                    className={`atd-lp-console-tab ${heroTab === 'turnaround' ? 'active' : ''}`}
                    onClick={() => setHeroTab('turnaround')}
                  >
                    Turnaround Rigs
                  </button>
                </div>

                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#34d399', whiteSpace: 'nowrap' }}>
                  30 FPS • 16:9
                </span>
              </div>

              <div className="atd-lp-console-body">
                {heroTab === 'studio' && (
                  <>
                    <div className="atd-lp-hero-viewport">
                      <img
                        className="atd-lp-hero-bg-plate"
                        src="/assets/backgrounds/CM2000335/templates/17.webp"
                        alt="Village Story Scene Plate"
                      />
                      <div className="atd-lp-hero-stage-vignette" />
                      <div className="atd-lp-hero-hud-row">
                        <span className="atd-lp-hud-pill">
                          <span className="atd-lp-eyebrow-dot" style={{ width: 6, height: 6 }} />
                          Stage Composition • 2 Actors
                        </span>
                        <span className="atd-lp-hud-pill">Camera A→B Push-In</span>
                      </div>
                      <div className="atd-lp-hero-cast-pair">
                        {showcaseActors.map((actor) => (
                          <div key={actor.id} className="atd-lp-hero-cast-actor">
                            <img
                              src={getLocalCharacterPortraitUrl(actor)}
                              alt={actor.name}
                            />
                            <span className="atd-lp-actor-tag">
                              {actor.name.split(' ').slice(0, 2).join(' ')} • 2D Rig
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="atd-lp-timeline-strip">
                      <div className="atd-lp-track-chip">
                        <span>Track 0 • Cast</span>
                        <strong>Fire Man — Walk + Talking</strong>
                      </div>
                      <div className="atd-lp-track-chip">
                        <span>Track 1 • Plate</span>
                        <strong>Village Style #17 (Fill)</strong>
                      </div>
                      <div className="atd-lp-track-chip">
                        <span>Track 2 • Camera</span>
                        <strong>Medium Shot • 1.25x Ease</strong>
                      </div>
                    </div>
                  </>
                )}

                {heroTab === 'cinema' && (
                  <>
                    <div className="atd-lp-hero-viewport">
                      <video
                        src="/assets/media/videos/cimema-studio.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        poster="/assets/backgrounds/CM2000335/templates/2.webp"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div className="atd-lp-timeline-strip">
                      <div className="atd-lp-track-chip">
                        <span>Step 1–2</span>
                        <strong>Automated 3-Act Script</strong>
                      </div>
                      <div className="atd-lp-track-chip">
                        <span>Step 3–4</span>
                        <strong>Consistent Cast Storyboard</strong>
                      </div>
                      <div className="atd-lp-track-chip">
                        <span>Step 5</span>
                        <strong>4K Multi-Track Export</strong>
                      </div>
                    </div>
                  </>
                )}

                {heroTab === 'turnaround' && (
                  <>
                    <div className="atd-lp-hero-viewport" style={{ background: 'radial-gradient(circle at 50% 45%, rgba(30, 58, 138, 0.25), #07090d 80%)', padding: '14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="atd-lp-hud-pill">True Dual-Rig Architecture</span>
                        <span className="atd-lp-hud-pill" style={{ color: '#34d399' }}>Zero Fake CSS Rotate</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', alignItems: 'center', margin: 'auto 0' }}>
                        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(59,130,246,0.35)', borderRadius: '10px', padding: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src="/assets/characters/Fire_Man/three-quarter-front/Idle.png" alt="Fire Man 3/4 Front" style={{ height: '92px', objectFit: 'contain' }} />
                          <div>
                            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#93c5fd' }}>3/4 FRONT RIG</div>
                            <div style={{ fontSize: '0.68rem', color: '#cbd5e1', marginTop: '2px' }}>394 Full &amp; Layer Motions</div>
                            <div style={{ fontSize: '0.64rem', color: '#64748b', marginTop: '4px' }}>Local Spine Bundle</div>
                          </div>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(16,185,129,0.35)', borderRadius: '10px', padding: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src="/assets/characters/Village_Girl/three-quarter-front/Idle.png" alt="Village Girl Front Rig" style={{ height: '92px', objectFit: 'contain' }} />
                          <div>
                            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#34d399' }}>FRONT RIG ACTIVE</div>
                            <div style={{ fontSize: '0.68rem', color: '#cbd5e1', marginTop: '2px' }}>42 Dual-Angle Characters</div>
                            <div style={{ fontSize: '0.64rem', color: '#64748b', marginTop: '4px' }}>40 Dedicated Front Clips</div>
                          </div>
                        </div>
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'rgba(203,213,225,0.7)', textAlign: 'center' }}>
                        All 6 turnaround slots tracked cleanly inside the Inspector without CSS distortion.
                      </div>
                    </div>
                    <div className="atd-lp-timeline-strip">
                      <div className="atd-lp-track-chip">
                        <span>Base Humans</span>
                        <strong>74 Multi-Part Rigs</strong>
                      </div>
                      <div className="atd-lp-track-chip">
                        <span>Dual Angle</span>
                        <strong>42 Dedicated Front Rigs</strong>
                      </div>
                      <div className="atd-lp-track-chip">
                        <span>Animal Cast</span>
                        <strong>18 Quadruped Skeletons</strong>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CHANNEL PROOF MARQUEE (19 LOCAL CHANNELS) ================= */}
      <section className="atd-lp-marquee-section" aria-label="Monetized creator channels">
        <div className="atd-lp-container">
          <div className="atd-lp-marquee-label">
            1,500+ channels monetized with AnimDraft AI
          </div>
          <div className="atd-lp-marquee-mask">
            <div className="atd-marquee">
              {[...channelsData, ...channelsData].map((channel, idx) => (
                <div className="atd-lp-channel-pill" key={`${channel.name}-${idx}`}>
                  <img src={channel.avatar} alt={channel.name} loading="lazy" />
                  <div className="atd-lp-channel-meta">
                    <strong>{channel.name}</strong>
                    <span>{channel.views} • Monetized</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= ORIGINAL LUMINOUS MILESTONES BAR (gradient-2.webp) ================= */}
      <section id="stats_section" style={{ padding: '0.75rem 0 2.5rem' }}>
        <div className="atd-lp-container">
          <div className="atd-lp-milestones">
            <div className="atd-lp-milestones-grid">
              <div className="atd-lp-milestone-item">
                <div className="atd-lp-milestone-circle">
                  <Users size={18} />
                </div>
                <span style={{ fontSize: '0.8rem', color: 'rgba(226, 232, 240, 0.72)' }}>Trusted By</span>
                <strong style={{ fontSize: '1.65rem', fontWeight: 850, color: '#fff', letterSpacing: '-0.02em' }}>400K+ Creators</strong>
              </div>
              <div className="atd-lp-milestone-item">
                <div className="atd-lp-milestone-circle">
                  <Film size={18} />
                </div>
                <span style={{ fontSize: '0.8rem', color: 'rgba(226, 232, 240, 0.72)' }}>Animation Downloaded</span>
                <strong style={{ fontSize: '1.65rem', fontWeight: 850, color: '#fff', letterSpacing: '-0.02em' }}>6M+ Mins</strong>
              </div>
              <div className="atd-lp-milestone-item">
                <div className="atd-lp-milestone-circle">
                  <Layers size={18} />
                </div>
                <span style={{ fontSize: '0.8rem', color: 'rgba(226, 232, 240, 0.72)' }}>Assets Created</span>
                <strong style={{ fontSize: '1.65rem', fontWeight: 850, color: '#fff', letterSpacing: '-0.02em' }}>30M+ Assets</strong>
              </div>
              <div className="atd-lp-milestone-item">
                <div className="atd-lp-milestone-circle">
                  <Sparkles size={18} />
                </div>
                <span style={{ fontSize: '0.8rem', color: 'rgba(226, 232, 240, 0.72)' }}>Character Rigs</span>
                <strong style={{ fontSize: '1.65rem', fontWeight: 850, color: '#fff', letterSpacing: '-0.02em' }}>134+ Rigs</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LIVE INTERACTIVE SPINE 2D SANDBOX ================= */}
      <section className="atd-lp-section" id="interactive_stage" style={{ paddingTop: '2rem' }}>
        <div className="atd-lp-container">
          <div className="atd-lp-section-head">
            <div className="atd-lp-eyebrow">
              <Zap size={13} color="#60a5fa" />
              <span>Real-Time WebGL Engine</span>
            </div>
            <h2 className="atd-lp-section-h2">Test Live Spine 2D Rigs Right Here</h2>
            <p className="atd-lp-section-p">
              Switch dual-angle character rigs, inspect live skeletal joints, test shared full-body &amp; dialogue animations, and open any setup directly in the full timeline studio.
            </p>
          </div>

          <div className="atd-lp-sandbox">
            <div className="atd-lp-sandbox-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} color="#60a5fa" />
                  <span>Interactive 2D Character Rig Preview</span>
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'rgba(148,163,184,0.85)' }}>
                  Powered by the live Spine 2D WebGL runtime running directly in your browser.
                </p>
              </div>
              <Link
                to={`/studio?mode=timeline&character=${encodeURIComponent(selectedActor?.id || 'Fire_Man')}&anim=${encodeURIComponent(selectedMotion.id)}`}
                className="atd-lp-btn atd-lp-btn-primary"
                style={{ padding: '0.68rem 1.25rem', fontSize: '0.84rem' }}
              >
                <span>Open in 2D Studio</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="atd-lp-sandbox-grid">
              <div className="atd-lp-sandbox-rail">
                <div>
                  <div className="atd-lp-rail-label">
                    <span>Dual-Angle Cast</span>
                    <span style={{ color: '#60a5fa' }}>{sandboxCast.length} Verified Rigs</span>
                  </div>
                  <div className="atd-lp-cast-grid">
                    {sandboxCast.map((actor) => {
                      const active = selectedActor?.id === actor.id;
                      return (
                        <button
                          key={actor.id}
                          type="button"
                          className={`atd-lp-cast-item ${active ? 'active' : ''}`}
                          onClick={() => setSelectedActor(actor)}
                        >
                          <div className="atd-lp-cast-avatar">
                            <img src={getLocalCharacterPortraitUrl(actor)} alt={actor.name} />
                          </div>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontSize: '0.82rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {actor.name}
                            </div>
                            <div style={{ fontSize: '0.68rem', color: 'rgba(148,163,184,0.8)' }}>
                              {actor.category} • Front + 3/4
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="atd-lp-rail-label">
                    <span>Animation Clip</span>
                    <span>Shared Bank</span>
                  </div>
                  <div className="atd-lp-motion-grid">
                    {SANDBOX_MOTIONS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`atd-lp-motion-pill ${selectedMotion.id === m.id ? 'active' : ''}`}
                        onClick={() => setSelectedMotion(m)}
                      >
                        <PlayCircle size={13} color={selectedMotion.id === m.id ? '#fff' : '#60a5fa'} style={{ flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="atd-lp-rail-label">
                    <span>Stage Plate</span>
                    <span>Background</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {STAGE_BACKDROPS.map((bg) => (
                      <button
                        key={bg.id}
                        type="button"
                        className={`atd-lp-ctrl-btn ${backdropId === bg.id ? 'active' : ''}`}
                        onClick={() => setBackdropId(bg.id)}
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="atd-lp-viewport">
                {activeBackdrop.url ? (
                  <img className="atd-lp-viewport-bg" src={activeBackdrop.url} alt={activeBackdrop.label} />
                ) : (
                  <div className="atd-lp-viewport-gridbg" />
                )}
                <div className="atd-lp-viewport-scrim" />

                <div className="atd-lp-viewport-topbar">
                  <span className="atd-lp-hud-pill">
                    <span className="atd-lp-eyebrow-dot" style={{ width: 6, height: 6 }} />
                    {selectedActor?.name}
                  </span>

                  <div className="atd-lp-turnaround-bar" title="True verified rigs (Side/Back disabled when unrigged upstream)">
                    {CHARACTER_TURNAROUND_VIEWS.map((view) => {
                      const available = view.pose === 'front' || view.pose === 'front-side';
                      const active = available && selectedAngle === view.pose;
                      return (
                        <button
                          key={view.pose}
                          type="button"
                          disabled={!available}
                          className={`atd-lp-angle-pill ${active ? 'active' : ''}`}
                          onClick={() => available && setSelectedAngle(view.pose)}
                          title={available ? `Switch to ${view.label}` : `${view.label} rig unavailable without authenticated export`}
                        >
                          {view.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="atd-lp-viewport-stage">
                  {selectedActor && (
                    <SpineCanvasActor
                      character={selectedActor}
                      animation={selectedMotion.id}
                      angle={selectedAngle}
                      isPlaying={isPlaying}
                      playbackSpeed={playbackSpeed}
                      isLooping
                      height={310}
                      drawBones={showBones}
                    />
                  )}
                </div>

                <div className="atd-lp-viewport-bottombar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="atd-lp-ctrl-btn"
                      onClick={() => setIsPlaying((p) => !p)}
                    >
                      {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>
                    <button
                      type="button"
                      className="atd-lp-ctrl-btn"
                      onClick={() => setPlaybackSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 0.75 : 1))}
                    >
                      <Sliders size={13} />
                      <span>{playbackSpeed}x Speed</span>
                    </button>
                    <button
                      type="button"
                      className={`atd-lp-ctrl-btn ${showBones ? 'active' : ''}`}
                      onClick={() => setShowBones((b) => !b)}
                    >
                      <Eye size={13} />
                      <span>{showBones ? 'Hide Bones' : 'Show Spine Bones'}</span>
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '0.73rem', color: 'rgba(148,163,184,0.85)', fontVariantNumeric: 'tabular-nums' }}>
                      {selectedMotion.id} • {selectedAngle === 'front' ? 'Front Rig' : '3/4 Front Rig'}
                    </span>
                    <Link
                      to="/characters"
                      style={{ color: '#93c5fd', fontSize: '0.76rem', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <span>All 134 Rigs</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ORIGINAL AI TOOLS SHOWCASE (gifs/new + bg-ai-char.webp) ================= */}
      <section className="atd-lp-section atd-lp-tools-section" id="tools_section">
        <div className="atd-lp-container">
          <div className="atd-lp-section-head">
            <div className="atd-lp-eyebrow">
              <span>✦ Built for Storytellers</span>
            </div>
            <h2 className="atd-lp-section-h2">Advanced AI Tools With Creative Controls</h2>
            <p className="atd-lp-section-p">
              AnimDraft AI helps you generate premium quality assets &amp; animations in consistent styles.
            </p>
          </div>

          <div className="atd-lp-bento">
            <article className="atd-lp-bento-card span-5">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>
                    Generate AI Voiceover
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'rgba(203,213,225,0.72)', lineHeight: 1.5 }}>
                    Generate lifelike AI Voiceover from 100s of voice presets with emotional tone modulation.
                  </p>
                </div>
                <Link to="/studio?tab=animation&anim=Talking" className="atd-lp-btn atd-lp-btn-secondary" style={{ padding: '0.55rem 0.95rem', fontSize: '0.78rem' }}>
                  <span>Try Voice</span>
                </Link>
              </div>
              <div className="atd-lp-media-frame">
                <video src="/assets/landing/gifs/new/ai-voice.webm" autoPlay loop muted playsInline />
              </div>
            </article>

            <article className="atd-lp-bento-card span-7">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>
                    Generate AI Backgrounds
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'rgba(203,213,225,0.72)', lineHeight: 1.5 }}>
                    Generate consistent style backgrounds from storyboards, sketches, and 400+ trained scene references.
                  </p>
                </div>
                <Link to="/features/storyboard-to-image" className="atd-lp-btn atd-lp-btn-secondary" style={{ padding: '0.55rem 0.95rem', fontSize: '0.78rem' }}>
                  <span>Explore Scenes</span>
                </Link>
              </div>
              <div className="atd-lp-media-frame">
                <video src="/assets/landing/gifs/new/bg-creator.webm" autoPlay loop muted playsInline />
              </div>
            </article>

            <article className="atd-lp-bento-card span-7 atd-lp-card-char-bg">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>
                    Generate AI Characters
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'rgba(203,213,225,0.76)', lineHeight: 1.5 }}>
                    Create detailed cartoon characters and tap directly into 134 rigged Spine 2D skeletons with 42 dedicated dual-angle rigs.
                  </p>
                </div>
                <Link to="/characters" className="atd-lp-btn atd-lp-btn-primary" style={{ padding: '0.58rem 1rem', fontSize: '0.8rem' }}>
                  <span>Generate Now</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
              <div className="atd-lp-chip-row">
                <span className="atd-lp-mini-chip">92 Base Characters</span>
                <span className="atd-lp-mini-chip">42 Front+3/4 Dual Rigs</span>
                <span className="atd-lp-mini-chip">18 Animal Rigs</span>
              </div>
              <div className="atd-lp-media-frame">
                <video src="/assets/landing/gifs/new/ai-char.webm" autoPlay loop muted playsInline />
              </div>
            </article>

            <article className="atd-lp-bento-card span-5">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>
                    Editing Tools &amp; Studio Timeline
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'rgba(203,213,225,0.72)', lineHeight: 1.5 }}>
                    Effects, chroma key, camera A→B framing, and multi-layer motion controls for polished episodes.
                  </p>
                </div>
                <Link to="/studio" className="atd-lp-btn atd-lp-btn-secondary" style={{ padding: '0.55rem 0.95rem', fontSize: '0.78rem' }}>
                  <span>Open Studio</span>
                </Link>
              </div>
              <div className="atd-lp-chip-row">
                <span className="atd-lp-mini-chip">Effects &amp; Chroma Key</span>
                <span className="atd-lp-mini-chip">Layer Management</span>
              </div>
              <div className="atd-lp-media-frame">
                <video src="/assets/landing/gifs/new/video-edit.webm" autoPlay loop muted playsInline />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ================= ORIGINAL HORIZON ANIMATION CONTROLS + MULTIPLATFORM (ring-bg-1.webp) ================= */}
      <section className="atd-lp-controls-band" id="controls_section">
        <div className="atd-lp-ring-glow">
          <div className="atd-lp-container" style={{ paddingBottom: '4rem' }}>
            <div className="atd-lp-section-head">
              <div className="atd-lp-eyebrow">
                <span>✦ Built for Storytellers</span>
              </div>
              <h2 className="atd-lp-section-h2">Advanced Animation Controls</h2>
              <p className="atd-lp-section-p">
                AnimDraft AI provides dedicated controls for Expressions, Lip-Syncing, Props, Primary Locomotion, and Secondary Layer Animations.
              </p>
            </div>

            <div className="atd-lp-bento">
              <article className="atd-lp-bento-card span-4 atd-lp-ctrl-action-bg">
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>
                    1000+ Action Controls
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: 'rgba(226,232,240,0.74)' }}>
                    Locomotion, Sprint, Dance, Combat, and storytelling gestures cleanly rigged to characters.
                  </p>
                </div>
                <div className="atd-lp-media-frame">
                  <video src="/assets/landing/gifs/new/action-controls.webm" autoPlay loop muted playsInline />
                </div>
              </article>

              <article className="atd-lp-bento-card span-4 atd-lp-ctrl-exp-bg">
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>
                    100+ Expressions &amp; Lip-Syncing
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: 'rgba(226,232,240,0.74)' }}>
                    Dialogue speech sync, emotional modulation, laughter, anger, fear, and blink tracks.
                  </p>
                </div>
                <div className="atd-lp-media-frame">
                  <video src="/assets/landing/gifs/new/expression.webm" autoPlay loop muted playsInline />
                </div>
              </article>

              <article className="atd-lp-bento-card span-4 atd-lp-ctrl-props-bg">
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>
                    Power Of Custom Props
                  </h3>
                  <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: 'rgba(226,232,240,0.74)' }}>
                    240+ high-resolution weapons, lanterns, tools, and vehicles ready inside the studio canvas.
                  </p>
                </div>
                <div className="atd-lp-media-frame">
                  <video src="/assets/landing/gifs/new/props.webm" autoPlay loop muted playsInline />
                </div>
              </article>
            </div>

            {/* Original Multiplatform Device Showcase */}
            <div className="atd-lp-multiplatform">
              <div className="atd-lp-eyebrow">
                <span>Desktop • Tablet • Mobile Ready</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 'clamp(1.45rem, 2.5vw, 2rem)', fontWeight: 850, color: '#fff' }}>
                Multiplatform Support
              </h3>
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'rgba(203,213,225,0.72)' }}>
                Supports Android &amp; iOS and Desktop &amp; Laptop browsers with unified cloud asset rendering.
              </p>
              <img
                src="/assets/landing/multiplatform.webp"
                alt="AnimDraft AI Multiplatform Studio Support"
                loading="lazy"
                style={{ width: '100%', maxWidth: '720px', height: 'auto', marginTop: '0.5rem', filter: 'drop-shadow(0 20px 36px rgba(0,0,0,0.65))' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================= CINEPROMPT 5-STEP FILM PIPELINE ================= */}
      <section className="atd-lp-section" id="cinema_studio_section">
        <div className="atd-lp-container">
          <div className="atd-lp-cinema-wrap">
            <div className="atd-lp-section-head" style={{ marginBottom: '1.75rem' }}>
              <div className="atd-lp-eyebrow">
                <Clapperboard size={13} color="#60a5fa" />
                <span>CinePrompt Studio Pipeline</span>
              </div>
              <h2 className="atd-lp-section-h2">Turn Story Prompts Into Animated Film</h2>
              <p className="atd-lp-section-p">
                Step cleanly from initial script idea to multi-camera storyboards and editable 2D timeline scenes.
              </p>
            </div>

            <div className="atd-lp-pipeline-grid">
              {CINEPROMPT_STEPS.map((st, idx) => (
                <button
                  key={st.num}
                  type="button"
                  className={`atd-lp-step-btn ${activeCineStep === idx ? 'active' : ''}`}
                  onClick={() => setActiveCineStep(idx)}
                >
                  <span className="atd-lp-step-num">{st.num}</span>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fff' }}>{st.title}</div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(203,213,225,0.68)', marginTop: '3px', lineHeight: 1.35 }}>
                      {st.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div style={{
              marginBottom: '1.25rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.85rem',
              background: 'rgba(59, 130, 246, 0.08)',
              border: '1px solid rgba(59, 130, 246, 0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <span style={{ fontSize: '0.85rem', color: '#dbeafe', fontWeight: 500 }}>
                <strong style={{ color: '#60a5fa' }}>Stage {CINEPROMPT_STEPS[activeCineStep].num}:</strong>{' '}
                {CINEPROMPT_STEPS[activeCineStep].detail}
              </span>
              <Link
                to="/studio?mode=cineprompt"
                style={{ fontSize: '0.8rem', fontWeight: 700, color: '#93c5fd', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <span>Open CinePrompt</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div style={{
              borderRadius: '1rem',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.1)',
              backgroundColor: '#000'
            }}>
              <video
                src="/assets/media/videos/cimema-studio.mp4"
                autoPlay
                loop
                muted
                playsInline
                controls
                poster="/assets/backgrounds/CM2000335/templates/2.webp"
                style={{ width: '100%', maxHeight: '480px', objectFit: 'cover', display: 'block' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '1.75rem' }}>
              <Link to="/home?tab=cinema" className="atd-lp-btn atd-lp-btn-primary">
                <Clapperboard size={16} />
                <span>Launch Cinema Studio</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/studio?mode=cineprompt" className="atd-lp-btn atd-lp-btn-secondary">
                <Sparkles size={16} color="#60a5fa" />
                <span>Fullscreen CinePrompt Workspace</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= INTERACTIVE STYLE MODELS SHOWCASE ================= */}
      <section className="atd-lp-section" id="styles_section">
        <div className="atd-lp-container">
          <div className="atd-lp-section-head">
            <div className="atd-lp-eyebrow">
              <Palette size={13} color="#c084fc" />
              <span>Visual Style Checkpoints</span>
            </div>
            <h2 className="atd-lp-section-h2">Switch Production Styles in One Click</h2>
            <p className="atd-lp-section-p">
              Select any trained world model below to inspect matching original scene plates locally and launch straight into 2D Studio.
            </p>
          </div>

          <div className="atd-lp-style-tabs">
            {templatesData.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className={`atd-lp-style-tab ${activeStyle?.id === tpl.id ? 'active' : ''}`}
                onClick={() => setActiveStyleId(tpl.id)}
              >
                {tpl.title}
              </button>
            ))}
          </div>

          {activeStyle && (
            <div style={{
              background: 'rgba(17, 20, 29, 0.72)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '1.25rem',
              padding: '1.25rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '1rem' }}>
                <div>
                  <strong style={{ fontSize: '1rem', color: '#fff' }}>{activeStyle.title}</strong>
                  <span style={{ marginLeft: '10px', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: 'rgba(59,130,246,0.18)', color: '#93c5fd' }}>
                    {activeStyle.badge}
                  </span>
                  <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'rgba(203,213,225,0.72)', maxWidth: '720px' }}>
                    {activeStyle.description}
                  </p>
                </div>
                <Link to="/templates" className="atd-lp-btn atd-lp-btn-secondary" style={{ padding: '0.55rem 1rem', fontSize: '0.8rem' }}>
                  <Wand2 size={14} color="#c084fc" />
                  <span>Explore Style Library</span>
                </Link>
              </div>

              <div className="atd-lp-samples-grid">
                {activeStyle.samples.slice(0, 4).map((sampleUrl, idx) => (
                  <Link
                    key={sampleUrl}
                    to={`/studio?mode=timeline&bg=${encodeURIComponent(sampleUrl)}`}
                    className="atd-lp-sample-card"
                    title={`Open ${activeStyle.title} Plate #${idx + 1} in 2D Studio`}
                  >
                    <img src={sampleUrl} alt={`${activeStyle.title} scene ${idx + 1}`} loading="lazy" />
                    <div style={{
                      position: 'absolute',
                      inset: 'auto 0 0 0',
                      padding: '8px 10px',
                      background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.86))',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#f8fafc'
                    }}>
                      <span>Plate #{idx + 1}</span>
                      <span style={{ color: '#93c5fd' }}>Load in Studio →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= SPLIT FAQ SECTION ================= */}
      <section className="atd-lp-section" id="faq_section">
        <div className="atd-lp-container">
          <div className="atd-lp-faq-grid">
            <div style={{ position: 'sticky', top: '96px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="atd-lp-eyebrow">
                <span>Your Questions Answered</span>
              </div>
              <h2 className="atd-lp-section-h2" style={{ textAlign: 'left' }}>
                Frequently Asked Questions
              </h2>
              <p className="atd-lp-section-p" style={{ textAlign: 'left', fontSize: '0.92rem' }}>
                Everything about commercial rights, custom model training, character turnaround rigs, and 4K animation export.
              </p>

              <div style={{
                padding: '1rem',
                borderRadius: '1rem',
                background: 'rgba(17, 20, 29, 0.85)',
                border: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <img src="/assets/landing/iphone.webp" alt="Mobile Support" style={{ width: '38px', height: 'auto', borderRadius: '6px' }} />
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#93c5fd' }}>
                      Commercial Rights Included
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'rgba(203,213,225,0.72)' }}>
                      Zero copyright strikes across YouTube, OTT &amp; mobile.
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Link to="/contact-us" className="atd-lp-btn atd-lp-btn-secondary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.76rem' }}>
                    Contact Support
                  </Link>
                  <Link to="/licensing" className="atd-lp-btn atd-lp-btn-ghost" style={{ padding: '0.5rem 0.75rem', fontSize: '0.76rem' }}>
                    Full License
                  </Link>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {visibleFaqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question} className={`atd-lp-faq-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="atd-lp-faq-btn"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={17}
                        color={isOpen ? '#60a5fa' : '#94a3b8'}
                        style={{ flexShrink: 0, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
                      />
                    </button>
                    {isOpen && <div className="atd-lp-faq-ans">{faq.answer}</div>}
                  </div>
                );
              })}

              {faqsData.length > 7 && (
                <button
                  type="button"
                  className="atd-lp-btn atd-lp-btn-secondary"
                  style={{ alignSelf: 'flex-start', marginTop: '0.35rem', padding: '0.6rem 1.15rem', fontSize: '0.8rem' }}
                  onClick={() => setShowAllFaqs((v) => !v)}
                >
                  {showAllFaqs ? 'Show Fewer Questions' : `Show All ${faqsData.length} Questions`}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================= ORIGINAL COMMUNITY GLOBE + READY TO CREATE BANNER ================= */}
      <section className="atd-lp-section" id="community_section" style={{ paddingTop: '1.5rem', paddingBottom: '2rem' }}>
        <div className="atd-lp-container">
          {/* Original Community Card (community-gradient.webp + globe.webp) */}
          <div className="atd-lp-community-card">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.9rem' }}>
              <span className="atd-lp-mini-chip" style={{ borderColor: 'rgba(147,197,253,0.4)', color: '#dbeafe' }}>
                <Users size={12} />
                <span>2,000+ Active Members</span>
              </span>
              <h2 className="atd-lp-section-h2" style={{ textAlign: 'left', fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
                Be a part of our <em style={{ color: '#fcd34d', fontStyle: 'italic' }}>vibrant community!</em>
              </h2>
              <p style={{ margin: 0, color: 'rgba(226,232,240,0.78)', fontSize: '0.94rem', lineHeight: 1.55, maxWidth: '460px' }}>
                Connect with 2D animators, YouTube storytellers, and custom rig creators sharing templates, prompts, and weekly sessions.
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                <a className="atd-lp-btn atd-lp-btn-primary" href="https://t.me/animdraftai" target="_blank" rel="noreferrer" style={{ padding: '0.82rem 1.35rem', fontSize: '0.86rem' }}>
                  <span>Join Telegram</span>
                </a>
                <a className="atd-lp-btn atd-lp-btn-secondary" href="https://discord.gg/9NNzswGBH7" target="_blank" rel="noreferrer" style={{ padding: '0.82rem 1.35rem', fontSize: '0.86rem' }}>
                  <span>Join Discord</span>
                </a>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <img
                src="/assets/landing/globe.webp"
                alt="AnimDraft Global Creator Community"
                loading="lazy"
                style={{ width: '100%', maxWidth: '540px', height: 'auto', borderRadius: '12px' }}
              />
            </div>
          </div>

          {/* Original Ready-to-Create Banner (bg-blue-light.webp + community-ppl.png + macbook.webp) */}
          <div className="atd-lp-cta-banner">
            <img className="atd-lp-cta-bg" src="/assets/landing/bg-blue-light.webp" alt="" aria-hidden="true" loading="lazy" />

            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span className="atd-lp-mini-chip" style={{ borderColor: 'rgba(16,185,129,0.4)', color: '#6ee7b7' }}>
                  No Credit Card Required
                </span>
                <span className="atd-lp-mini-chip" style={{ borderColor: 'rgba(96,165,250,0.4)', color: '#93c5fd' }}>
                  Unlimited Downloads
                </span>
              </div>

              <h2 className="atd-lp-section-h2" style={{ textAlign: 'left', fontSize: 'clamp(1.75rem, 3vw, 2.45rem)' }}>
                Ready to Create Amazing Animations?
              </h2>

              <img
                src="/assets/landing/community-ppl.png"
                alt="AnimDraft Creators"
                loading="lazy"
                style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
              />

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '0.25rem' }}>
                <Link to="/studio" className="atd-lp-btn atd-lp-btn-primary">
                  <span>Create Animations Free</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to="/home?tab=dashboard" className="atd-lp-btn atd-lp-btn-secondary">
                  <span>Open Dashboard</span>
                </Link>
              </div>
            </div>

            <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <img
                src="/assets/landing/macbook.webp"
                alt="AnimDraft AI Studio MacBook Preview"
                loading="lazy"
                style={{ width: '100%', maxWidth: '500px', borderRadius: '12px', filter: 'drop-shadow(0 24px 42px rgba(0,0,0,0.65))' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Original Signature Bottom Footer Glow */}
      <div style={{ display: 'flex', justifyContent: 'center', pointerEvents: 'none', overflow: 'hidden', marginTop: '0.5rem' }}>
        <img
          src="/assets/landing/footer-glow.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          style={{ width: 'min(1312px, 100%)', height: 'auto', display: 'block', opacity: 0.9 }}
        />
      </div>
    </main>
  );
}
