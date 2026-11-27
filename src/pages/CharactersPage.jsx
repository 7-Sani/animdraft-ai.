import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CHARACTERS_DATA,
  CHARACTER_CATEGORIES,
  CHARACTER_ACTIONS
} from '../data/charactersData';
import {
  AUTODRAFT_ANIMATIONS,
  getAutodraftAnimationThumbnail,
  getAnimationCategory,
  getAnimationTrackType,
  searchAnimationMatches,
  ANIMATION_CATEGORIES,
  ANIMATION_TRACK_TYPES
} from '../data/autodraftAnimations';
import { ALL_BACKGROUNDS, BACKGROUND_CATEGORIES, SOLID_BACKDROPS } from '../data/backgroundsData';
import { ALL_PROPS, PROPS_CATEGORIES } from '../data/propsData';
import AnimationCard, { getAnimationCategoryInfo } from '../components/studio/AnimationCard';
import SpineCanvasActor from '../components/studio/SpineCanvasActor';
import { isAnimalCharacter } from '../utils/spineConverter';
import { ANIMAL_ANIMATIONS } from '../data/animationSystem';
import {
  Users,
  Sparkles,
  Download,
  Copy,
  Check,
  Search,
  Layers,
  Play,
  Pause,
  Film,
  FlipHorizontal,
  Eye,
  Filter,
  X,
  FileCode,
  FileSpreadsheet,
  Palette,
  Shield,
  Crown,
  Smile,
  Compass,
  Ghost,
  BookOpen,
  Package
} from 'lucide-react';

const CATEGORY_ICONS = {
  'Village & Rural': Compass,
  'Royals & Warriors': Crown,
  'Law & Military': Shield,
  'Kids & Children': Smile,
  'Modern & Casual': Palette,
  'Horror & Mystery': Ghost,
  'Elders & Sages': BookOpen,
  'Animals': Film
};

const CATEGORY_COLORS = {
  'Village & Rural': '#10b981',
  'Royals & Warriors': '#f59e0b',
  'Law & Military': '#3b82f6',
  'Kids & Children': '#ec4899',
  'Modern & Casual': '#8b5cf6',
  'Horror & Mystery': '#ef4444',
  'Elders & Sages': '#eab308',
  'Animals': '#06b6d4'
};

export default function CharactersPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useAuth();

  // Primary Library Tab: 'characters' | 'animations' | 'props' | 'backgrounds'
  const getInitialTab = () => {
    const tab = searchParams.get('tab');
    if (tab && ['characters', 'animations', 'props', 'backgrounds'].includes(tab)) return tab;
    if (location.pathname.includes('background')) return 'backgrounds';
    if (location.pathname.includes('prop')) return 'props';
    if (location.pathname.includes('animat')) return 'animations';
    return 'characters';
  };

  const [activeLibraryTab, setActiveLibraryTab] = useState(getInitialTab);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['characters', 'animations', 'props', 'backgrounds'].includes(tab) && tab !== activeLibraryTab) {
      setActiveLibraryTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (newTab) => {
    setActiveLibraryTab(newTab);
    setSearchParams({ tab: newTab });
  };

  // 1. Character Roster State
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [preferredAngle, setPreferredAngle] = useState('side'); // 'side' or 'front'
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  // Character Modal Live Animation Testing State
  const [modalActiveAnim, setModalActiveAnim] = useState('Walk');
  const [modalIsPlaying, setModalIsPlaying] = useState(true);
  const [modalSpeed, setModalSpeed] = useState(1.0);
  const [modalAngle, setModalAngle] = useState('side');
  const [modalFlipped, setModalFlipped] = useState(false);

  // 2. Built-in Animation Library State
  const [activeAnimCategory, setActiveAnimCategory] = useState('All');
  const [activeTrackType, setActiveTrackType] = useState('all');
  const [animSearchQuery, setAnimSearchQuery] = useState('');
  const [animPoseAngle, setAnimPoseAngle] = useState('front');
  const [selectedAnim, setSelectedAnim] = useState('Walk');
  const [testCharForAnim, setTestCharForAnim] = useState(CHARACTERS_DATA[0]);
  const [isAnimStagePlaying, setIsAnimStagePlaying] = useState(true);
  const [animStageSpeed, setAnimStageSpeed] = useState(1.0);
  const [isAnimStageFlipped, setIsAnimStageFlipped] = useState(false);
  const [animStageMode, setAnimStageMode] = useState('auto'); // 'auto' | 'gif' | 'mesh'

  // Procedural Skeletal Simulation Motion Helper
  const getProceduralMotion = (animName, isPlaying, speed = 1.0) => {
    if (!isPlaying) return { animation: 'none' };
    const n = (animName || '').toLowerCase();
    const speedSec = (1.0 / speed).toFixed(2);

    if (['walk', 'step', 'jump', 'stairs', 'crawl', 'toe'].some(k => n.includes(k))) {
      return { animation: `stageWalkMotion ${speedSec}s ease-in-out infinite alternate` };
    }
    if (['run', 'hurry', 'sprint'].some(k => n.includes(k))) {
      return { animation: `stageRunMotion ${(speedSec * 0.65).toFixed(2)}s ease-in-out infinite alternate` };
    }
    if (['talk', 'lipsing', 'speech', 'shout', 'sing', 'learn', 'point', 'whisper'].some(k => n.includes(k))) {
      return { animation: `stageTalkMotion ${(speedSec * 0.75).toFixed(2)}s ease-in-out infinite alternate` };
    }
    if (['dance', 'clap', 'cheer', 'celebrat', 'party', 'carefree', 'groove'].some(k => n.includes(k))) {
      return { animation: `stageDanceMotion ${speedSec}s ease-in-out infinite alternate` };
    }
    if (['fight', 'fire', 'ak_47', 'punch', 'kick', 'attack', 'sword', 'gun', 'hit', 'shield', 'beaten'].some(k => n.includes(k))) {
      return { animation: `stageCombatMotion ${(speedSec * 0.8).toFixed(2)}s cubic-bezier(0.36, 0.07, 0.19, 0.97) infinite alternate` };
    }
    if (['angry', 'happy', 'sad', 'cry', 'laugh', 'depressed', 'bored', 'shock', 'fear', 'confused'].some(k => n.includes(k))) {
      return { animation: `stageEmotionMotion ${speedSec}s ease-in-out infinite alternate` };
    }
    return { animation: `stageBreatheMotion ${(speedSec * 1.5).toFixed(2)}s ease-in-out infinite alternate` };
  };

  const MODAL_ANIM_PRESETS = [
    { id: 'Idle', label: 'Idle Breathing', icon: '🧘' },
    { id: 'Walk', label: 'Walking Loop', icon: '🚶' },
    { id: 'Toe_Run', label: 'Running Sprint', icon: '🏃' },
    { id: 'Talk_Learn', label: 'Talking & LipSync', icon: '🗣️' },
    { id: 'Dance2', label: 'Dance Groove', icon: '💃' },
    { id: 'Ak_47_Fire', label: 'Combat Action', icon: '⚔️' },
    { id: 'Angry', label: 'Angry Expression', icon: '😡' },
    { id: 'Cheering', label: 'Celebrate / Cheer', icon: '🎉' },
    { id: 'Bye_Bye', label: 'Wave Bye', icon: '👋' }
  ];

  // 3. Scenic Backgrounds State
  const [activeBgCategory, setActiveBgCategory] = useState('All');
  const [bgSearchQuery, setBgSearchQuery] = useState('');
  const [selectedBgModal, setSelectedBgModal] = useState(null);

  // 4. Official Props & Accessories State (240 Items)
  const [activePropCategory, setActivePropCategory] = useState('All');
  const [propSearchQuery, setPropSearchQuery] = useState('');
  const [selectedPropModal, setSelectedPropModal] = useState(null);

  // Filtered characters list
  const filteredCharacters = useMemo(() => {
    let list = CHARACTERS_DATA.filter(c => !c.isFront); // Default to base unique characters

    if (activeCategory !== 'All') {
      list = list.filter(c => c.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => 
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    return list;
  }, [activeCategory, searchQuery]);

  // Animation categories and track counts
  const animCategoryCounts = useMemo(() => {
    const counts = { All: AUTODRAFT_ANIMATIONS.length };
    ANIMATION_CATEGORIES.forEach(c => {
      if (c !== 'All') {
        counts[c] = AUTODRAFT_ANIMATIONS.filter(a => getAnimationCategory(a) === c).length;
      }
    });
    return counts;
  }, []);

  const animTrackCounts = useMemo(() => {
    const counts = { all: AUTODRAFT_ANIMATIONS.length };
    ANIMATION_TRACK_TYPES.forEach(t => {
      if (t.id !== 'all') {
        counts[t.id] = AUTODRAFT_ANIMATIONS.filter(a => getAnimationTrackType(a) === t.id).length;
      }
    });
    return counts;
  }, []);

  const filteredAnimations = useMemo(() => {
    const isAnimalTest = isAnimalCharacter(testCharForAnim);
    let list = isAnimalTest ? ANIMAL_ANIMATIONS.map(a => a.id) : AUTODRAFT_ANIMATIONS;

    if (!isAnimalTest) {
      // 1. Filter by category
      if (activeAnimCategory !== 'All') {
        list = list.filter(anim => getAnimationCategory(anim) === activeAnimCategory);
      }

      // 2. Filter by track type (Full Body, Hand Part, Leg Part, Expression)
      if (activeTrackType !== 'all') {
        list = list.filter(anim => getAnimationTrackType(anim) === activeTrackType);
      }
    }

    // 3. Search query with official AutoDraft tags dictionary
    if (animSearchQuery.trim()) {
      list = list.filter(anim => searchAnimationMatches(anim, animSearchQuery));
    }

    return list;
  }, [testCharForAnim, activeAnimCategory, activeTrackType, animSearchQuery]);

  // Background category counts
  const bgCategoryCounts = useMemo(() => {
    const counts = { 'All': ALL_BACKGROUNDS.length, 'Chroma & Solid Colors': SOLID_BACKDROPS.length };
    BACKGROUND_CATEGORIES.forEach(c => {
      if (c !== 'All') {
        counts[c] = ALL_BACKGROUNDS.filter(b => b.category === c).length;
      }
    });
    return counts;
  }, []);

  // Filtered backgrounds
  const filteredBackgrounds = useMemo(() => {
    let list = ALL_BACKGROUNDS;
    if (activeBgCategory !== 'All' && activeBgCategory !== 'Chroma & Solid Colors') {
      list = list.filter(b => b.category === activeBgCategory);
    }
    if (bgSearchQuery.trim()) {
      const q = bgSearchQuery.toLowerCase();
      list = list.filter(b => 
        b.title.toLowerCase().includes(q) || 
        b.category.toLowerCase().includes(q) ||
        (b.genre && b.genre.toLowerCase().includes(q))
      );
    }
    return list;
  }, [activeBgCategory, bgSearchQuery]);

  // Filtered official props (240 Items)
  const filteredProps = useMemo(() => {
    let list = ALL_PROPS;
    if (activePropCategory !== 'All') {
      list = list.filter(p => p.category === activePropCategory);
    }
    if (propSearchQuery.trim()) {
      const q = propSearchQuery.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.id.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [activePropCategory, propSearchQuery]);

  // Export full category-wise dataset as JSON file
  const handleExportJSON = () => {
    const dataset = {
      title: "AnimDraft AI Official Characters Dataset",
      source: "https://animdraft.ai/",
      exportedAt: new Date().toISOString(),
      totalCharacters: CHARACTERS_DATA.length,
      categoryCounts: Object.fromEntries(
        Object.entries(CHARACTER_CATEGORIES).map(([cat, chars]) => [cat, chars.length])
      ),
      categories: CHARACTER_CATEGORIES,
      allCharacters: CHARACTERS_DATA,
      supportedActions: CHARACTER_ACTIONS
    };

    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `animdraft_characters_by_category_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Exported complete Characters JSON Dataset!', 'success');
  };

  // Export full dataset as CSV file
  const handleExportCSV = () => {
    const headers = ["ID", "Name", "Category", "Tags", "Avatar URL", "Front Avatar URL", "Spine Atlas", "Spine JSON", "Spine WebP"];
    const rows = CHARACTERS_DATA.filter(c => !c.isFront).map(c => [
      `"${c.id}"`,
      `"${c.name.replace(/"/g, '""')}"`,
      `"${c.category}"`,
      `"${c.tags.join(', ')}"`,
      `"${c.avatar}"`,
      `"${c.frontAvatar}"`,
      `"${c.spineAtlas}"`,
      `"${c.spineJson}"`,
      `"${c.spineWebp}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `animdraft_characters_catalog_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Exported Characters CSV Catalog!', 'success');
  };

  // Copy JSON payload directly to clipboard
  const handleCopyJSON = () => {
    const dataset = {
      categories: CHARACTER_CATEGORIES,
      characters: CHARACTERS_DATA
    };
    navigator.clipboard.writeText(JSON.stringify(dataset, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
    showToast('Characters JSON copied to clipboard!', 'success');
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0B0C0E',
      color: '#fff',
      fontFamily: "'Satoshi', Inter, -apple-system, sans-serif"
    }}>
      {/* Dynamic Keyframes for Live Procedural Skeletal Simulation */}
      <style>{`
        @keyframes stageBreatheMotion {
          0% { transform: translateY(0px) scale(1, 1); }
          100% { transform: translateY(-6px) scale(1.02, 1.025); }
        }
        @keyframes stageWalkMotion {
          0% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-14px) rotate(0deg); }
          100% { transform: translateY(0px) rotate(2deg); }
        }
        @keyframes stageRunMotion {
          0% { transform: translateY(4px) rotate(-4deg); }
          50% { transform: translateY(-20px) rotate(1deg); }
          100% { transform: translateY(4px) rotate(4deg); }
        }
        @keyframes stageTalkMotion {
          0% { transform: translateY(0px) scale(1, 1) rotate(0deg); }
          50% { transform: translateY(-4px) scale(1.02, 1.01) rotate(-1.5deg); }
          100% { transform: translateY(-2px) scale(1.01, 1.02) rotate(1.5deg); }
        }
        @keyframes stageDanceMotion {
          0% { transform: translateY(0px) rotate(-4deg) scale(1, 1); }
          50% { transform: translateY(-14px) rotate(0deg) scale(1.05, 0.96); }
          100% { transform: translateY(0px) rotate(4deg) scale(0.98, 1.04); }
        }
        @keyframes stageCombatMotion {
          0% { transform: translateY(0px) translateX(0px) rotate(0deg); }
          30% { transform: translateY(-8px) translateX(-6px) rotate(-3deg); }
          70% { transform: translateY(2px) translateX(12px) rotate(3deg); }
          100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
        }
        @keyframes stageEmotionMotion {
          0% { transform: translateY(0px) scale(1, 1); }
          50% { transform: translateY(-6px) scale(1.03, 1.03) rotate(-1.5deg); }
          100% { transform: translateY(0px) scale(1, 1) rotate(1.5deg); }
        }
      `}</style>
      
      {/* 1. HERO HEADER */}
      <section style={{
        position: 'relative',
        padding: '80px 24px 48px',
        maxWidth: '1280px',
        margin: '0 auto',
        textAlign: 'center'
      }}>
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '600px',
          height: '240px',
          background: 'radial-gradient(circle, rgba(66, 133, 244, 0.15) 0%, transparent 70%)',
          filter: 'blur(50px)',
          pointerEvents: 'none'
        }} />

        {/* Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          borderRadius: '20px',
          backgroundColor: 'rgba(66, 133, 244, 0.12)',
          border: '1px solid rgba(66, 133, 244, 0.25)',
          color: '#60a5fa',
          fontSize: '0.813rem',
          fontWeight: 700,
          marginBottom: '20px'
        }}>
          <Sparkles size={14} />
          <span>AnimDraft Official Characters Catalog</span>
        </div>

        <h1 style={{
          fontSize: 'clamp(2.2rem, 4vw, 3.5rem)',
          fontWeight: 900,
          letterSpacing: '-0.03em',
          lineHeight: '1.15',
          margin: '0 0 16px 0',
          background: 'linear-gradient(180deg, #FFFFFF 0%, rgba(255, 255, 255, 0.75) 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          AI Character Library &amp; Rigging Toolkit
        </h1>

        <p style={{
          color: 'rgba(255, 255, 255, 0.6)',
          fontSize: '1.1rem',
          maxWidth: '680px',
          margin: '0 auto 32px',
          lineHeight: '1.6'
        }}>
          Explore {CHARACTERS_DATA.filter(c => !c.isFront).length} 2D Spine-rigged cartoon characters across {Object.keys(CHARACTER_CATEGORIES).length} curated categories with consistent facial identities, multi-angle turnarounds, and animated actions.
        </p>

        {/* Export & Action Buttons */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px'
        }}>
          <button
            type="button"
            onClick={handleExportJSON}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              borderRadius: '12px',
              backgroundColor: '#4285F4',
              color: '#fff',
              border: 'none',
              fontSize: '0.9rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(66, 133, 244, 0.35)',
              transition: 'all 0.2s'
            }}
          >
            <FileCode size={16} />
            <span>Export Dataset (JSON)</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              borderRadius: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#fff',
              fontSize: '0.9rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <FileSpreadsheet size={16} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleCopyJSON}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#fff',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {copiedJson ? <Check size={16} color="#4ade80" /> : <Copy size={16} />}
            <span>{copiedJson ? 'Copied JSON!' : 'Copy JSON'}</span>
          </button>

          <Link
            to="/studio?mode=timeline"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              borderRadius: '12px',
              backgroundColor: 'rgba(66, 133, 244, 0.15)',
              border: '1px solid rgba(66, 133, 244, 0.3)',
              color: '#60a5fa',
              fontSize: '0.9rem',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            <Layers size={16} />
            <span>Open in 2D Studio</span>
          </Link>
        </div>

        {/* Stats Strip */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '32px',
          marginTop: '40px',
          paddingTop: '24px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fff' }}>{CHARACTERS_DATA.filter(c => !c.isFront).length}</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 600 }}>Total Models</div>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'rgba(255,255,255,0.08)' }} />
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#60a5fa' }}>{AUTODRAFT_ANIMATIONS.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 600 }}>Animations</div>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'rgba(255,255,255,0.08)' }} />
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#ec4899' }}>{ALL_PROPS.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 600 }}>Official Props</div>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'rgba(255,255,255,0.08)' }} />
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#fbbf24' }}>{ALL_BACKGROUNDS.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 600 }}>HD Backdrops</div>
          </div>
        </div>
      </section>

      {/* PRIMARY LIBRARY NAVIGATION TABS */}
      <section style={{ maxWidth: '1280px', margin: '0 auto 28px', padding: '0 24px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '12px',
          padding: '6px',
          backgroundColor: '#111215',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          width: 'fit-content',
          margin: '0 auto',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)',
          flexWrap: 'wrap'
        }}>
          <button
            type="button"
            onClick={() => handleTabChange('characters')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 22px',
              borderRadius: '12px',
              border: activeLibraryTab === 'characters' ? '1px solid #4285F4' : 'none',
              backgroundColor: activeLibraryTab === 'characters' ? '#4285F4' : 'transparent',
              color: activeLibraryTab === 'characters' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.875rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
          >
            <Users size={16} />
            <span>Characters ({CHARACTERS_DATA.filter(c => !c.isFront).length})</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('animations')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 22px',
              borderRadius: '12px',
              border: activeLibraryTab === 'animations' ? '1px solid #4285F4' : 'none',
              backgroundColor: activeLibraryTab === 'animations' ? '#4285F4' : 'transparent',
              color: activeLibraryTab === 'animations' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.875rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
          >
            <Film size={16} />
            <span>Built-in Animations ({AUTODRAFT_ANIMATIONS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('props')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 22px',
              borderRadius: '12px',
              border: activeLibraryTab === 'props' ? '1px solid #4285F4' : 'none',
              backgroundColor: activeLibraryTab === 'props' ? '#4285F4' : 'transparent',
              color: activeLibraryTab === 'props' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.875rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
          >
            <Package size={16} />
            <span>Official Props ({ALL_PROPS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('backgrounds')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 22px',
              borderRadius: '12px',
              border: activeLibraryTab === 'backgrounds' ? '1px solid #4285F4' : 'none',
              backgroundColor: activeLibraryTab === 'backgrounds' ? '#4285F4' : 'transparent',
              color: activeLibraryTab === 'backgrounds' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.875rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s'
            }}
          >
            <Palette size={16} />
            <span>Scenic Backgrounds ({ALL_BACKGROUNDS.length})</span>
          </button>
        </div>
      </section>

      {/* VIEW 1: CHARACTERS CATALOG */}
      {activeLibraryTab === 'characters' && (
        <>
        <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px 32px' }}>
        
        {/* Category Pills */}
        <div style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          paddingBottom: '12px',
          scrollbarWidth: 'none'
        }}>
          <button
            type="button"
            onClick={() => setActiveCategory('All')}
            style={{
              padding: '8px 18px',
              borderRadius: '24px',
              border: activeCategory === 'All' ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
              backgroundColor: activeCategory === 'All' ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
              color: activeCategory === 'All' ? '#fff' : 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.813rem',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              transition: 'all 0.15s'
            }}
          >
            All Characters ({CHARACTERS_DATA.filter(c => !c.isFront).length})
          </button>

          {Object.entries(CHARACTER_CATEGORIES).map(([catName, chars]) => {
            const Icon = CATEGORY_ICONS[catName] || Users;
            const isSelected = activeCategory === catName;
            const color = CATEGORY_COLORS[catName] || '#4285F4';

            return (
              <button
                key={catName}
                type="button"
                onClick={() => setActiveCategory(catName)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 18px',
                  borderRadius: '24px',
                  border: isSelected ? `1px solid ${color}` : '1px solid rgba(255, 255, 255, 0.08)',
                  backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                  color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                  fontSize: '0.813rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  transition: 'all 0.15s'
                }}
              >
                <Icon size={14} color={color} />
                <span>{catName}</span>
                <span style={{
                  fontSize: '0.7rem',
                  padding: '1px 6px',
                  borderRadius: '10px',
                  backgroundColor: isSelected ? color : 'rgba(255,255,255,0.08)',
                  color: '#fff'
                }}>
                  {chars.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Angle Toggle Bar */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginTop: '16px',
          padding: '14px 16px',
          backgroundColor: '#111215',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          {/* Search Input */}
          <div style={{
            position: 'relative',
            flex: '1 1 220px',
            minWidth: 'min(220px, 100%)',
            maxWidth: '460px'
          }}>
            <Search size={16} color="rgba(255, 255, 255, 0.4)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, tag (e.g. Deepak, King, Kisaan, Police, Tiger)..."
              style={{
                width: '100%',
                padding: '10px 14px 10px 40px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#fff',
                fontSize: '0.85rem',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Angle Switcher (Front vs Side 3/4) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
              Turnaround View:
            </span>
            <div style={{
              display: 'flex',
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '2px'
            }}>
              <button
                type="button"
                onClick={() => setPreferredAngle('side')}
                style={{
                  padding: '4px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: preferredAngle === 'side' ? '#4285F4' : 'transparent',
                  color: '#fff'
                }}
              >
                Side (3/4)
              </button>
              <button
                type="button"
                onClick={() => setPreferredAngle('front')}
                style={{
                  padding: '4px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: preferredAngle === 'front' ? '#4285F4' : 'transparent',
                  color: '#fff'
                }}
              >
                Front View
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CHARACTERS GRID */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px 80px' }}>
        <div className="atd-characters-grid">
          {filteredCharacters.map((char) => {
            const avatarUrl = preferredAngle === 'front' ? char.frontAvatar : char.avatar;
            const categoryColor = CATEGORY_COLORS[char.category] || '#4285F4';

            return (
              <div
                key={char.id}
                style={{
                  backgroundColor: '#131516',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s, border-color 0.2s',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                }}
              >
                {/* Image Stage Frame */}
                <div 
                  onClick={() => setSelectedCharacter(char)}
                  style={{
                    position: 'relative',
                    aspectRatio: '1/1',
                    padding: '36px 8px 8px',
                    boxSizing: 'border-box',
                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    backgroundImage: 'radial-gradient(circle at 50% 60%, rgba(255, 255, 255, 0.04) 0%, transparent 70%)'
                  }}
                >
                  <img
                    src={avatarUrl}
                    alt={char.name}
                    loading="lazy"
                    onError={(e) => {
                      // Fallback to front or side if error
                      if (e.target.src !== char.sideAvatar) {
                        e.target.src = char.sideAvatar;
                      }
                    }}
                    style={{
                      height: '100%',
                      maxHeight: '100%',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.4))',
                      transition: 'transform 0.2s'
                    }}
                  />

                  {/* Category Pill Tag */}
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    maxWidth: 'calc(100% - 82px)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    padding: '3px 7px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    border: `1px solid ${categoryColor}`,
                    color: categoryColor,
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    backdropFilter: 'blur(4px)'
                  }}>
                    {char.category}
                  </div>

                  {/* Rigged Badge */}
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    padding: '3px 6px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(66, 133, 244, 0.2)',
                    color: '#60a5fa',
                    fontSize: '0.6rem',
                    fontWeight: 800,
                    letterSpacing: '0.02em',
                    whiteSpace: 'nowrap'
                  }}>
                    SPINE 2D
                  </div>
                </div>

                {/* Card Content */}
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                  <div>
                    <h3 style={{
                      fontSize: '0.95rem',
                      fontWeight: 800,
                      margin: '0 0 4px 0',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {char.name}
                    </h3>
                    <span style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.4)', fontFamily: 'monospace' }}>
                      ID: {char.id}
                    </span>
                  </div>

                  {/* Tags */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', minHeight: '44px' }}>
                    {char.tags.slice(0, 4).map(tag => (
                      <span
                        key={tag}
                        style={{
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: 'rgba(255, 255, 255, 0.04)',
                          color: 'rgba(255, 255, 255, 0.6)',
                          fontSize: '0.65rem'
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '6px', marginTop: 'auto', paddingTop: '8px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCharacter(char);
                        setModalActiveAnim('Walk');
                        setModalIsPlaying(true);
                      }}
                      style={{
                        flex: 1.2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                        padding: '8px 0',
                        borderRadius: '8px',
                        backgroundColor: '#4285F4',
                        color: '#fff',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(66, 133, 244, 0.35)'
                      }}
                    >
                      <Play size={12} fill="#fff" />
                      <span>Preview Motions</span>
                    </button>

                    <Link
                      to={`/studio?character=${char.id}&mode=timeline`}
                      title="Open Character in 2D Studio"
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        color: '#fff',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Layers size={13} />
                    </Link>

                    <Link
                      to={`/character-playground?character=${char.id}`}
                      title="Open in Character Playground"
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        color: '#ec4899',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Sparkles size={13} />
                    </Link>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {filteredCharacters.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '80px 24px',
            backgroundColor: '#111215',
            borderRadius: '20px',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <Users size={48} color="rgba(255, 255, 255, 0.2)" />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '16px 0 8px 0' }}>No characters found</h3>
            <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.9rem', maxWidth: '420px', margin: '0 auto 20px' }}>
              We couldn't find any characters matching "{searchQuery}". Try selecting another category or clearing your search.
            </p>
            <button
              type="button"
              onClick={() => { setSearchQuery(''); setActiveCategory('All'); }}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: '#4285F4',
                color: '#fff',
                border: 'none',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
      </>
      )}

      {/* VIEW 2: BUILT-IN ANIMATION LIBRARY (394 Official Motions) */}
      {activeLibraryTab === 'animations' && (
        <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px 48px' }}>
          
          {/* Header & Category Pills (with dynamic animation counts) */}
          <div style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            paddingBottom: '12px',
            scrollbarWidth: 'none'
          }}>
            {ANIMATION_CATEGORIES.map((catName) => {
              const isSelected = activeAnimCategory === catName;
              const count = animCategoryCounts[catName] || 0;
              return (
                <button
                  key={catName}
                  type="button"
                  onClick={() => setActiveAnimCategory(catName)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 18px',
                    borderRadius: '24px',
                    border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                    backgroundColor: isSelected ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                    color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.813rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    transition: 'all 0.15s'
                  }}
                >
                  <span>{catName}</span>
                  <span style={{
                    fontSize: '0.68rem',
                    padding: '1px 6px',
                    borderRadius: '10px',
                    backgroundColor: isSelected ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)',
                    color: '#fff'
                  }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Track Filter Pills (AutoDraft Multi-Track Layering System) */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            paddingBottom: '6px',
            scrollbarWidth: 'none'
          }}>
            <span style={{
              fontSize: '0.72rem',
              color: 'rgba(255,255,255,0.4)',
              fontWeight: 700,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              marginRight: '4px'
            }}>
              Track Layers:
            </span>
            {ANIMATION_TRACK_TYPES.map((track) => {
              const isSelected = activeTrackType === track.id;
              const count = animTrackCounts[track.id] || 0;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setActiveTrackType(track.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 12px',
                    borderRadius: '16px',
                    border: isSelected ? '1px solid #60a5fa' : '1px solid rgba(255, 255, 255, 0.06)',
                    backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.02)',
                    color: isSelected ? '#93c5fd' : 'rgba(255, 255, 255, 0.6)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    transition: 'all 0.15s'
                  }}
                >
                  <span>{track.label.split(' (')[0]}</span>
                  <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search, Angle & Test Character Selection Bar */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            marginTop: '16px',
            padding: '14px 16px',
            backgroundColor: '#111215',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            {/* Search Input */}
            <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 'min(220px, 100%)', maxWidth: '420px' }}>
              <Search size={16} color="rgba(255, 255, 255, 0.4)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={animSearchQuery}
                onChange={(e) => setAnimSearchQuery(e.target.value)}
                placeholder="Search 394 official animations (e.g. Walking, Talking, Dance, Ak 47, Angry)..."
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 40px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Angle Switcher */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                Motion Angle:
              </span>
              <div style={{
                display: 'flex',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '8px',
                padding: '2px'
              }}>
                {[
                  { id: 'front', label: 'Front' },
                  { id: 'front-side', label: '3/4 Front' },
                  { id: 'side', label: 'Side' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAnimPoseAngle(item.id)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: animPoseAngle === item.id ? '#4285F4' : 'transparent',
                      color: animPoseAngle === item.id ? '#fff' : 'rgba(255, 255, 255, 0.6)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s'
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Test Actor Quick Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', maxWidth: '100%' }}>
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                Test Actor:
              </span>
              <select
                value={testCharForAnim?.id || 'deepak'}
                onChange={(e) => {
                  const c = CHARACTERS_DATA.find(x => x.id === e.target.value);
                  if (c) setTestCharForAnim(c);
                }}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#fff',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  outline: 'none',
                  cursor: 'pointer',
                  maxWidth: '100%'
                }}
              >
                {CHARACTERS_DATA.filter(c => !c.isFront).slice(0, 30).map(c => (
                  <option key={c.id} value={c.id} style={{ backgroundColor: '#111215', color: '#fff' }}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* FEATURED INTERACTIVE LIVE ANIMATION STAGE (1:1 with AutoDraft Spine Preview Stage) */}
          {selectedAnim && (() => {
            const stageCatInfo = getAnimationCategoryInfo(selectedAnim);
            const StageCatIcon = stageCatInfo.Icon;
            const animGifUrl = getAutodraftAnimationThumbnail(selectedAnim, animPoseAngle, true);
            const shouldUseGif = animStageMode === 'gif' && Boolean(animGifUrl);
            const actorAvatar = animPoseAngle === 'front' 
              ? (testCharForAnim?.frontAvatar || testCharForAnim?.avatar) 
              : (testCharForAnim?.avatar || testCharForAnim?.sideAvatar);
            const stageDisplayImage = shouldUseGif ? animGifUrl : actorAvatar;

            return (
              <div style={{
                marginTop: '20px',
                borderRadius: '24px',
                backgroundColor: '#111215',
                border: '1px solid rgba(66, 133, 244, 0.35)',
                overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7)',
                display: 'flex',
                flexDirection: 'column'
              }}>
                {/* Stage Top Bar */}
                <div style={{
                  padding: '14px 20px',
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  {/* Left: Motion Name & Category Badge */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', minWidth: 0 }}>
                    <div style={{
                      padding: '5px 12px',
                      borderRadius: '8px',
                      backgroundColor: stageCatInfo.bg,
                      border: `1px solid ${stageCatInfo.color}44`,
                      color: stageCatInfo.color,
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <StageCatIcon size={13} />
                      <span>{stageCatInfo.category.toUpperCase()}</span>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#fff', wordBreak: 'break-word' }}>
                        {String(selectedAnim || 'Idle').replace(/_/g, ' ')}
                      </h2>
                      <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', fontFamily: 'monospace', display: 'block' }}>
                        Spine Track: 0 • AnimDraft Official Motion Clip • Testing on {testCharForAnim?.name || 'Deepak'}
                      </span>
                    </div>
                  </div>

                  {/* Right: Quick Action CTAs */}
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <Link
                      to={`/character-playground?character=${testCharForAnim?.id || 'deepak'}&anim=${selectedAnim}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 14px',
                        borderRadius: '10px',
                        backgroundColor: 'rgba(255, 255, 255, 0.06)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        color: '#fff',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <Sparkles size={14} color="#ec4899" />
                      <span>Character Playground</span>
                    </Link>

                    <Link
                      to={`/studio?character=${testCharForAnim?.id || 'deepak'}&anim=${selectedAnim}&mode=timeline`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '10px',
                        backgroundColor: '#4285F4',
                        color: '#fff',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 4px 16px rgba(66, 133, 244, 0.4)'
                      }}
                    >
                      <Layers size={14} />
                      <span>Open in 2D Studio</span>
                    </Link>
                  </div>
                </div>

                {/* Main Stage Canvas Viewport */}
                <div style={{
                  position: 'relative',
                  height: 'clamp(240px, 44vh, 360px)',
                  backgroundColor: '#07080a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  backgroundImage: 'radial-gradient(circle at 50% 60%, rgba(66, 133, 244, 0.12) 0%, transparent 65%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
                  backgroundSize: '100% 100%, 30px 30px, 30px 30px'
                }}>
                  {/* Stage Floor Spotlight Shadow */}
                  <div style={{
                    position: 'absolute',
                    bottom: '30px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '240px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(0, 0, 0, 0.75)',
                    filter: 'blur(12px)',
                    pointerEvents: 'none'
                  }} />

                  {/* The Live Animated Character (Spine 2D WebGL or GIF toggle) */}
                  {shouldUseGif ? (
                    <img
                      key={`${selectedAnim}-${animPoseAngle}-${animStageMode}-${testCharForAnim?.id}`}
                      src={stageDisplayImage}
                      alt={testCharForAnim?.name || 'Character'}
                      style={{
                        height: '240px',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 16px 32px rgba(0,0,0,0.6))',
                        transform: `${isAnimStageFlipped ? 'scaleX(-1)' : 'scaleX(1)'}`,
                        transition: 'filter 0.2s'
                      }}
                      onError={(e) => {
                        e.target.src = testCharForAnim?.sideAvatar || testCharForAnim?.avatar || '/assets/characters/deepak/three-quarter-front/Idle.png';
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        transform: isAnimStageFlipped ? 'scaleX(-1)' : 'scaleX(1)',
                        transformOrigin: 'bottom center',
                        filter: 'drop-shadow(0 16px 32px rgba(0,0,0,0.6))'
                      }}
                    >
                      <SpineCanvasActor
                        character={testCharForAnim || CHARACTERS_DATA[0]}
                        animation={selectedAnim}
                        angle={animPoseAngle}
                        isPlaying={isAnimStagePlaying}
                        playbackSpeed={animStageSpeed}
                        height={240}
                      />
                    </div>
                  )}

                  {/* Stage Status Watermark */}
                  <div style={{
                    position: 'absolute',
                    top: '14px',
                    left: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      borderRadius: '20px',
                      backgroundColor: 'rgba(0, 0, 0, 0.6)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      backdropFilter: 'blur(8px)',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      color: isAnimStagePlaying ? '#4ade80' : 'rgba(255,255,255,0.5)'
                    }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: isAnimStagePlaying ? '#4ade80' : 'rgba(255,255,255,0.3)',
                        boxShadow: isAnimStagePlaying ? '0 0 8px #4ade80' : 'none'
                      }} />
                      <span>{isAnimStagePlaying ? 'LIVE SKELETAL MOTION' : 'PAUSED'}</span>
                    </div>
                  </div>
                </div>

                {/* Stage Bottom Controls Bar */}
                <div style={{
                  padding: '12px 20px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px'
                }}>
                  {/* Left: Play/Pause & Speed */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setIsAnimStagePlaying(!isAnimStagePlaying)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '10px',
                        backgroundColor: isAnimStagePlaying ? '#4285F4' : 'rgba(255, 255, 255, 0.1)',
                        color: '#fff',
                        border: 'none',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      {isAnimStagePlaying ? <Pause size={14} /> : <Play size={14} />}
                      <span>{isAnimStagePlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    {/* Speed Selector */}
                    <div style={{
                      display: 'flex',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '8px',
                      padding: '2px'
                    }}>
                      {[0.5, 1.0, 2.0].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setAnimStageSpeed(spd)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: animStageSpeed === spd ? '#4285F4' : 'transparent',
                            color: animStageSpeed === spd ? '#fff' : 'rgba(255, 255, 255, 0.6)',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Center: Mode Toggle, Flip & Angle */}
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setAnimStageMode(m => m === 'gif' ? 'auto' : 'gif')}
                      title="Switch between Live Spine 2D Character Rig and Official Motion Action GIF"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        backgroundColor: animStageMode === 'gif' ? '#8b5cf6' : 'rgba(59, 130, 246, 0.25)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        color: '#fff',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <Film size={13} />
                      <span>{animStageMode === 'gif' ? 'Official GIF' : 'Spine 2D Rig'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsAnimStageFlipped(!isAnimStageFlipped)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        backgroundColor: isAnimStageFlipped ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        color: isAnimStageFlipped ? '#60a5fa' : '#fff',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <FlipHorizontal size={13} />
                      <span>Flip Horizontal</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAnimPoseAngle(animPoseAngle === 'front' ? 'side' : 'front')}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        color: '#fff',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      View: {animPoseAngle === 'front' ? 'Front' : 'Side (3/4)'}
                    </button>
                  </div>

                  {/* Right: Quick Actor Switcher */}
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', maxWidth: '100%' }}>
                    <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>
                      Active Actor:
                    </span>
                    <select
                      value={testCharForAnim?.id || 'deepak'}
                      onChange={(e) => {
                        const c = CHARACTERS_DATA.find(x => x.id === e.target.value);
                        if (c) setTestCharForAnim(c);
                      }}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        backgroundColor: '#16171b',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        color: '#fff',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        outline: 'none',
                        maxWidth: '100%'
                      }}
                    >
                      {CHARACTERS_DATA.filter(c => !c.isFront).map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.category})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 394 Official Animation Cards Grid */}
          <div className="atd-animations-grid">
            {filteredAnimations.map((anim) => {
              const isSelected = selectedAnim === anim;
              return (
                <AnimationCard
                  key={anim}
                  animation={anim}
                  character={testCharForAnim}
                  selectedAngle={animPoseAngle}
                  isSelected={isSelected}
                  onSelect={(a) => {
                    const title = typeof a === 'string' ? a : (a.id || a.name);
                    setSelectedAnim(title);
                    setIsAnimStagePlaying(true);
                  }}
                />
              );
            })}
          </div>

          {filteredAnimations.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '60px 24px',
              backgroundColor: '#111215',
              borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              marginTop: '20px'
            }}>
              <Film size={40} color="rgba(255,255,255,0.2)" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '14px 0 6px 0' }}>No animations found</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
                No animations matched "{animSearchQuery}". Try clearing search or choosing another category.
              </p>
            </div>
          )}
        </section>
      )}

      {/* VIEW 3: OFFICIAL PROPS & ACCESSORIES (240 Items) */}
      {activeLibraryTab === 'props' && (
        <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px 48px' }}>
          
          {/* Props Category Pills */}
          <div style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            paddingBottom: '12px',
            scrollbarWidth: 'none'
          }}>
            {PROPS_CATEGORIES.map((catName) => {
              const isSelected = activePropCategory === catName;
              return (
                <button
                  key={catName}
                  type="button"
                  onClick={() => setActivePropCategory(catName)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '24px',
                    border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                    backgroundColor: isSelected ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                    color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.813rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    transition: 'all 0.15s'
                  }}
                >
                  {catName}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginTop: '16px',
            padding: '14px 16px',
            backgroundColor: '#111215',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            flexWrap: 'wrap'
          }}>
            <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 'min(220px, 100%)', maxWidth: '480px' }}>
              <Search size={16} color="rgba(255, 255, 255, 0.4)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={propSearchQuery}
                onChange={(e) => setPropSearchQuery(e.target.value)}
                placeholder="Search 240 official weapons, tools, vehicles, and accessories..."
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 40px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              {propSearchQuery && (
                <button
                  type="button"
                  onClick={() => setPropSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.5)',
                    cursor: 'pointer'
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
              Showing {filteredProps.length} official props
            </div>
          </div>

          {/* Props Grid */}
          <div className="atd-props-grid">
            {filteredProps.map((prop) => (
              <div
                key={prop.id}
                style={{
                  backgroundColor: '#131516',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s, border-color 0.2s',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                }}
              >
                <div
                  onClick={() => setSelectedPropModal(prop)}
                  style={{
                    position: 'relative',
                    aspectRatio: '1',
                    cursor: 'pointer',
                    backgroundColor: '#0a0b0d',
                    backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.04) 0%, transparent 70%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px'
                  }}
                >
                  <img
                    src={prop.url}
                    alt={prop.name}
                    loading="lazy"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.5))'
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: 'rgba(255,255,255,0.8)',
                    fontSize: '0.62rem',
                    fontWeight: 700
                  }}>
                    {prop.category}
                  </div>
                </div>

                <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {prop.name}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontFamily: 'monospace' }}>
                      {prop.id}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedPropModal(prop)}
                      title="Inspect Prop"
                      style={{
                        padding: '6px 8px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.06)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        color: '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      <Eye size={13} />
                    </button>

                    <Link
                      to={`/studio?prop=${encodeURIComponent(prop.id)}&mode=timeline`}
                      style={{
                        flex: 1,
                        padding: '6px 10px',
                        borderRadius: '8px',
                        backgroundColor: '#4285F4',
                        color: '#fff',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        textAlign: 'center',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        boxShadow: '0 2px 8px rgba(66, 133, 244, 0.3)'
                      }}
                    >
                      <Layers size={12} />
                      <span>In Studio</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredProps.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              backgroundColor: '#111215',
              borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              marginTop: '20px'
            }}>
              <Package size={40} color="rgba(255,255,255,0.2)" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '14px 0 6px 0' }}>No props found</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
                No accessories matched "{propSearchQuery}". Try clearing search or choosing another category.
              </p>
            </div>
          )}
        </section>
      )}

      {/* VIEW 4: SCENIC BACKGROUNDS & NEURAL PLATES (412 Official Plates) */}
      {activeLibraryTab === 'backgrounds' && (
        <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px 48px' }}>
          
          {/* Background Category Pills */}
          <div style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            paddingBottom: '12px',
            scrollbarWidth: 'none'
          }}>
            {['All', 'Chroma & Solid Colors', ...BACKGROUND_CATEGORIES.filter(c => c !== 'All')].map((catName) => {
              const isSelected = activeBgCategory === catName;
              const count = bgCategoryCounts[catName] || 0;
              return (
                <button
                  key={catName}
                  type="button"
                  onClick={() => setActiveBgCategory(catName)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '24px',
                    border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                    backgroundColor: isSelected ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                    color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.813rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    transition: 'all 0.15s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span>{catName}</span>
                  <span style={{
                    padding: '1px 6px',
                    borderRadius: '10px',
                    fontSize: '0.68rem',
                    backgroundColor: isSelected ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)',
                    color: isSelected ? '#fff' : 'rgba(255,255,255,0.5)'
                  }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            marginTop: '16px',
            padding: '14px 16px',
            backgroundColor: '#111215',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 'min(220px, 100%)', maxWidth: '480px' }}>
              <Search size={16} color="rgba(255, 255, 255, 0.4)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={bgSearchQuery}
                onChange={(e) => setBgSearchQuery(e.target.value)}
                placeholder={`Search ${ALL_BACKGROUNDS.length} high-definition background plates...`}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 40px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
              Showing {filteredBackgrounds.length} high-definition environment plates
            </div>
          </div>

          {/* Chroma & Solid Colors Section */}
          {(activeBgCategory === 'All' || activeBgCategory === 'Chroma & Solid Colors') && (
            <div style={{ marginTop: '24px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#60a5fa', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Palette size={16} />
                <span>Chroma Keys &amp; Studio Backdrop Presets</span>
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
                {SOLID_BACKDROPS.map((bd, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      navigate(`/studio?bg=${encodeURIComponent(bd.value)}&mode=timeline`);
                    }}
                    style={{
                      height: '70px',
                      borderRadius: '12px',
                      background: bd.preview,
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      padding: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      cursor: 'pointer',
                      transition: 'transform 0.15s, box-shadow 0.15s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: bd.value === '#ffffff' ? '#000' : '#fff',
                      backgroundColor: 'rgba(0,0,0,0.45)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      width: 'fit-content'
                    }}>
                      {bd.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 228 Background Plates Grid */}
          {activeBgCategory !== 'Chroma & Solid Colors' && (
            <div className="atd-backgrounds-grid">
              {filteredBackgrounds.map((bg) => (
                <div
                  key={bg.id}
                  style={{
                    backgroundColor: '#131516',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s, border-color 0.2s',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  }}
                >
                  <div
                    onClick={() => setSelectedBgModal(bg)}
                    style={{
                      position: 'relative',
                      aspectRatio: '16/9',
                      cursor: 'pointer',
                      backgroundColor: '#000',
                      overflow: 'hidden'
                    }}
                  >
                    <img
                      src={bg.url}
                      alt={bg.title}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(0, 0, 0, 0.7)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#fff',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      backdropFilter: 'blur(4px)'
                    }}>
                      {bg.category}
                    </div>
                  </div>

                  <div style={{ padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
                        {bg.title}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>
                        {bg.genre || 'Environment Plate'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedBgModal(bg)}
                        title="View Full Resolution"
                        style={{
                          padding: '6px 10px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(255, 255, 255, 0.06)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#fff',
                          cursor: 'pointer'
                        }}
                      >
                        <Eye size={13} />
                      </button>

                      <Link
                        to={`/studio?bg=${encodeURIComponent(bg.url)}&mode=timeline`}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#4285F4',
                          color: '#fff',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textDecoration: 'none',
                          boxShadow: '0 2px 8px rgba(66, 133, 244, 0.3)'
                        }}
                      >
                        Use in Studio
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. FULL-RES BACKGROUND PREVIEW MODAL */}
      {selectedBgModal && (
        <div
          onClick={() => setSelectedBgModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 110,
            backgroundColor: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '20px',
              maxWidth: '920px',
              width: '100%',
              maxHeight: '92dvh',
              overflowY: 'auto',
              boxShadow: '0 32px 80px rgba(0, 0, 0, 0.8)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{
              padding: '14px 16px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: '#fff', wordBreak: 'break-word' }}>
                  {selectedBgModal.title}
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>
                  Category: {selectedBgModal.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBgModal(null)}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px',
                  color: 'rgba(255,255,255,0.8)',
                  cursor: 'pointer',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ backgroundColor: '#000', maxHeight: 'min(52vh, 520px)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <img
                src={selectedBgModal.url}
                alt={selectedBgModal.title}
                style={{ width: '100%', maxHeight: 'min(52vh, 520px)', objectFit: 'contain' }}
              />
            </div>

            <div style={{ padding: '14px 16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '10px' }}>
              <a
                href={selectedBgModal.url}
                target="_blank"
                rel="noreferrer"
                download
                style={{
                  padding: '10px 16px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  color: '#fff',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  whiteSpace: 'nowrap',
                  flexShrink: 0
                }}
              >
                <Download size={14} />
                <span>Download Plate</span>
              </a>

              <Link
                to={`/studio?bg=${encodeURIComponent(selectedBgModal.url)}&mode=timeline`}
                onClick={() => setSelectedBgModal(null)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '10px',
                  backgroundColor: '#4285F4',
                  color: '#fff',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  boxShadow: '0 4px 16px rgba(66, 133, 244, 0.4)'
                }}
              >
                <Layers size={15} />
                <span>Use as Canvas Backdrop in Studio</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 5. CHARACTER INSPECTION MODAL */}
      {selectedCharacter && (
        <div
          onClick={() => setSelectedCharacter(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '20px',
              maxWidth: '840px',
              width: '100%',
              maxHeight: '92dvh',
              overflowY: 'auto',
              boxShadow: '0 32px 80px rgba(0, 0, 0, 0.8)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', minWidth: 0 }}>
                <span style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  backgroundColor: CATEGORY_COLORS[selectedCharacter.category] || '#4285F4',
                  color: '#fff',
                  fontSize: '0.75rem',
                  fontWeight: 800
                }}>
                  {selectedCharacter.category}
                </span>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                  {selectedCharacter.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCharacter(null)}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'rgba(255, 255, 255, 0.75)',
                  cursor: 'pointer',
                  padding: '6px',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body: Left live animated stage, right specs & animation testing */}
            <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '360px' }}>
              
              {/* Left: Interactive Character Stage with Live Animations */}
              <div style={{
                flex: '1.1',
                minWidth: 'min(280px, 100%)',
                backgroundColor: '#07080a',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                backgroundImage: 'radial-gradient(circle at 50% 60%, rgba(66, 133, 244, 0.12) 0%, transparent 70%), linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
                backgroundSize: '100% 100%, 24px 24px, 24px 24px'
              }}>
                {/* Stage Viewport */}
                <div style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '24px',
                  position: 'relative'
                }}>
                  {/* Floor Spotlight Shadow */}
                  <div style={{
                    position: 'absolute',
                    bottom: '24px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '180px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    filter: 'blur(8px)',
                    pointerEvents: 'none'
                  }} />

                  <div
                    style={{
                      transform: modalFlipped ? 'scaleX(-1)' : 'scaleX(1)',
                      transformOrigin: 'bottom center',
                      filter: 'drop-shadow(0 16px 32px rgba(0,0,0,0.6))'
                    }}
                  >
                    <SpineCanvasActor
                      character={selectedCharacter}
                      animation={modalActiveAnim}
                      angle={modalAngle}
                      isPlaying={modalIsPlaying}
                      playbackSpeed={modalSpeed}
                      height={265}
                    />
                  </div>

                  {/* Active Motion Badge on Stage */}
                  <div style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(0, 0, 0, 0.65)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    color: '#60a5fa',
                    backdropFilter: 'blur(6px)'
                  }}>
                    Motion: {modalActiveAnim}
                  </div>
                </div>

                {/* Stage Controls Strip */}
                <div style={{
                  padding: '10px 16px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setModalIsPlaying(!modalIsPlaying)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        backgroundColor: modalIsPlaying ? '#4285F4' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        color: '#fff',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      {modalIsPlaying ? <Pause size={12} /> : <Play size={12} />}
                      <span>{modalIsPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setModalAngle(modalAngle === 'side' ? 'front' : 'side')}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#fff',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {modalAngle === 'side' ? 'Side View' : 'Front View'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalFlipped(!modalFlipped)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '6px',
                      backgroundColor: modalFlipped ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: modalFlipped ? '#60a5fa' : '#fff',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <FlipHorizontal size={12} />
                    <span>Flip X</span>
                  </button>
                </div>
              </div>

              {/* Right: Live Animation Presets & Rigging Metadata */}
              <div style={{
                flex: '1.2',
                minWidth: 'min(280px, 100%)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                borderLeft: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                {/* Live Animation Test Buttons */}
                <div>
                  <h4 style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', fontWeight: 800, margin: '0 0 8px 0' }}>
                    Live Animation Preview
                  </h4>
                  <div className="atd-char-modal-anim-grid">
                    {(isAnimalCharacter(selectedCharacter)
                      ? ANIMAL_ANIMATIONS.slice(0, 9).map(a => ({ id: a.id, label: a.name, icon: '🐾' }))
                      : MODAL_ANIM_PRESETS
                    ).map((p) => {
                      const isAct = modalActiveAnim === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setModalActiveAnim(p.id);
                            setModalIsPlaying(true);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '6px 8px',
                            borderRadius: '6px',
                            border: isAct ? '1.5px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                            backgroundColor: isAct ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                            color: isAct ? '#93c5fd' : 'rgba(255, 255, 255, 0.8)',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 0.15s'
                          }}
                        >
                          <span>{p.icon}</span>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', fontWeight: 700, margin: '0 0 6px 0' }}>
                    Identity Tags
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {selectedCharacter.tags.map(t => (
                      <span key={t} style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        fontSize: '0.72rem',
                        color: 'rgba(255, 255, 255, 0.8)'
                      }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Rigging Asset Files */}
                <div style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  fontSize: '0.72rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.5)' }}>
                    <span>Atlas:</span>
                    <span style={{ color: '#fff', fontFamily: 'monospace' }}>{selectedCharacter.baseId}.atlas</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.5)' }}>
                    <span>Bones JSON:</span>
                    <span style={{ color: '#fff', fontFamily: 'monospace' }}>{selectedCharacter.baseId}.json</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.5)' }}>
                    <span>Texture Sheet:</span>
                    <span style={{ color: '#fff', fontFamily: 'monospace' }}>{selectedCharacter.baseId}.webp</span>
                  </div>
                </div>

                {/* Modal Action CTA */}
                <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <Link
                    to={`/studio?character=${selectedCharacter.id}&anim=${modalActiveAnim}&mode=timeline`}
                    style={{
                      flex: '1.2 1 140px',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      backgroundColor: '#4285F4',
                      color: '#fff',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      textAlign: 'center',
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 4px 16px rgba(66, 133, 244, 0.35)'
                    }}
                  >
                    <Layers size={14} />
                    <span>Use in 2D Studio</span>
                  </Link>

                  <Link
                    to={`/character-playground?character=${selectedCharacter.id}&anim=${modalActiveAnim}`}
                    style={{
                      flex: '1 1 110px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#ec4899',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      textAlign: 'center',
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <Sparkles size={14} />
                    <span>Playground</span>
                  </Link>

                  <a
                    href={selectedCharacter.avatar}
                    target="_blank"
                    rel="noreferrer"
                    download={`${selectedCharacter.id}.png`}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      whiteSpace: 'nowrap',
                      textDecoration: 'none'
                    }}
                  >
                    <Download size={14} />
                    <span>PNG</span>
                  </a>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

      {/* 6. PROP INSPECTION MODAL */}
      {selectedPropModal && (
        <div
          onClick={() => setSelectedPropModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 115,
            backgroundColor: 'rgba(0, 0, 0, 0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '20px',
              maxWidth: '640px',
              width: '100%',
              maxHeight: '92dvh',
              overflowY: 'auto',
              boxShadow: '0 32px 80px rgba(0, 0, 0, 0.8)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{
              padding: '14px 16px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: '#fff', wordBreak: 'break-word' }}>
                  {selectedPropModal.name}
                </h3>
                <span style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 600 }}>
                  Category: {selectedPropModal.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPropModal(null)}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px',
                  color: 'rgba(255,255,255,0.8)',
                  cursor: 'pointer',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{
              backgroundColor: '#050608',
              height: 'min(42vh, 320px)',
              minHeight: '190px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(66, 133, 244, 0.08) 0%, transparent 70%)'
            }}>
              <img
                src={selectedPropModal.url || selectedPropModal.thumbnail || selectedPropModal.image}
                alt={selectedPropModal.name}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 16px 32px rgba(0,0,0,0.6))'
                }}
              />
            </div>

            <div style={{
              padding: '14px 16px',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px'
            }}>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', fontFamily: 'monospace' }}>
                Asset: {selectedPropModal.id}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginLeft: 'auto' }}>
                <a
                  href={selectedPropModal.url || selectedPropModal.thumbnail || selectedPropModal.image}
                  target="_blank"
                  rel="noreferrer"
                  download={`${selectedPropModal.id}.png`}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                >
                  <Download size={14} />
                  <span>Download PNG</span>
                </a>

                <Link
                  to={`/studio?prop=${encodeURIComponent(selectedPropModal.id)}&mode=timeline`}
                  onClick={() => setSelectedPropModal(null)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    backgroundColor: '#4285F4',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    boxShadow: '0 4px 16px rgba(66, 133, 244, 0.4)'
                  }}
                >
                  <Layers size={15} />
                  <span>Equip in 2D Studio</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
