import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Play,
  Film,
  ChevronDown,
  ChevronRight,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CHARACTERS_DATA } from '../data/charactersData';
import { getCharacterAllSixViews, resolveSupportedPose } from '../utils/sceneAnimationMath';
import SpineCanvasActor from '../components/studio/SpineCanvasActor';

const SHOWCASE_CHAR_IDS = ['Fire_Man', 'Boy_4', 'Girl_1', 'deepak', 'Boy_5'];

export default function CharacterAnimationToolkitPage({ onOpenAuth }) {
  const { loggedInState, openAuthModal } = useAuth();
  const [activeFaq, setActiveFaq] = useState(null);
  const showcaseCharacters = useMemo(() => {
    const base = CHARACTERS_DATA.filter(c => !c.isFront);
    const picked = SHOWCASE_CHAR_IDS.map(id => base.find(c => c.id === id)).filter(Boolean);
    return picked.length > 0 ? picked : base.slice(0, 4);
  }, []);
  const [previewCharId, setPreviewCharId] = useState(() => showcaseCharacters[0]?.id || 'deepak');
  const [previewAngle, setPreviewAngle] = useState('front-side');
  const [previewAnimation, setPreviewAnimation] = useState('Walk');

  const previewCharacter = useMemo(
    () => showcaseCharacters.find(c => c.id === previewCharId) || showcaseCharacters[0],
    [showcaseCharacters, previewCharId]
  );
  const previewViews = useMemo(() => getCharacterAllSixViews(previewCharacter), [previewCharacter]);
  const resolvedPreviewPose = useMemo(
    () => resolveSupportedPose(previewCharacter, previewAngle),
    [previewCharacter, previewAngle]
  );

  const handleCta = () => {
    if (loggedInState === 'LOGGED_IN') {
      window.location.href = '/studio';
    } else if (onOpenAuth) {
      onOpenAuth();
    } else if (openAuthModal) {
      openAuthModal();
    } else {
      window.location.href = '/studio';
    }
  };

  const toggleFaq = (idx) => {
    setActiveFaq(activeFaq === idx ? null : idx);
  };

  const features = [
    {
      id: 'ai-character-generator',
      badge: 'Character Builder',
      title: 'AI Character Generator (Character Builder)',
      description: 'Create custom animated characters from scratch using simple text prompts or by tweaking templates. You can generate characters in various styles (anime, cartoon, realistic, etc.) and even get full character turnarounds (multiple angles) for more dynamic animations. The built-in character builder offers limitless combinations for hair, clothing, and features – far beyond static libraries. All characters come pre-rigged with a full range of motion, so you can animate them instantly.',
      image: '/assets/media/animation-toolkit/ai-character.webp',
      alt: 'Preview of character generated using AI builder',
      reversed: false
    },
    {
      id: 'ai-background-generation',
      badge: 'Scene Generator',
      title: 'AI Background & Scene Generation:',
      description: 'Instantly generate backgrounds and scenes with text to image magic. Describe a setting (e.g. "a sunny park with trees" or "spooky haunted house interior"), and the AI creates a matching background. You can also upload a storyboard or sketch, and AnimDraft will produce refined scene artwork that follows your layout. With over 100+ style templates (from kids\' cartoon to anime, horror, or comic book) available, every background and prop can have a consistent look. This means your entire video maintains the same art style without hiring illustrators.',
      image: '/assets/media/animation-toolkit/ai-background.webp',
      alt: 'Preview of AI-generated background or scene',
      reversed: true
    },
    {
      id: 'ai-video-maker',
      badge: 'Text-to-Video Assembly',
      title: 'AI Video Maker (Text-to-Video Assembly)',
      description: 'Turn your script or concept into an animated sequence automatically. The toolkit\'s AI video generation feature assembles your generated characters and backgrounds into animated videos. You can input a script or scene descriptions, and AnimDraft will create a storyboard of scenes, place characters, and even animate simple movements. It\'s a true text to video capability that produces a first draft animation in minutes. From there, you can use the Animation Studio interface to fine-tune timing, camera angles, and add any finishing touches.',
      image: '/assets/media/animation-toolkit/video-maker.webp',
      alt: 'Preview of AI Video Maker interface',
      reversed: false
    },
    {
      id: 'ai-voiceover',
      badge: 'Voice & Lip Sync',
      title: 'AI Voiceover and Text-to-Speech',
      description: 'Give your characters a voice with a few clicks. The Character Animation Toolkit includes a robust AI voiceover generator with 100+ human-like voices across various genders, ages, and accents. Simply type your dialogue or narration, choose a voice (or even clone your own voice), and let the text to speech engine produce crystal-clear audio. Voices can be in multiple languages, making it easy to create localized content for India, the USA, or anywhere else. The tool automatically lip-syncs your character\'s mouth movements to the voiceover track – no manual tweaking needed – so your cartoon characters speak naturally.',
      image: '/assets/media/animation-toolkit/ai-voiceoverr.webp',
      alt: 'Character Generator Preview',
      reversed: true
    },
    {
      id: 'library-actions',
      badge: 'Motion Library',
      title: 'Library of Actions & Expressions',
      description: 'Animating characters is as simple as selecting an action. AnimDraft provides over 1000+ pre-animated actions and 100+ facial expressions for your characters. Want your character to wave, dance, run, or look surprised? Just pick from the library and the toolkit applies the animation to your character model automatically. These actions cover primary motions and even subtle secondary animations, which you can chain together. This saves you from doing frame-by-frame animation – the heavy lifting is handled by AI and pre-built rigs, similar to how Vyond and Animaker work, but with AI-generated custom assets.',
      image: '/assets/media/animation-toolkit/library.webp',
      alt: 'Character Generator Preview',
      reversed: false
    },
    {
      id: 'advanced-editing',
      badge: 'Studio Suite',
      title: 'Advanced Editing Tools',
      description: 'For creators who love to fine-tune, the toolkit includes a full suite of editing controls. You can adjust layers in each scene (background, characters, foreground props), apply effects or green screen (chroma key) effects, and use timeline editing to synchronize audio, captions, and transitions. The interface supports multi-track editing like a pro video editor but with an easy learning curve. There\'s also an AI Inpainting tool to remove or change parts of an image (useful if you want to tweak a generated background). The toolkit essentially combines an animation program and a video editor in one.',
      image: '/assets/media/animation-toolkit/editing-tools.webp',
      alt: 'Character Generator Preview',
      reversed: true
    },
    {
      id: 'templates-meme-maker',
      badge: 'Quick Creation',
      title: 'Templates & Meme Maker',
      description: 'Need inspiration or a quick turnaround? The toolkit offers ready-made templates for various content types – from business explainers to educational videos to meme formats. For instance, you can pick a cartoon video maker template for a common meme layout, edit the text, and have a shareable animated meme in minutes. The combination of text to image backgrounds and text to speech voices can produce hilarious video memes with minimal effort. It\'s a boon for social media managers and meme creators who want fresh content fast.',
      image: '/assets/media/animation-toolkit/template.webp',
      alt: 'Character Generator Preview',
      reversed: false
    },
    {
      id: 'custom-ai-models',
      badge: 'Enterprise AI',
      title: 'Custom AI Model Training',
      description: 'For advanced users (Enterprise plan), AnimDraft allows you to train custom AI models. This is a unique feature not found in typical competitors. You can feed the system with your own artwork or character designs, and the AI will learn your style. Then all assets it generates – new characters, backgrounds, etc. – will mimic that style consistently. This is perfect for branding (e.g., maintaining a company\'s specific cartoon mascot style) or for artists who want AI to accelerate their workflow without losing their signature look. Character consistency is a core focus: you can keep a character\'s face, outfit, and proportions uniform across hundreds of animated scenes.',
      image: '/assets/media/animation-toolkit/custom-ai.webp',
      alt: 'Character Generator Preview',
      reversed: true
    }
  ];

  const benefits = [
    {
      title: 'Creative Freedom with Consistency',
      description: 'The toolkit opens up limitless creative possibilities while maintaining consistency. You\'re not stuck with generic stock assets or limited character options. You can generate unique characters and scenes on-demand, so your video stands out with original visuals. At the same time, AnimDraft\'s AI ensures your characters look the same across different scenes and poses (no off-model drawings). This balance of creativity and consistency is ideal for series content – like an animated web series or a recurring brand character – ensuring high quality and a cohesive look throughout.'
    },
    {
      title: 'Beginner-Friendly, Professional Results',
      description: 'The Character Animation Toolkit is approachable for beginners – you don\'t need any background in animation to start. The interface uses familiar concepts (templates, drag-and-drop, simple timeline editing) similar to video editors or PowerPoint, so new users can pick it up quickly. On the other hand, the output quality is professional-grade. The AI\'s graphics are high resolution and the animations are smooth, comparable to what you\'d see from a studio. Effortless to use and requires no prior knowledge in animation.'
    },
    {
      title: 'Cost-Effective',
      description: 'AnimDraft offers a generous free tier and affordable subscriptions, making it budget-friendly. You can sign up and start creating animations for free (no credit card required), with the ability to download your videos without watermarks. For advanced use, the Base plan starts at just $10/month, which grants tons of AI generation credits (1,000 credits) – enough to create multiple videos. This is a fraction of the cost of hiring illustrators or voice actors. Essentially, the toolkit brings down the cost of high-quality animation production to accessible levels for indie creators, educators, and small businesses.'
    },
    {
      title: 'Speed & Efficiency',
      description: 'Accelerate your animation pipeline from weeks to hours. Pre-rigged 2D character assets, automated lip-syncing, procedural locomotion, and instant background generation eliminate tedious frame-by-frame drafting. Deliver client revisions and episodic animations with unprecedented speed.'
    }
  ];

  const useCases = [
    {
      title: 'Storytelling & Entertainment',
      description: 'Animators on YouTube can craft storytime videos, animated vlogs, or even short films. Cartoonists can produce web series or comedy sketches without networks or big studios – some YouTubers are earning millions with such content, and this toolkit can help newcomers join those ranks.'
    },
    {
      title: 'Marketing & Explainers',
      description: 'Businesses and freelancers can quickly make explainer videos or product demos with custom characters (far more engaging than generic slideshows). The AI voiceover feature supports professional narration in multiple languages, which is great for making content for both Indian and American audiences with native-sounding voiceovers.'
    },
    {
      title: 'Educational Content',
      description: 'Teachers and e-learning creators can put together fun animated lessons. Turn dull textbook material into lively cartoons – e.g., history lessons reenacted by cartoon characters or science concepts visualized with animated diagrams.'
    },
    {
      title: 'Social Media & Memes',
      description: 'The quick video generation and easy editing are perfect for social media managers or meme creators. Want to jump on a trending topic with a funny animated clip or create a viral cartoon meme? The toolkit lets you do it in minutes with text prompts and auto-animations. The results are more eye-catching than static images or plain text posts, helping your content stand out in crowded feeds.'
    },
    {
      title: 'Comic and Art Creation',
      description: 'Turn static webcomics and graphic novels into motion comics with layered character movements, dynamic camera pans, and voice acting. Bring artwork to life effortlessly.'
    }
  ];

  const faqs = [
    {
      question: 'Do I own the commercial rights to animations created with AnimDraft AI?',
      answer: 'Yes! You own full commercial rights to all characters, backgrounds, animations, and exported videos you generate on AnimDraft AI. You are free to monetize your videos on YouTube, TikTok, Instagram, television, client deliverables, or ad campaigns with zero licensing royalties.'
    },
    {
      question: 'Do I need prior animation or rigging experience?',
      answer: 'Not at all. The 2D Character Animation Toolkit handles skeleton bone rigging, inverse kinematics (IK), walk cycles, and lip-syncing automatically. All 134+ characters come pre-rigged and ready to perform.'
    },
    {
      question: 'How do character turnarounds work in the toolkit?',
      answer: 'AnimDraft generates multi-angle character turnarounds (Front view, 3/4 turn, Side profile, and Back view) maintaining strict facial and clothing consistency. In the 2D Studio, you can toggle angles with a single click while preserving bone alignments.'
    },
    {
      question: 'Can I export videos without watermarks?',
      answer: 'Yes. All video exports from AnimDraft AI are 100% watermark-free, even on the introductory free tier. We believe creators deserve clean, professional exports from day one.'
    },
    {
      question: 'Can I upload custom Spine 2D (.atlas / .json) models or audio files?',
      answer: 'Yes! In the Animation Canvas, you can import custom .atlas texture packs and .json skeleton files, as well as custom voiceover audio tracks, music, and sound effects to sync with your character animations.'
    }
  ];

  const keywordTags = [
    'Cartoon Maker', '2D Animation', 'Character Animation Toolkit', 'AI Cartoon Background Maker', 
    'AI Image Generator', 'AI Cartoon Voice', 'AI Character Creator', 'AI Video Maker', 
    'AI Image to Video', 'Text to Animation', 'Spine 2D Rigging', 'Pre-Rigged 2D Models', 
    'Lip Sync Engine', 'Multi-Track Timeline', 'Chroma Key Stage', 'Motion Comics'
  ];

  return (
    <div style={{ backgroundColor: '#0d0e12', color: '#fff', minHeight: '100vh', position: 'relative', overflowX: 'hidden' }}>
      
      {/* 1. HERO SECTION (1:1 with assets.autodraft.kr/images/animation-toolkit/bg.webp) */}
      <section style={{
        width: '100%',
        position: 'relative',
        background: 'url(/assets/media/animation-toolkit/bg.webp) no-repeat center top',
        backgroundSize: 'cover',
        paddingTop: '3rem',
        paddingBottom: '5rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 24px',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '3rem',
          flexWrap: 'wrap'
        }}>
          {/* Left Text Block */}
          <div style={{ flex: '1 1 540px', maxWidth: '640px' }}>
            
            {/* Top Pill Badge */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.07)',
              borderTop: '1px solid rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '100px',
              padding: '6px 16px',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#f3f4f6',
              backdropFilter: 'blur(8px)',
              marginBottom: '1.5rem'
            }}>
              <Sparkles size={14} color="#60a5fa" />
              <span>Best Cartoon Animation Maker</span>
            </div>

            {/* Main Headline */}
            <h1 style={{
              fontSize: 'clamp(2.4rem, 5vw, 3.6rem)',
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '-1.35px',
              color: '#FFF',
              textShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)',
              margin: '0 0 1.25rem 0'
            }}>
              Character Animation Toolkit
            </h1>

            {/* Subheadline description */}
            <p style={{
              color: '#c7c7c7',
              fontSize: 'clamp(1rem, 1.8vw, 1.1rem)',
              lineHeight: 1.7,
              fontWeight: 400,
              margin: '0 0 2rem 0'
            }}>
              <strong style={{ color: '#fff' }}>Bring Any Character to Life with AI:</strong> The Character Animation Toolkit empowers you to create animated characters and stories without drawing or coding. Simply describe your scene or upload a quick sketch, and AnimDraft's AI will generate the backgrounds, characters, and props in a consistent art style.
            </p>

            {/* Primary & Secondary CTA Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleCta}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  backgroundColor: '#FFFFFF',
                  color: '#1A1B1E',
                  fontWeight: 700,
                  fontSize: '1rem',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 8px 24px rgba(255, 255, 255, 0.15)',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(255, 255, 255, 0.25)'; }}
                onMouseOut={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 255, 255, 0.15)'; }}
              >
                <span>Create Characters</span>
                <ArrowRight size={16} />
              </button>

              <Link
                to="/character-playground"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: 'rgba(66, 133, 244, 0.12)',
                  color: '#60a5fa',
                  border: '1px solid rgba(66, 133, 244, 0.4)',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  padding: '13px 22px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  backdropFilter: 'blur(8px)',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'rgba(66, 133, 244, 0.22)'; }}
                onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'rgba(66, 133, 244, 0.12)'; }}
              >
                <Play size={15} fill="#60a5fa" />
                <span>Open Animation Canvas</span>
              </Link>
            </div>

            {/* No Credit Card Required Tagline */}
            <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} color="#4ade80" />
              <span style={{
                fontSize: '0.9rem',
                fontWeight: 600,
                background: 'linear-gradient(180deg, #FFF 49.92%, rgba(115, 115, 115, 0.98) 97.17%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                No Credit Card Required • 100% Watermark-Free
              </span>
            </div>
          </div>

          {/* Right Hero Graphic */}
          <div style={{
            flex: '1 1 420px',
            maxWidth: '520px',
            display: 'flex',
            justifyContent: 'center',
            position: 'relative'
          }}>
            <div style={{
              position: 'relative',
              borderRadius: '24px',
              padding: '10px',
              background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.02) 100%)',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(66, 133, 244, 0.15)'
            }}>
              <img
                src="/assets/media/animation-toolkit/hero.webp"
                alt="AnimDraft Character Animation Toolkit Hero Preview"
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                  borderRadius: '16px',
                  objectFit: 'contain'
                }}
              />
              
              {/* Floating Mini Badge */}
              <div style={{
                position: 'absolute',
                bottom: '-14px',
                right: '24px',
                backgroundColor: 'rgba(19, 21, 26, 0.94)',
                border: '1px solid rgba(66, 133, 244, 0.4)',
                borderRadius: '12px',
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
                backdropFilter: 'blur(10px)'
              }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#4ade80', boxShadow: '0 0 8px #4ade80' }} />
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>100 FPS Spine Engine</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE 2D SPINE ANIMATION STAGE TEASER */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '60px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <div style={{
          width: '100%',
          backgroundColor: '#111215',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '24px',
          padding: '32px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Dot Grid Background Overlay */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(rgba(255, 255, 255, 0.14) 1.2px, transparent 1.2px) 0 0 / 22px 22px',
            opacity: 0.8,
            pointerEvents: 'none'
          }} />

          {/* Header */}
          <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '700px' }}>
            <span style={{
              fontFamily: 'Inter',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#38bdf8',
              textTransform: 'uppercase',
              letterSpacing: '0.1em'
            }}>
              Live 2D Canvas Engine
            </span>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 700, margin: '8px 0', color: '#fff' }}>
              Experience Instant Spine Rigging &amp; Playback
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '0.95rem', margin: 0 }}>
              Try character turnarounds and procedural locomotion directly in browser. Switch angles or launch full canvas playground.
            </p>
          </div>

          {/* Interactive Character Display Stage (Responsive 3-band layout for Mobile & PC) */}
          <div style={{
            position: 'relative',
            zIndex: 2,
            width: '100%',
            maxWidth: '820px',
            minHeight: '390px',
            backgroundColor: '#07080a',
            borderRadius: '16px',
            border: '1.5px solid rgba(56, 189, 248, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '14px 16px',
            gap: '10px',
            boxSizing: 'border-box',
            overflow: 'hidden',
            boxShadow: 'inset 0 0 40px rgba(0,0,0,0.8)'
          }}>
            {/* Character Model Picker Top Bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              flexWrap: 'wrap',
              zIndex: 2
            }}>
              {showcaseCharacters.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setPreviewCharId(c.id);
                    setPreviewAngle(prev => resolveSupportedPose(c, prev));
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '999px',
                    backgroundColor: previewCharacter?.id === c.id ? '#4285F4' : 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {c.name.split(' ')[0]}
                </button>
              ))}
            </div>

            {/* Real-Time WebGL Spine 2D Character Rig Preview */}
            <div style={{
              position: 'relative',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingBottom: '8px',
              minHeight: '260px'
            }}>
              <div style={{
                position: 'absolute',
                bottom: '22px',
                left: '8%',
                right: '8%',
                height: '2px',
                background: 'linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.4), transparent)'
              }} />
              <SpineCanvasActor
                character={previewCharacter}
                animation={previewAnimation}
                angle={resolvedPreviewPose}
                isPlaying
                playbackSpeed={1.0}
                height={240}
              />
              <span style={{ marginTop: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8', textAlign: 'center' }}>
                {previewCharacter?.name || 'Actor'} ({resolvedPreviewPose === 'front' ? 'Front Rig' : '3/4 Front Rig'})
              </span>
            </div>

            {/* Bottom Stage Turnaround & Animation Controls Bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              flexWrap: 'wrap',
              zIndex: 2
            }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {previewViews.filter(v => v.pose === 'front-side' || v.pose === 'front' || v.available).map(v => {
                  const isActive = resolvedPreviewPose === v.pose;
                  return (
                    <button
                      key={v.pose}
                      type="button"
                      disabled={!v.available}
                      onClick={() => v.available && setPreviewAngle(v.pose)}
                      title={v.available
                        ? `Switch to genuine ${v.shortLabel} Spine rig`
                        : `${previewCharacter?.name} does not have a dedicated ${v.shortLabel} rig`}
                      style={{
                        padding: '6px 11px',
                        borderRadius: '6px',
                        backgroundColor: isActive ? '#4285F4' : 'rgba(255,255,255,0.1)',
                        color: isActive ? '#fff' : (v.available ? '#e5e7eb' : 'rgba(255,255,255,0.35)'),
                        border: 'none',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: v.available ? 'pointer' : 'not-allowed',
                        opacity: v.available ? 1 : 0.6
                      }}
                    >
                      {v.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['Walk', 'Idle', 'Talk', 'Dance2'].map(animKey => (
                  <button
                    key={animKey}
                    type="button"
                    onClick={() => setPreviewAnimation(animKey)}
                    style={{
                      padding: '6px 11px',
                      borderRadius: '6px',
                      backgroundColor: previewAnimation === animKey ? '#4285F4' : 'rgba(255, 255, 255, 0.1)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.2)',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {animKey === 'Dance2' ? 'Dance' : animKey}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Launch Full Playground Callout */}
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link
              to={`/character-playground?character=${previewCharacter?.id || 'deepak'}&anim=${previewAnimation}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#4285F4',
                color: '#fff',
                padding: '12px 24px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.92rem',
                textDecoration: 'none',
                boxShadow: '0 6px 20px rgba(66, 133, 244, 0.4)'
              }}
            >
              <Play size={16} fill="#fff" />
              <span>Open Dedicated Animation Canvas (134 Models &amp; 240 Props)</span>
            </Link>
            <Link
              to="/studio"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: '#e5e7eb',
                padding: '12px 20px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.92rem',
                textDecoration: 'none',
                border: '1px solid rgba(255, 255, 255, 0.15)'
              }}
            >
              <Film size={16} />
              <span>Full Storyboard Studio</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. FEATURES OF CHARACTER ANIMATION TOOLKIT (Header) */}
      <section style={{
        padding: '40px 16px 20px 16px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          fontFamily: 'Inter',
          fontSize: '14px',
          fontWeight: 600,
          background: 'linear-gradient(90deg, #FFE298 0%, #E1A7DD 54.5%, #7E8FFF 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'inline-block',
          padding: '8px 18px',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.08)'
        }}>
          Best Cartoon Animation Maker out there
        </div>

        <h2 style={{
          color: '#FFF',
          fontFamily: 'Inter',
          fontSize: 'clamp(2rem, 4vw, 2.6rem)',
          fontWeight: 600,
          letterSpacing: '-0.72px',
          margin: 0
        }}>
          Features of Character Animation Toolkit
        </h2>

        <p style={{
          color: '#C7C7C7',
          fontFamily: 'Inter',
          fontSize: 'clamp(1rem, 2vw, 1.25rem)',
          fontWeight: 400,
          lineHeight: '30px',
          maxWidth: '800px',
          margin: 0
        }}>
          Powerful, self-serve product and growth analytics to help you convert, engage, and retain more users. Trusted by over 4,000 startups.
        </p>
      </section>

      {/* 4. THE 8 FEATURE CARDS (Alternating Left/Right Rows) */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '20px 24px 80px 24px', display: 'flex', flexDirection: 'column', gap: '50px' }}>
        {features.map((feat) => (
          <div
            key={feat.id}
            style={{
              display: 'flex',
              flexDirection: feat.reversed ? 'row-reverse' : 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'clamp(30px, 5vw, 80px)',
              padding: '36px',
              backgroundColor: 'rgba(26, 27, 30, 0.65)',
              borderRadius: '24px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(10px)',
              flexWrap: 'wrap'
            }}
          >
            {/* Feature Text */}
            <div style={{ flex: '1 1 440px', maxWidth: '580px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <span style={{
                color: '#60a5fa',
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em'
              }}>
                {feat.badge}
              </span>

              <h3 style={{
                fontSize: 'clamp(1.5rem, 2.5vw, 1.9rem)',
                fontWeight: 600,
                color: '#fff',
                margin: 0,
                lineHeight: 1.25
              }}>
                {feat.title}
              </h3>

              <p style={{
                color: '#C7C7C7',
                fontSize: '0.98rem',
                lineHeight: 1.65,
                fontWeight: 400,
                margin: 0
              }}>
                {feat.description}
              </p>

              <div>
                <button
                  type="button"
                  onClick={handleCta}
                  style={{
                    backgroundColor: '#4285F4',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '12px 24px',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 16px rgba(66, 133, 244, 0.35)',
                    transition: 'opacity 0.2s'
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.opacity = '0.9'; }}
                  onMouseOut={(e) => { e.currentTarget.style.opacity = '1'; }}
                >
                  <span>Create Character</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Feature Image */}
            <div style={{ flex: '1 1 400px', maxWidth: '520px', display: 'flex', justifyContent: 'center' }}>
              <div style={{
                width: '100%',
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6)',
                backgroundColor: '#23232A'
              }}>
                <img
                  src={feat.image}
                  alt={feat.alt}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    objectFit: 'cover'
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* 5. BENEFITS FOR CREATORS (2x2 Grid) */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '60px 24px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <span style={{
            fontFamily: 'Inter',
            fontSize: '14px',
            fontWeight: 600,
            background: 'linear-gradient(90deg, #FFE298 0%, #E1A7DD 54.5%, #7E8FFF 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'inline-block',
            padding: '8px 18px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.08)'
          }}>
            Best Cartoon Animation Maker out there
          </span>

          <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.5rem)', fontWeight: 600, margin: 0, color: '#fff' }}>
            Benefits for Creators
          </h2>

          <p style={{ color: '#C7C7C7', fontSize: '1.1rem', maxWidth: '800px', margin: 0, lineHeight: 1.6 }}>
            Why choose AnimDraft's Character Animation Toolkit over other animation software? Here are the key benefits that make it a game-changer for animators and content creators:
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px'
        }}>
          {benefits.map((b, i) => (
            <div
              key={i}
              style={{
                backgroundColor: '#1E2024',
                border: '1px solid rgba(77, 77, 77, 0.3)',
                borderRadius: '22px',
                padding: '32px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}
            >
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: 'rgba(66, 133, 244, 0.15)',
                border: '1px solid rgba(66, 133, 244, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Sparkles size={22} color="#4285F4" />
              </div>

              <h4 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#fff', margin: 0 }}>
                {b.title}
              </h4>

              <p style={{ color: '#C7C7C7', fontSize: '0.94rem', lineHeight: 1.65, margin: 0 }}>
                {b.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. USE CASES (5 Comprehensive Cards) */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '60px 24px 80px 24px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <span style={{
            fontFamily: 'Inter',
            fontSize: '14px',
            fontWeight: 600,
            background: 'linear-gradient(90deg, #FFE298 0%, #E1A7DD 54.5%, #7E8FFF 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'inline-block',
            padding: '8px 18px',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.08)'
          }}>
            Best Cartoon Animation Maker out there
          </span>

          <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.5rem)', fontWeight: 600, margin: 0, color: '#fff' }}>
            Use Cases
          </h2>

          <p style={{ color: '#C7C7C7', fontSize: '1.1rem', maxWidth: '800px', margin: 0, lineHeight: 1.6 }}>
            The Character Animation Toolkit isn't just for one type of video – it's a versatile platform that caters to many needs:
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '24px'
        }}>
          {useCases.map((uc, i) => (
            <div
              key={i}
              style={{
                backgroundColor: '#1E2024',
                border: '1px solid rgba(77, 77, 77, 0.3)',
                borderRadius: '22px',
                padding: '30px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid #353535',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Zap size={20} color="#60a5fa" />
              </div>

              <h4 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#fff', margin: 0 }}>
                {uc.title}
              </h4>

              <p style={{ color: '#C7C7C7', fontSize: '0.92rem', lineHeight: 1.65, margin: 0 }}>
                {uc.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <section style={{
        maxWidth: '960px',
        margin: '0 auto',
        padding: '60px 24px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Your Questions Answered
          </span>
          <h2 style={{
            fontSize: 'clamp(2rem, 3.5vw, 2.6rem)',
            fontWeight: 600,
            background: 'linear-gradient(90deg, #A2E3FA 0%, #BFBAFE 18.47%, #D7CFC9 38.94%, #BBD0DC 57.46%, #B7E5D3 72.64%, #83DBF9 86.56%, #72E0FF 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: '8px 0'
          }}>
            FAQs
          </h2>
          <p style={{ color: '#898989', fontSize: '0.95rem', margin: 0 }}>
            These are some of the common questions asked by our users
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {faqs.map((faq, i) => (
            <div
              key={i}
              style={{
                backgroundColor: 'rgba(26, 27, 30, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '14px',
                overflow: 'hidden',
                transition: 'border-color 0.2s'
              }}
            >
              <button
                type="button"
                onClick={() => toggleFaq(i)}
                style={{
                  width: '100%',
                  padding: '18px 24px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#fff',
                  fontSize: '1rem',
                  fontWeight: 600,
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px'
                }}
              >
                <span>{faq.question}</span>
                <ChevronDown size={18} style={{
                  color: '#60a5fa',
                  transform: activeFaq === i ? 'rotate(180deg)' : 'none',
                  transition: 'transform 0.2s ease',
                  flexShrink: 0
                }} />
              </button>

              {activeFaq === i && (
                <div style={{
                  padding: '0 24px 20px 24px',
                  color: '#9ca3af',
                  fontSize: '0.94rem',
                  lineHeight: 1.6
                }}>
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 8. SEO CATEGORY CLOUD & FINAL CTA */}
      <section style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '40px 24px 80px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '24px'
      }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#fff', margin: 0 }}>
          Explore Character Animation Capabilities
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', maxWidth: '850px' }}>
          {keywordTags.map((tag, i) => (
            <span
              key={i}
              style={{
                padding: '8px 16px',
                borderRadius: '100px',
                backgroundColor: '#1A1B1E',
                border: '1px solid #303031',
                color: '#e5e7eb',
                fontSize: '0.82rem',
                fontWeight: 600
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        <div style={{ marginTop: '20px' }}>
          <button
            type="button"
            onClick={handleCta}
            style={{
              padding: '16px 36px',
              backgroundColor: '#FFFFFF',
              color: '#1A1B1E',
              borderRadius: '12px',
              border: 'none',
              fontWeight: 700,
              fontSize: '1.05rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 8px 30px rgba(255,255,255,0.2)'
            }}
          >
            <span>Start Creating 2D Animations</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* 9. BOTTOM ATMOSPHERIC FOOTER GLOW (AutoDraft Official Asset) */}
      <div style={{ position: 'relative', height: '150px', width: '100%', overflow: 'hidden', pointerEvents: 'none' }}>
        <img
          src="/assets/landing/footer-glow.webp"
          alt="Footer glow effect background"
          loading="lazy"
          style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100%',
            maxWidth: '1440px',
            opacity: 0.8
          }}
        />
      </div>

    </div>
  );
}

