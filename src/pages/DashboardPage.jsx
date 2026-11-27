import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { speakDialogue, stopDialogue, createSynthesizedWavUrl, SFX_PRESETS } from '../utils/audioEngine';
import {
  Sparkles,
  Layers,
  Film,
  Video,
  Volume2,
  PenLine,
  FileText,
  Trash2,
  HelpCircle,
  Plus,
  Search,
  Coins,
  User,
  ExternalLink,
  Play,
  Pause,
  Download,
  Upload,
  X,
  ArrowRight,
  Clapperboard,
  Wand2,
  Copy,
  LogOut,
  Grid,
  Flame,
  MessageSquare,
  BarChart2,
  Tv,
  ArrowUpRight,
  Package,
  Palette,
  Users,
  Menu
} from 'lucide-react';
import { CHARACTERS_DATA, CHARACTER_CATEGORIES } from '../data/charactersData';
import { 
  AUTODRAFT_ANIMATIONS, 
  getAnimationCategory, 
  getAnimationTrackType, 
  ANIMATION_CATEGORIES,
  searchAnimationMatches
} from '../data/autodraftAnimations';
import { ALL_BACKGROUNDS, BACKGROUND_CATEGORIES, SOLID_BACKDROPS } from '../data/backgroundsData';
import { ALL_PROPS, PROPS_CATEGORIES } from '../data/propsData';
import CinemaStudio from '../components/cinema/CinemaStudio';
import AdStudio from '../components/studio/AdStudio';
import WhiteboardStudio from '../components/studio/WhiteboardStudio';

// Initial Mock Projects Store
const INITIAL_PROJECTS = [
  {
    id: 'proj-1',
    title: 'The Sacred River Legend',
    type: 'ANIMATION',
    category: 'Village Style',
    aspectRatio: '16:9',
    updatedAt: '10 minutes ago',
    duration: '5.0s',
    resolution: '1080p',
    thumbnail: '/assets/backgrounds/CM2000335/templates/1.webp',
    character: 'deepak',
    animation: 'Walking'
  },
  {
    id: 'proj-2',
    title: 'The Last Echo of Mars',
    type: 'STORYBOARD',
    category: 'Sci-Fi Cinema',
    aspectRatio: '16:9',
    updatedAt: '2 hours ago',
    duration: '45.0s',
    resolution: '4K Ultra',
    thumbnail: '/assets/backgrounds/CM2000335/templates/2.webp',
    character: 'Elara',
    animation: 'Cinematic'
  },
  {
    id: 'proj-3',
    title: 'Prince of Mewar: Battle Drums',
    type: 'ANIMATION',
    category: 'Royals & Warriors',
    aspectRatio: '16:9',
    updatedAt: 'Yesterday',
    duration: '12.0s',
    resolution: '720p',
    thumbnail: '/assets/backgrounds/CM2000335/templates/3.webp',
    character: 'Prince',
    animation: 'Attack'
  },
  {
    id: 'proj-4',
    title: 'Golden Sunset at the Riverbank',
    type: 'IMAGE',
    category: 'Village Style',
    aspectRatio: '16:9',
    updatedAt: '3 days ago',
    duration: 'Static',
    resolution: '2048x1152',
    thumbnail: '/assets/backgrounds/CM2000335/templates/4.webp',
    character: 'deepak',
    animation: 'None'
  }
];

export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout, deductCredits } = useAuth();

  const location = useLocation();

  // Tab state: 'dashboard' | 'cinema' | 'ad-studio' | 'whiteboard' | 'projects' | 'images' | 'audio' | 'videos' | 'story' | 'seo' | 'youtube' | 'trash' | 'help'
  const activeTab = useMemo(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) return tabParam;
    const p = location.pathname.toLowerCase();
    if (p.includes('/ad-studio')) return 'ad-studio';
    if (p.includes('/whiteboard')) return 'whiteboard';
    if (p.includes('/channel-guru')) return 'youtube';
    if (p.includes('/cinema')) return 'cinema';
    return 'dashboard';
  }, [searchParams, location.pathname]);

  const setTab = (newTab) => {
    setSearchParams({ tab: newTab });
  };

  // Mobile drawer state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('ALL'); // 'ALL' | 'ANIMATION' | 'STORYBOARD' | 'IMAGE'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Projects list state
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('autodraft_projects');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fall back to INITIAL_PROJECTS if localStorage is unavailable or corrupt
    }
    return INITIAL_PROJECTS;
  });

  const [trashList, setTrashList] = useState([]);

  // Sync projects to storage
  useEffect(() => {
    localStorage.setItem('autodraft_projects', JSON.stringify(projects));
  }, [projects]);

  // Create Project Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newProjectType, setNewProjectType] = useState('ANIMATION'); // 'ANIMATION' | 'STORYBOARD' | 'IMAGE'
  const [newProjectTitle, setNewProjectTitle] = useState('My New Animation');
  const [newProjectAspect, setNewProjectAspect] = useState('16:9');
  const [selectedPresetChar, setSelectedPresetChar] = useState(CHARACTERS_DATA[0]);

  // Quick Toast
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Video hover preview refs for Featured Platforms
  const animVideoRef = useRef(null);
  const cinemaVideoRef = useRef(null);
  const adVideoRef = useRef(null);
  const wbVideoRef = useRef(null);

  // Audio generation state
  const [ttsText, setTtsText] = useState('Deep inside the sacred river valley, Deepak heard the echo of an ancient chime...');
  const [ttsVoice, setTtsVoice] = useState('Rohan');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioTrackName, setAudioTrackName] = useState('');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const dashAudioElRef = useRef(null);
  const dashAudioUploadRef = useRef(null);

  // AI Video generation state
  const [videoPrompt, setVideoPrompt] = useState('An Indian villager walks calmly towards a glowing temple across the river, golden sunset cinematic');
  const [videoMotion, setVideoMotion] = useState(7);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState(null);

  // AI Story state
  const [storyPrompt, setStoryPrompt] = useState('A mysterious golden artefact appears in an Indian village stream during the harvest festival.');
  const [storyGenre, setStoryGenre] = useState('Mythological Folklore');
  const [generatedStory, setGeneratedStory] = useState(null);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);

  // SEO Writer state
  const [seoKeyword, setSeoKeyword] = useState('Village Animated Cartoon Story Hindi');
  const [generatedSeo, setGeneratedSeo] = useState(null);
  const [isGeneratingSeo, setIsGeneratingSeo] = useState(false);

  // Asset Library State in Dashboard
  const [assetLibSubTab, setAssetLibSubTab] = useState('characters'); // 'characters' | 'animations' | 'backgrounds' | 'props'
  const [assetLibSearch, setAssetLibSearch] = useState('');
  const [assetLibCategory, setAssetLibCategory] = useState('All');
  const [assetCharAngle, setAssetCharAngle] = useState('side'); // 'side' | 'front'

  // Image Generation State in Dashboard
  const [imagePrompt, setImagePrompt] = useState('An Indian warrior prince standing on a cliff at sunset, 4k ultra detailed cinematic illustration');
  const [imageStyle, setImageStyle] = useState('Village Cinematic');
  const [imageAspect, setImageAspect] = useState('16:9');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImages, setGeneratedImages] = useState([
    {
      id: 'gen-1',
      url: ALL_BACKGROUNDS[0]?.url || '/assets/backgrounds/CM2000326/templates/1.webp',
      prompt: 'Indian rural village at golden dawn with mud huts, banyan trees, and winding dirt paths',
      style: 'Village Style',
      aspectRatio: '16:9',
      createdAt: 'Just now'
    },
    {
      id: 'gen-2',
      url: ALL_BACKGROUNDS[15]?.url || '/assets/backgrounds/CM2000326/templates/16.webp',
      prompt: 'Mystical moonlit Indian temple with sacred flame torches and stone sculptures',
      style: 'Village 3D',
      aspectRatio: '16:9',
      createdAt: '5 mins ago'
    },
    {
      id: 'gen-3',
      url: ALL_BACKGROUNDS[45]?.url || '/assets/backgrounds/CM2000321/templates/1.webp',
      prompt: 'Haunted abandoned palace courtyard with blue fog and ancient glowing pillars',
      style: 'Horror Backgrounds',
      aspectRatio: '16:9',
      createdAt: '12 mins ago'
    },
    {
      id: 'gen-4',
      url: ALL_BACKGROUNDS[80]?.url || '/assets/backgrounds/CM2000335/templates/1.webp',
      prompt: 'Magical forest glade with colorful animated flora and playful wildlife',
      style: 'Kids Animation',
      aspectRatio: '16:9',
      createdAt: '1 hour ago'
    }
  ]);

  const handleGenerateImage = () => {
    if (!imagePrompt.trim()) {
      showToast('Please enter an image prompt', 'error');
      return;
    }
    setIsGeneratingImage(true);
    showToast('Synthesizing image with free neural diffusion model...', 'info');
    setTimeout(() => {
      const randomPlate = ALL_BACKGROUNDS[Math.floor(Math.random() * ALL_BACKGROUNDS.length)];
      const newImg = {
        id: `gen-${Date.now()}`,
        url: randomPlate?.url || '/assets/backgrounds/CM2000326/templates/1.webp',
        prompt: imagePrompt.trim(),
        style: imageStyle,
        aspectRatio: imageAspect,
        createdAt: 'Just now'
      };
      setGeneratedImages(prev => [newImg, ...prev]);
      setIsGeneratingImage(false);
      showToast('Image generated successfully! (100% Free Lifetime)', 'success');
    }, 1200);
  };

  const handleEnhancePrompt = () => {
    const enhancers = [
      ', 8k resolution, cinematic lighting, masterwork composition, hyper-detailed textures, octane render, Unreal Engine 5 style',
      ', vibrant vivid colors, golden hour rim lighting, studio ghibli animation aesthetic, intricate atmospheric depth',
      ', dramatic volumetric lighting, depth of field, 35mm film photograph, highly detailed character rendering',
      ', rich cultural ornamentation, ethereal ambient glow, award-winning concept art, trending on artstation'
    ];
    const picked = enhancers[Math.floor(Math.random() * enhancers.length)];
    setImagePrompt(prev => prev.trim() + picked);
    showToast('Prompt enhanced with AI cinematography keywords!', 'info');
  };

  const handleGenerateSeo = () => {
    if (!seoKeyword.trim()) {
      showToast('Please enter a topic or keyword', 'error');
      return;
    }
    setIsGeneratingSeo(true);
    setTimeout(() => {
      setGeneratedSeo({
        titles: [
          `🔥 ${seoKeyword} | The Untold Story [Full Cartoon HD]`,
          `Deepak & The Mystery of ${seoKeyword} - Hindi Animated Story`,
          `What Happened When ${seoKeyword}? (Shocking Ending) 😱`,
          `${seoKeyword} Animated Moral Stories for Kids in Hindi`,
          `The Secret Legend of ${seoKeyword} | 4K Animated Short Film`
        ],
        description: `Watch this thrilling high-definition 2D animation story: "${seoKeyword}"! \n\nCreated 100% free with AnimDraft AI Studio, the all-in-one AI animation platform for 2D Indian cartoon creators, storytellers, and YouTube channels.\n\n⏱️ TIMESTAMPS:\n0:00 - Introduction\n1:15 - Deepak Enters the Sacred Valley\n2:45 - The Mysterious Discovery\n4:10 - The Epic Confrontation\n5:00 - Moral of the Story\n\n🔔 Subscribe to our channel for new animated stories every week!\n#AnimDraftAI #2DAnimation #${seoKeyword.replace(/\s+/g, '')} #HindiKahaniya #MoralStories`,
        tags: [
          seoKeyword,
          `${seoKeyword} story`,
          `${seoKeyword} animation`,
          'hindi moral stories',
          'hindi kahaniya',
          '2d animation cartoon',
          'animdraft ai',
          'panchatantra stories',
          'animated short film',
          'kids cartoon hindi'
        ],
        hook: `Start with a 3-second cold open showing the climax confrontation with suspenseful village drumbeats before cutting back to the beginning.`
      });
      setIsGeneratingSeo(false);
      showToast('AI SEO Metadata Generated Successfully!', 'success');
    }, 900);
  };

  // Filtered Assets for Dashboard Asset Library
  const filteredLibCharacters = useMemo(() => {
    let list = CHARACTERS_DATA.filter(c => !c.isFront);
    if (assetLibCategory !== 'All') {
      list = list.filter(c => c.category === assetLibCategory);
    }
    if (assetLibSearch.trim()) {
      const q = assetLibSearch.toLowerCase();
      list = list.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.category.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
      );
    }
    return list;
  }, [assetLibCategory, assetLibSearch]);

  const filteredLibAnimations = useMemo(() => {
    let list = AUTODRAFT_ANIMATIONS;
    if (assetLibCategory !== 'All') {
      list = list.filter(a => getAnimationCategory(a) === assetLibCategory);
    }
    if (assetLibSearch.trim()) {
      list = list.filter(a => searchAnimationMatches(a, assetLibSearch));
    }
    return list;
  }, [assetLibCategory, assetLibSearch]);

  const filteredLibBackgrounds = useMemo(() => {
    let list = ALL_BACKGROUNDS;
    if (assetLibCategory !== 'All') {
      list = list.filter(b => b.category === assetLibCategory);
    }
    if (assetLibSearch.trim()) {
      const q = assetLibSearch.toLowerCase();
      list = list.filter(b => 
        b.title.toLowerCase().includes(q) || 
        b.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [assetLibCategory, assetLibSearch]);

  const filteredLibProps = useMemo(() => {
    let list = ALL_PROPS;
    if (assetLibCategory !== 'All') {
      list = list.filter(p => p.category === assetLibCategory);
    }
    if (assetLibSearch.trim()) {
      const q = assetLibSearch.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [assetLibCategory, assetLibSearch]);

  // AI Channel Guru state
  const [guruMessages, setGuruMessages] = useState([
    { sender: 'guru', text: 'Hello Creator! I am your AI Channel Guru. I can analyze your YouTube thumbnails, title SEO, viewer retention, and suggest viral animation concepts. What would you like to build today?' }
  ]);
  const [guruInput, setGuruInput] = useState('');

  // Handle Project Creation
  const handleCreateProject = () => {
    if (!newProjectTitle.trim()) {
      showToast('Please enter a project title', 'error');
      return;
    }

    const newProj = {
      id: `proj-${Date.now()}`,
      title: newProjectTitle.trim(),
      type: newProjectType,
      category: 'Custom Project',
      aspectRatio: newProjectAspect,
      updatedAt: 'Just now',
      duration: newProjectType === 'STORYBOARD' ? '45.0s' : '5.0s',
      resolution: '1080p',
      thumbnail: '/assets/backgrounds/CM2000335/templates/1.webp',
      character: selectedPresetChar?.id || 'deepak',
      animation: 'Walking'
    };

    setProjects(prev => [newProj, ...prev]);
    setIsCreateModalOpen(false);

    showToast(`Created project "${newProj.title}"! Opening studio...`, 'success');

    // Route directly into the appropriate studio view
    if (newProjectType === 'ANIMATION') {
      navigate(`/studio?mode=timeline&character=${newProj.character}&project=${newProj.id}`);
    } else if (newProjectType === 'STORYBOARD') {
      navigate(`/studio?mode=cineprompt&project=${newProj.id}`);
    } else {
      navigate(`/generation/20466082?project=${newProj.id}`);
    }
  };

  // Move Project to Trash
  const handleMoveToTrash = (projId) => {
    const proj = projects.find(p => p.id === projId);
    if (!proj) return;
    setProjects(prev => prev.filter(p => p.id !== projId));
    setTrashList(prev => [proj, ...prev]);
    showToast(`Moved "${proj.title}" to Trash`, 'info');
  };

  // Restore Project from Trash
  const handleRestoreFromTrash = (projId) => {
    const proj = trashList.find(p => p.id === projId);
    if (!proj) return;
    setTrashList(prev => prev.filter(p => p.id !== projId));
    setProjects(prev => [proj, ...prev]);
    showToast(`Restored "${proj.title}"`, 'success');
  };

  // Delete Permanently
  const handleDeletePermanently = (projId) => {
    setTrashList(prev => prev.filter(p => p.id !== projId));
    showToast('Project permanently deleted', 'info');
  };

  // Duplicate Project
  const handleDuplicateProject = (proj) => {
    const duplicate = {
      ...proj,
      id: `proj-${Date.now()}`,
      title: `${proj.title} (Copy)`,
      updatedAt: 'Just now'
    };
    setProjects(prev => [duplicate, ...prev]);
    showToast(`Duplicated "${proj.title}"`, 'success');
  };

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const matchType = projectFilter === 'ALL' || p.type === projectFilter;
      const matchQuery = !searchQuery.trim() || 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchQuery;
    });
  }, [projects, projectFilter, searchQuery]);

  return (
    <div className="atd-dashboard-container" style={{
      fontFamily: "'Satoshi', Inter, -apple-system, sans-serif"
    }}>
      {/* Mobile Drawer Overlay Backdrop */}
      {isMobileSidebarOpen && (
        <div 
          onClick={() => setIsMobileSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            zIndex: 90
          }}
        />
      )}

      {/* -------------------- 1. LEFT SIDEBAR DOCK -------------------- */}
      <aside className={`atd-dashboard-sidebar ${isMobileSidebarOpen ? 'open' : 'closed'}`}>
        {/* Top: Logo & Navigation */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {/* Logo */}
          <div style={{
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 18px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }} title="AnimDraft AI Home">
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)',
                flexShrink: 0
              }}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
                  <path d="M4 19L11.2 4.4C11.5 3.8 12.5 3.8 12.8 4.4L20 19" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M7 14.5H17" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="12" cy="10" r="1.5" fill="#67e8f9" />
                </svg>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', lineHeight: 1 }}>
                <span style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
                  Anim<span style={{ color: '#60a5fa' }}>Draft</span>
                </span>
                <span style={{
                  fontSize: '0.625rem',
                  fontWeight: 800,
                  padding: '2px 5px',
                  marginLeft: '4px',
                  background: 'linear-gradient(135deg, #3b82f6, #9333ea)',
                  borderRadius: '5px',
                  color: '#fff',
                  letterSpacing: '0.04em'
                }}>
                  AI
                </span>
              </div>
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Link 
                to="/studio" 
                title="Launch Studio Canvas"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(66, 133, 244, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#60a5fa',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                <ArrowUpRight size={15} />
              </Link>
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="atd-mobile-toggle"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'rgba(255, 255, 255, 0.65)',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '6px'
                }}
                title="Close Sidebar"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Navigation Items */}
          <nav style={{ padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Flame, badge: null },
              { id: 'cinema', label: 'Cinema Studio', icon: Clapperboard, badge: 'Hot' },
              { id: 'ad-studio', label: 'Ad Studio', icon: Tv, badge: 'New' },
              { id: 'whiteboard', label: 'Whiteboard AI', icon: PenLine, badge: 'New' },
              { id: 'projects', label: 'Projects', icon: Layers, badge: projects.length },
              { id: 'library', label: 'Asset Library', icon: Grid, badge: `${CHARACTERS_DATA.filter(c => !c.isFront).length + AUTODRAFT_ANIMATIONS.length + ALL_BACKGROUNDS.length + ALL_PROPS.length}+` },
              { id: 'images', label: 'Image Generation', icon: Wand2, badge: null },
              { id: 'audio', label: 'Audio Generation', icon: Volume2, badge: null },
              { id: 'videos', label: 'AI Video', icon: Film, badge: null },
              { id: 'story', label: 'AI Story Writer', icon: PenLine, badge: 'New' },
              { id: 'seo', label: 'SEO Writer', icon: FileText, badge: 'New' },
              { id: 'youtube', label: 'YouTube Videos', icon: Play, badge: null },
              { id: 'trash', label: 'Trash', icon: Trash2, badge: trashList.length ? trashList.length : null },
              { id: 'help', label: 'Help and Support', icon: HelpCircle, badge: null }
            ].map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setIsMobileSidebarOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '9px 12px',
                    borderRadius: '9px',
                    border: 'none',
                    backgroundColor: isActive ? 'rgba(66, 133, 244, 0.14)' : 'transparent',
                    color: isActive ? '#fff' : 'rgba(255, 255, 255, 0.62)',
                    cursor: 'pointer',
                    fontSize: '0.84rem',
                    fontWeight: isActive ? 700 : 500,
                    transition: 'all 0.15s ease',
                    textAlign: 'left'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
                      e.currentTarget.style.color = '#fff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'rgba(255, 255, 255, 0.62)';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                    <Icon size={17} color={isActive ? '#4285F4' : 'currentColor'} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== null && (
                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      padding: '2px 7px',
                      borderRadius: '10px',
                      backgroundColor: item.badge === 'New' ? '#4285F4' : 'rgba(255, 255, 255, 0.08)',
                      color: item.badge === 'New' ? '#fff' : 'rgba(255, 255, 255, 0.7)'
                    }}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Plan, Storage & Studio Button */}
        <div style={{
          padding: '16px 14px',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          backgroundColor: '#0c0d10'
        }}>
          {/* Quick Studio Launch Button */}
          <button
            type="button"
            onClick={() => {
              navigate('/studio');
              setIsMobileSidebarOpen(false);
            }}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #4285F4 0%, #1a73e8 100%)',
              color: '#fff',
              fontSize: '0.84rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(66, 133, 244, 0.3)',
              transition: 'all 0.15s ease'
            }}
          >
            <Sparkles size={15} />
            <span>Open Studio Canvas</span>
          </button>

          {/* Credits Meter Box */}
          <div style={{
            padding: '10px 12px',
            borderRadius: '9px',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Coins size={13} color="#f59e0b" />
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fff' }}>
                  ∞ Unlimited Free
                </span>
              </div>
              <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#4ade80' }}>FREE VIP</span>
            </div>

            <div style={{
              width: '100%',
              height: '4px',
              borderRadius: '2px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              overflow: 'hidden'
            }}>
              <div style={{
                width: '75%',
                height: '100%',
                backgroundColor: '#4285F4',
                borderRadius: '2px'
              }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.6rem', color: 'rgba(255, 255, 255, 0.4)' }}>Auto-renews monthly</span>
              <Link to="/pricing" style={{ fontSize: '0.62rem', fontWeight: 700, color: '#4285F4', textDecoration: 'none' }}>
                Refill
              </Link>
            </div>
          </div>

          {/* User Profile Info */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '2px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'rgba(66, 133, 244, 0.2)',
                border: '1px solid rgba(66, 133, 244, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8rem',
                fontWeight: 800,
                color: '#60a5fa'
              }}>
                {user ? user.name?.charAt(0).toUpperCase() : 'A'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user ? user.name : 'AnimDraft Pro'}
                </span>
                <span style={{ fontSize: '0.62rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                  Studio Creator
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255, 255, 255, 0.4)',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '6px'
              }}
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* -------------------- 2. MAIN WORKSPACE VIEW -------------------- */}
      <div className="atd-dashboard-main">
        {/* Top Header Bar */}
        <header className="atd-dashboard-header">
          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="atd-mobile-toggle"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              flexShrink: 0
            }}
            title="Open Menu"
          >
            <Menu size={22} />
          </button>

          {/* Search Bar in center-left */}
            <div style={{
              position: 'relative',
              width: '100%',
              maxWidth: '420px',
              display: 'flex',
              alignItems: 'center',
              flex: 1,
              minWidth: 0
            }}>
            <Search size={16} color="rgba(255, 255, 255, 0.4)" style={{ position: 'absolute', left: '12px', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search projects, characters..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                minWidth: 0,
                height: '38px',
                borderRadius: '100px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '0 14px 0 36px',
                color: '#fff',
                fontSize: '0.84rem',
                outline: 'none',
                transition: 'all 0.15s ease'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'rgba(66, 133, 244, 0.5)';
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              }}
            />
            <span className="atd-kbd-hint" style={{
              position: 'absolute',
              right: '12px',
              fontSize: '0.62rem',
              fontWeight: 800,
              color: 'rgba(255, 255, 255, 0.35)',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              padding: '2px 6px',
              borderRadius: '4px'
            }}>
              ⌘K
            </span>
          </div>

          {/* Right Header Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {/* Quick Links */}
            <Link 
              to="/characters" 
              className="atd-hide-mobile"
              style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                color: 'rgba(255, 255, 255, 0.7)',
                textDecoration: 'none',
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              130+ Character Toolkit
            </Link>

            <Link 
              to="/generation/20466082" 
              className="atd-hide-mobile"
              style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#93c5fd',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(66, 133, 244, 0.1)',
                border: '1px solid rgba(66, 133, 244, 0.25)'
              }}
            >
              <Sparkles size={13} color="#60a5fa" />
              <span>Generation #20466082</span>
            </Link>

            {/* Create Project Button */}
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              style={{
                height: '38px',
                padding: '0 16px',
                borderRadius: '9px',
                backgroundColor: '#4285F4',
                color: '#fff',
                border: 'none',
                fontWeight: 800,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                boxShadow: '0 4px 14px rgba(66, 133, 244, 0.3)',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#3b78e7'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#4285F4'}
            >
              <Plus size={16} strokeWidth={2.5} />
              <span>Create Project</span>
            </button>
          </div>
        </header>

        {/* -------------------- TAB 1: DASHBOARD (Featured Platforms & Creator Tools) -------------------- */}
        {activeTab === 'dashboard' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '36px', maxWidth: '1440px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            
            {/* 1. FEATURED PLATFORMS SECTION (AutoDraft Official 5 Studio Cards) */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h2 style={{
                    fontSize: '0.813rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'rgba(255, 255, 255, 0.55)',
                    margin: 0
                  }}>
                    Featured Platforms
                  </h2>
                  <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#4285F4' }} />
                  <span style={{ fontSize: '0.72rem', color: '#60a5fa', fontWeight: 600 }}>Core AI Engines</span>
                </div>
              </div>

              {/* 5-Column Grid (Responsive) */}
              <div className="atd-featured-grid">
                {/* 1. Animation Studio */}
                <div
                  onClick={() => navigate('/studio?mode=timeline')}
                  style={{
                    position: 'relative',
                    borderRadius: '16px',
                    backgroundColor: '#111315',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-6px)';
                    e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                    e.currentTarget.style.boxShadow = '0 12px 28px rgba(66, 133, 244, 0.2)';
                    if (animVideoRef.current) animVideoRef.current.play().catch(() => {});
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
                    if (animVideoRef.current) animVideoRef.current.pause();
                  }}
                >
                  <div style={{ width: '100%', height: '140px', backgroundColor: '#1A1D1F', position: 'relative', overflow: 'hidden' }}>
                    <video
                      ref={animVideoRef}
                      src="/assets/media/videos/animation-studio.mp4"
                      loop
                      muted
                      playsInline
                      poster="/assets/backgrounds/CM2000335/templates/1.webp"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      backgroundColor: 'rgba(239, 68, 68, 0.9)',
                      color: '#fff',
                      fontSize: '0.62rem',
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: '6px',
                      letterSpacing: '0.04em',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <Flame size={10} />
                      POPULAR
                    </div>
                  </div>

                  <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#111315' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>Animation Studio</span>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)' }}>2D Characters & Timeline</span>
                    </div>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(66, 133, 244, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#60a5fa'
                    }}>
                      <Play size={13} fill="currentColor" />
                    </div>
                  </div>
                </div>

                {/* 2. Cinema Studio */}
                <div
                  onClick={() => navigate('/storyBoard/prompt')}
                  style={{
                    position: 'relative',
                    borderRadius: '16px',
                    backgroundColor: '#111315',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-6px)';
                    e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                    e.currentTarget.style.boxShadow = '0 12px 28px rgba(66, 133, 244, 0.2)';
                    if (cinemaVideoRef.current) cinemaVideoRef.current.play().catch(() => {});
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
                    if (cinemaVideoRef.current) cinemaVideoRef.current.pause();
                  }}
                >
                  <div style={{ width: '100%', height: '140px', backgroundColor: '#1A1D1F', position: 'relative', overflow: 'hidden' }}>
                    <video
                      ref={cinemaVideoRef}
                      src="/assets/media/videos/cimema-studio.mp4"
                      loop
                      muted
                      playsInline
                      poster="/assets/backgrounds/CM2000335/templates/2.webp"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      backgroundColor: '#4285F4',
                      color: '#fff',
                      fontSize: '0.62rem',
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: '6px',
                      letterSpacing: '0.04em'
                    }}>
                      NEW
                    </div>
                  </div>

                  <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#111315' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>Cinema Studio</span>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)' }}>Prompt to Full Film</span>
                    </div>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(66, 133, 244, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#60a5fa'
                    }}>
                      <Clapperboard size={13} />
                    </div>
                  </div>
                </div>

                {/* 3. Ad Studio */}
                <div
                  onClick={() => setTab('ad-studio')}
                  style={{
                    position: 'relative',
                    borderRadius: '16px',
                    backgroundColor: '#111315',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-6px)';
                    e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                    e.currentTarget.style.boxShadow = '0 12px 28px rgba(66, 133, 244, 0.2)';
                    if (adVideoRef.current) adVideoRef.current.play().catch(() => {});
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
                    if (adVideoRef.current) adVideoRef.current.pause();
                  }}
                >
                  <div style={{ width: '100%', height: '140px', backgroundColor: '#1A1D1F', position: 'relative', overflow: 'hidden' }}>
                    <video
                      ref={adVideoRef}
                      src="/assets/media/videos/ad-studio-preview-1.3x.mp4"
                      loop
                      muted
                      playsInline
                      poster="/assets/backgrounds/CM2000335/templates/3.webp"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>

                  <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#111315' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>Ad Studio</span>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)' }}>Commercial Video Ads</span>
                    </div>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(66, 133, 244, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#60a5fa'
                    }}>
                      <Tv size={13} />
                    </div>
                  </div>
                </div>

                {/* 4. Whiteboard AI */}
                <div
                  onClick={() => setTab('whiteboard')}
                  style={{
                    position: 'relative',
                    borderRadius: '16px',
                    backgroundColor: '#111315',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-6px)';
                    e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                    e.currentTarget.style.boxShadow = '0 12px 28px rgba(66, 133, 244, 0.2)';
                    if (wbVideoRef.current) wbVideoRef.current.play().catch(() => {});
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
                    if (wbVideoRef.current) wbVideoRef.current.pause();
                  }}
                >
                  <div style={{ width: '100%', height: '140px', backgroundColor: '#1A1D1F', position: 'relative', overflow: 'hidden' }}>
                    <video
                      ref={wbVideoRef}
                      src="/assets/media/videos/whitebaord-c.mp4"
                      loop
                      muted
                      playsInline
                      poster="/assets/backgrounds/CM2000335/templates/4.webp"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      backgroundColor: '#4285F4',
                      color: '#fff',
                      fontSize: '0.62rem',
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: '6px',
                      letterSpacing: '0.04em'
                    }}>
                      NEW
                    </div>
                  </div>

                  <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#111315' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>Whiteboard AI</span>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)' }}>Doodle & Sketch Explainer</span>
                    </div>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(66, 133, 244, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#60a5fa'
                    }}>
                      <PenLine size={13} />
                    </div>
                  </div>
                </div>

                {/* 5. AI Channel Guru */}
                <div
                  onClick={() => setTab('youtube')}
                  style={{
                    position: 'relative',
                    borderRadius: '16px',
                    backgroundColor: '#111315',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-6px)';
                    e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                    e.currentTarget.style.boxShadow = '0 12px 28px rgba(66, 133, 244, 0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
                  }}
                >
                  <div style={{
                    width: '100%',
                    height: '140px',
                    background: 'linear-gradient(135deg, #181b20 0%, #101216 100%)',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px'
                  }}>
                    <div style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '14px',
                      backgroundColor: 'rgba(66, 133, 244, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 20px rgba(66, 133, 244, 0.3)'
                    }}>
                      <BarChart2 size={28} color="#4285F4" />
                    </div>
                    <span style={{ fontSize: '0.72rem', color: '#93c5fd', fontWeight: 700 }}>
                      Viral Metrics & Growth
                    </span>

                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      backgroundColor: 'rgba(66, 133, 244, 0.2)',
                      color: '#60a5fa',
                      fontSize: '0.62rem',
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: '6px',
                      border: '1px solid rgba(66, 133, 244, 0.3)'
                    }}>
                      AI CHAT
                    </div>
                  </div>

                  <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#111315' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>AI Channel Guru</span>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)' }}>Analytics & Strategy</span>
                    </div>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(66, 133, 244, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#60a5fa'
                    }}>
                      <MessageSquare size={13} />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. MORE CREATOR TOOLS SECTION (AutoDraft Official 6 Tools) */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{
                  fontSize: '0.813rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'rgba(255, 255, 255, 0.55)',
                  margin: 0
                }}>
                  More Creator Tools
                </h2>
              </div>

              {/* 6 Grid Cards (Responsive) */}
              <div className="atd-tools-grid">
                {[
                  {
                    id: 'images',
                    heading: 'AI Image',
                    desc: 'Generate stunning images from text prompts in seconds.',
                    iconUrl: '/assets/media/icons/ai-image.png',
                    badge: '',
                    onClick: () => navigate('/generation/20466082')
                  },
                  {
                    id: 'audio',
                    heading: 'AI Voice',
                    desc: 'Create highly realistic voiceovers with emotion.',
                    iconUrl: '/assets/media/icons/ai-voice.png',
                    badge: '',
                    onClick: () => setTab('audio')
                  },
                  {
                    id: 'videos',
                    heading: 'AI Video',
                    desc: 'Transform text and ideas into dynamic video scenes.',
                    iconUrl: '/assets/media/icons/AI-video.png',
                    badge: '',
                    onClick: () => setTab('videos')
                  },
                  {
                    id: 'story',
                    heading: 'AI Story Writer',
                    desc: 'Draft compelling narratives and scripts instantly.',
                    iconUrl: '/assets/media/icons/ai-story.png',
                    badge: 'New',
                    onClick: () => setTab('story')
                  },
                  {
                    id: 'seo',
                    heading: 'Video SEO Writer',
                    desc: 'Optimize video metadata for higher rankings.',
                    iconUrl: null,
                    fallbackIcon: FileText,
                    badge: 'New',
                    onClick: () => setTab('seo')
                  },
                  {
                    id: 'youtube',
                    heading: 'AI Channel Guru',
                    desc: 'Analyze your channel performance with AI.',
                    iconUrl: null,
                    fallbackIcon: BarChart2,
                    badge: 'New',
                    onClick: () => setTab('youtube')
                  }
                ].map((tool) => (
                  <div
                    key={tool.id}
                    onClick={tool.onClick}
                    style={{
                      position: 'relative',
                      borderRadius: '14px',
                      background: 'linear-gradient(180deg, #1C1F22 0%, #131517 100%)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      padding: '18px 16px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      minHeight: '175px',
                      transition: 'all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1)',
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                      e.currentTarget.style.boxShadow = '0 10px 24px rgba(0, 0, 0, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.25)';
                    }}
                  >
                    {/* Top: Icon & Badge */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '10px',
                        backgroundColor: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.06)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                      }}>
                        {tool.iconUrl ? (
                          <img src={tool.iconUrl} alt={tool.heading} style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                        ) : (
                          <tool.fallbackIcon size={20} color="#60a5fa" />
                        )}
                      </div>

                      {tool.badge && (
                        <span style={{
                          fontSize: '0.62rem',
                          fontWeight: 800,
                          backgroundColor: '#4285F4',
                          color: '#fff',
                          padding: '2px 6px',
                          borderRadius: '6px'
                        }}>
                          {tool.badge}
                        </span>
                      )}
                    </div>

                    {/* Bottom: Title & Description */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '12px' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#fff' }}>
                        {tool.heading}
                      </span>
                      <p style={{
                        fontSize: '0.68rem',
                        color: 'rgba(255, 255, 255, 0.5)',
                        margin: 0,
                        lineHeight: 1.4,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {tool.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. RECENT PROJECTS SECTION */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <h2 style={{
                    fontSize: '0.813rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'rgba(255, 255, 255, 0.55)',
                    margin: 0
                  }}>
                    Recent Projects
                  </h2>

                  {/* Filter Pills */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    padding: '3px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.06)'
                  }}>
                    {['ALL', 'ANIMATION', 'STORYBOARD', 'IMAGE'].map((filterKey) => (
                      <button
                        key={filterKey}
                        type="button"
                        onClick={() => setProjectFilter(filterKey)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          backgroundColor: projectFilter === filterKey ? '#4285F4' : 'transparent',
                          color: projectFilter === filterKey ? '#fff' : 'rgba(255, 255, 255, 0.6)',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {filterKey === 'ALL' ? 'All' : filterKey.charAt(0) + filterKey.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: 'none',
                      border: 'none',
                      color: '#4285F4',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    <Plus size={14} />
                    <span>New Project</span>
                  </button>
                </div>
              </div>

              {/* Projects Grid (Responsive) */}
              <div className="atd-projects-grid">
                {/* 1. Create New Project Card */}
                <div
                  onClick={() => setIsCreateModalOpen(true)}
                  style={{
                    borderRadius: '16px',
                    border: '2px dashed rgba(255, 255, 255, 0.15)',
                    backgroundColor: 'rgba(255, 255, 255, 0.015)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    minHeight: '230px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#4285F4';
                    e.currentTarget.style.backgroundColor = 'rgba(66, 133, 244, 0.04)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.015)';
                  }}
                >
                  <div style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(66, 133, 244, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#60a5fa'
                  }}>
                    <Plus size={22} strokeWidth={2.5} />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '0.86rem', fontWeight: 800, color: '#fff', margin: '0 0 4px 0' }}>
                      Create New Project
                    </p>
                    <p style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)', margin: 0 }}>
                      Animation, Cinema or Art
                    </p>
                  </div>
                </div>

                {/* Project Items */}
                {filteredProjects.map((proj) => (
                  <div
                    key={proj.id}
                    style={{
                      borderRadius: '16px',
                      backgroundColor: '#111315',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: '0 4px 18px rgba(0, 0, 0, 0.3)',
                      transition: 'all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1)',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)';
                      e.currentTarget.style.boxShadow = '0 10px 24px rgba(0, 0, 0, 0.5)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.boxShadow = '0 4px 18px rgba(0, 0, 0, 0.3)';
                    }}
                  >
                    {/* Thumbnail */}
                    <div 
                      onClick={() => {
                        if (proj.type === 'ANIMATION') navigate(`/studio?mode=timeline&character=${proj.character}&project=${proj.id}`);
                        else if (proj.type === 'STORYBOARD') navigate(`/studio?mode=cineprompt&project=${proj.id}`);
                        else navigate(`/generation/20466082?project=${proj.id}`);
                      }}
                      style={{
                        width: '100%',
                        height: '140px',
                        backgroundColor: '#1A1D1F',
                        position: 'relative',
                        cursor: 'pointer',
                        overflow: 'hidden'
                      }}
                    >
                      <img
                        src={proj.thumbnail}
                        alt={proj.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />

                      {/* Top Badges */}
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        backgroundColor: proj.type === 'ANIMATION' ? 'rgba(59, 130, 246, 0.85)' : proj.type === 'STORYBOARD' ? 'rgba(168, 85, 247, 0.85)' : 'rgba(16, 185, 129, 0.85)',
                        backdropFilter: 'blur(4px)',
                        color: '#fff',
                        fontSize: '0.62rem',
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: '6px',
                        letterSpacing: '0.04em'
                      }}>
                        {proj.type}
                      </div>

                      <div style={{
                        position: 'absolute',
                        bottom: '8px',
                        right: '8px',
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        backdropFilter: 'blur(4px)',
                        color: 'rgba(255, 255, 255, 0.85)',
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: '4px'
                      }}>
                        {proj.duration}
                      </div>
                    </div>

                    {/* Metadata & Actions */}
                    <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                          <h4 
                            onClick={() => {
                              if (proj.type === 'ANIMATION') navigate(`/studio?mode=timeline&character=${proj.character}&project=${proj.id}`);
                              else if (proj.type === 'STORYBOARD') navigate(`/studio?mode=cineprompt&project=${proj.id}`);
                              else navigate(`/generation/20466082?project=${proj.id}`);
                            }}
                            style={{
                              fontSize: '0.86rem',
                              fontWeight: 800,
                              color: '#fff',
                              margin: 0,
                              cursor: 'pointer',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {proj.title}
                          </h4>
                          <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)', marginTop: '2px' }}>
                            {proj.category} • {proj.updatedAt}
                          </span>
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '8px',
                        borderTop: '1px solid rgba(255, 255, 255, 0.06)'
                      }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (proj.type === 'ANIMATION') navigate(`/studio?mode=timeline&character=${proj.character}&project=${proj.id}`);
                            else if (proj.type === 'STORYBOARD') navigate(`/studio?mode=cineprompt&project=${proj.id}`);
                            else navigate(`/generation/20466082?project=${proj.id}`);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#4285F4',
                            fontSize: '0.74rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: 0
                          }}
                        >
                          <span>Open in Studio</span>
                          <ArrowRight size={13} />
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <button
                            type="button"
                            onClick={() => handleDuplicateProject(proj)}
                            title="Duplicate"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'rgba(255, 255, 255, 0.4)',
                              cursor: 'pointer',
                              padding: '4px',
                              borderRadius: '4px'
                            }}
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveToTrash(proj.id)}
                            title="Move to Trash"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'rgba(255, 255, 255, 0.4)',
                              cursor: 'pointer',
                              padding: '4px',
                              borderRadius: '4px'
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* -------------------- TAB 1.5: CINEMA STUDIO VIEW (AutoDraft Authentic) -------------------- */}
        {activeTab === 'cinema' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1360px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <CinemaStudio
              showToast={showToast}
              onNavigateToTimeline={(bg) => navigate('/studio?mode=timeline' + (bg ? '&bg=' + encodeURIComponent(bg) : ''))}
            />
          </div>
        )}

        {/* -------------------- TAB 1.6: AD STUDIO VIEW (AutoDraft Authentic) -------------------- */}
        {activeTab === 'ad-studio' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1360px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <AdStudio
              showToast={showToast}
              onOpenStudio={(bg) => navigate('/studio?mode=timeline' + (bg ? '&bg=' + encodeURIComponent(bg) : ''))}
            />
          </div>
        )}

        {/* -------------------- TAB 1.7: WHITEBOARD AI STUDIO VIEW (AutoDraft Authentic) -------------------- */}
        {activeTab === 'whiteboard' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1360px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <WhiteboardStudio
              showToast={showToast}
              onOpenStudio={(bg) => navigate('/studio?mode=timeline' + (bg ? '&bg=' + encodeURIComponent(bg) : ''))}
            />
          </div>
        )}

        {/* -------------------- TAB 2: PROJECTS VIEW -------------------- */}
        {activeTab === 'projects' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1440px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                  Project Library
                </h1>
                <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                  Manage all your 2D animation timelines, cinematic storyboards, and generated artwork.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                style={{
                  height: '40px',
                  padding: '0 18px',
                  borderRadius: '10px',
                  backgroundColor: '#4285F4',
                  color: '#fff',
                  border: 'none',
                  fontWeight: 800,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(66, 133, 244, 0.3)'
                }}
              >
                <Plus size={16} />
                <span>New Project</span>
              </button>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {['ALL', 'ANIMATION', 'STORYBOARD', 'IMAGE'].map((filterKey) => (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setProjectFilter(filterKey)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: projectFilter === filterKey ? '#4285F4' : 'rgba(255, 255, 255, 0.08)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: projectFilter === filterKey ? 'rgba(66, 133, 244, 0.15)' : '#111215',
                    color: projectFilter === filterKey ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)'
                  }}
                >
                  {filterKey === 'ALL' ? 'All Projects' : filterKey.charAt(0) + filterKey.slice(1).toLowerCase()}
                </button>
              ))}
            </div>

            {/* Grid of Projects (Responsive) */}
            <div className="atd-projects-grid">
              {filteredProjects.map(proj => (
                <div
                  key={proj.id}
                  style={{
                    borderRadius: '16px',
                    backgroundColor: '#111215',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <div 
                    onClick={() => {
                      if (proj.type === 'ANIMATION') navigate(`/studio?mode=timeline&character=${proj.character}&project=${proj.id}`);
                      else if (proj.type === 'STORYBOARD') navigate(`/studio?mode=cineprompt&project=${proj.id}`);
                      else navigate(`/generation/20466082?project=${proj.id}`);
                    }}
                    style={{ width: '100%', height: '140px', backgroundColor: '#1A1D1F', cursor: 'pointer', position: 'relative' }}
                  >
                    <img src={proj.thumbnail} alt={proj.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{ position: 'absolute', top: '10px', left: '10px', backgroundColor: 'rgba(0,0,0,0.6)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.62rem', fontWeight: 800 }}>
                      {proj.type}
                    </span>
                  </div>
                  <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: '0.84rem', fontWeight: 800, margin: 0 }}>{proj.title}</h4>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)' }}>{proj.updatedAt}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleMoveToTrash(proj.id)}
                      style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* -------------------- TAB 2.5: ASSET LIBRARY VIEW -------------------- */}
        {activeTab === 'library' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1440px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                    Asset Library
                  </h1>
                  <span style={{ backgroundColor: 'rgba(66, 133, 244, 0.15)', color: '#60a5fa', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                    {CHARACTERS_DATA.filter(c => !c.isFront).length + AUTODRAFT_ANIMATIONS.length + ALL_BACKGROUNDS.length + ALL_PROPS.length}+ Royalty-Free Assets
                  </span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                  Access {CHARACTERS_DATA.filter(c => !c.isFront).length} characters with full turnarounds, {AUTODRAFT_ANIMATIONS.length} built-in animation motions, {ALL_BACKGROUNDS.length} HD scenic environments, and {ALL_PROPS.length} official props &amp; loopers.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Link
                  to="/library"
                  style={{
                    height: '38px',
                    padding: '0 16px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    color: '#fff',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    textDecoration: 'none'
                  }}
                >
                  <ExternalLink size={14} />
                  <span>Open Fullscreen Library</span>
                </Link>

                <button
                  type="button"
                  onClick={() => navigate('/studio')}
                  style={{
                    height: '38px',
                    padding: '0 16px',
                    borderRadius: '8px',
                    backgroundColor: '#4285F4',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Sparkles size={14} />
                  <span>Launch 2D Studio</span>
                </button>
              </div>
            </div>

            {/* Sub-tabs & Search */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { id: 'characters', label: `Characters (${CHARACTERS_DATA.filter(c => !c.isFront).length})`, icon: Users },
                  { id: 'animations', label: `Built-in Animations (${AUTODRAFT_ANIMATIONS.length})`, icon: Film },
                  { id: 'backgrounds', label: `Scenic Backgrounds (${ALL_BACKGROUNDS.length})`, icon: Palette },
                  { id: 'props', label: `Official Props (${ALL_PROPS.length})`, icon: Package }
                ].map(sub => {
                  const SubIcon = sub.icon;
                  const isCurrent = assetLibSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setAssetLibSubTab(sub.id);
                        setAssetLibCategory('All');
                        setAssetLibSearch('');
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        backgroundColor: isCurrent ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                        color: isCurrent ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                        border: isCurrent ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      <SubIcon size={14} />
                      <span>{sub.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Search & Angle Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', width: '100%', maxWidth: '100%' }}>
                {assetLibSubTab === 'characters' && (
                  <div style={{ display: 'flex', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '6px', padding: '2px', border: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => setAssetCharAngle('side')}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '4px',
                        border: 'none',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        backgroundColor: assetCharAngle === 'side' ? '#4285F4' : 'transparent',
                        color: '#fff'
                      }}
                    >
                      Side (3/4)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssetCharAngle('front')}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '4px',
                        border: 'none',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        backgroundColor: assetCharAngle === 'front' ? '#4285F4' : 'transparent',
                        color: '#fff'
                      }}
                    >
                      Front View
                    </button>
                  </div>
                )}

                <div style={{ position: 'relative', flex: '1 1 200px', minWidth: '160px', maxWidth: '320px' }}>
                  <Search size={14} color="rgba(255,255,255,0.4)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    value={assetLibSearch}
                    onChange={(e) => setAssetLibSearch(e.target.value)}
                    placeholder="Search assets..."
                    style={{
                      width: '100%',
                      padding: '7px 10px 7px 30px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff',
                      fontSize: '0.76rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                  {assetLibSearch && (
                    <button
                      type="button"
                      onClick={() => setAssetLibSearch('')}
                      style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Sub-view: CHARACTERS */}
            {assetLibSubTab === 'characters' && (
              <div>
                <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', paddingBottom: '12px', marginBottom: '14px' }}>
                  {['All', ...Object.keys(CHARACTER_CATEGORIES)].map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAssetLibCategory(cat)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '16px',
                        border: assetLibCategory === cat ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: assetLibCategory === cat ? 'rgba(66, 133, 244, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                        color: assetLibCategory === cat ? '#60a5fa' : 'rgba(255, 255, 255, 0.65)',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      {cat} {cat === 'All' ? `(${CHARACTERS_DATA.filter(c => !c.isFront).length})` : `(${CHARACTER_CATEGORIES[cat]?.length || 0})`}
                    </button>
                  ))}
                </div>

                <div className="atd-characters-grid" style={{ display: 'grid', gap: '16px' }}>
                  {filteredLibCharacters.map(char => {
                    const avatarUrl = assetCharAngle === 'front' ? (char.frontAvatar || char.avatar) : char.avatar;
                    return (
                      <div
                        key={char.id}
                        style={{
                          borderRadius: '12px',
                          backgroundColor: '#111215',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          transition: 'transform 0.15s, border-color 0.15s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-3px)';
                          e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                        }}
                      >
                        <div style={{ height: '170px', backgroundColor: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '28px 12px 10px', boxSizing: 'border-box', position: 'relative' }}>
                          <img src={avatarUrl} alt={char.name} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} loading="lazy" />
                          <span style={{ position: 'absolute', top: '8px', left: '8px', maxWidth: 'calc(100% - 16px)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.62rem', fontWeight: 700, backgroundColor: 'rgba(0,0,0,0.68)', padding: '2px 6px', borderRadius: '4px', color: '#60a5fa' }}>
                            {char.category}
                          </span>
                        </div>
                        <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                          <div>
                            <h4 style={{ fontSize: '0.84rem', fontWeight: 800, margin: 0, color: '#fff' }}>{char.name}</h4>
                            <span style={{ fontSize: '0.66rem', color: 'rgba(255, 255, 255, 0.45)' }}>{char.id}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate(`/studio?character=${char.id}&mode=timeline`)}
                            style={{
                              width: '100%',
                              padding: '6px',
                              borderRadius: '6px',
                              backgroundColor: 'rgba(66, 133, 244, 0.15)',
                              color: '#60a5fa',
                              border: '1px solid rgba(66, 133, 244, 0.3)',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px'
                            }}
                          >
                            <Play size={11} />
                            <span>Animate in Studio</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sub-view: ANIMATIONS */}
            {assetLibSubTab === 'animations' && (
              <div>
                <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', paddingBottom: '12px', marginBottom: '14px' }}>
                  {ANIMATION_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAssetLibCategory(cat)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '16px',
                        border: assetLibCategory === cat ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: assetLibCategory === cat ? 'rgba(66, 133, 244, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                        color: assetLibCategory === cat ? '#60a5fa' : 'rgba(255, 255, 255, 0.65)',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="atd-animations-grid" style={{ display: 'grid', gap: '14px' }}>
                  {filteredLibAnimations.map(anim => {
                    const cat = getAnimationCategory(anim);
                    const track = getAnimationTrackType(anim);
                    return (
                      <div
                        key={anim}
                        style={{
                          borderRadius: '10px',
                          backgroundColor: '#111215',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          padding: '14px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '12px'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span style={{ fontSize: '0.62rem', fontWeight: 800, color: '#60a5fa', backgroundColor: 'rgba(66,133,244,0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                              {cat}
                            </span>
                            <span style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.4)' }}>
                              {track}
                            </span>
                          </div>
                          <h4 style={{ fontSize: '0.84rem', fontWeight: 800, margin: 0, color: '#fff' }}>{anim.replace(/_/g, ' ')}</h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/studio?animation=${anim}&mode=timeline`)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(66, 133, 244, 0.12)',
                            color: '#60a5fa',
                            border: '1px solid rgba(66, 133, 244, 0.25)',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          <Play size={11} />
                          <span>Apply to Timeline</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sub-view: BACKGROUNDS */}
            {assetLibSubTab === 'backgrounds' && (
              <div>
                <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', paddingBottom: '12px', marginBottom: '14px' }}>
                  {['All', ...BACKGROUND_CATEGORIES.filter(c => c !== 'All')].map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAssetLibCategory(cat)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '16px',
                        border: assetLibCategory === cat ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: assetLibCategory === cat ? 'rgba(66, 133, 244, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                        color: assetLibCategory === cat ? '#60a5fa' : 'rgba(255, 255, 255, 0.65)',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Solid Backdrops Bar */}
                <div style={{ marginBottom: '18px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)', marginBottom: '8px' }}>
                    Chroma &amp; Solid Stage Colors (8 Presets)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '8px' }}>
                    {SOLID_BACKDROPS.map((bd, i) => (
                      <div
                        key={i}
                        onClick={() => navigate(`/studio?bg=${encodeURIComponent(bd.value)}&mode=timeline`)}
                        style={{
                          height: '48px',
                          borderRadius: '8px',
                          background: bd.preview,
                          border: '1px solid rgba(255,255,255,0.15)',
                          padding: '6px',
                          display: 'flex',
                          alignItems: 'flex-end',
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ fontSize: '0.62rem', fontWeight: 800, color: bd.value === '#ffffff' ? '#000' : '#fff', backgroundColor: 'rgba(0,0,0,0.5)', padding: '1px 4px', borderRadius: '3px' }}>
                          {bd.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="atd-backgrounds-grid" style={{ display: 'grid', gap: '16px' }}>
                  {filteredLibBackgrounds.map(bg => (
                    <div
                      key={bg.id}
                      style={{
                        borderRadius: '12px',
                        backgroundColor: '#111215',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      <div style={{ aspectRatio: '16/9', width: '100%', backgroundColor: '#000', position: 'relative' }}>
                        <img src={bg.url} alt={bg.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                        <span style={{ position: 'absolute', top: '8px', left: '8px', fontSize: '0.62rem', fontWeight: 700, backgroundColor: 'rgba(0,0,0,0.6)', padding: '2px 6px', borderRadius: '4px', color: '#60a5fa' }}>
                          {bg.category}
                        </span>
                      </div>
                      <div style={{ padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, flex: 1 }}>
                          {bg.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate(`/studio?bg=${encodeURIComponent(bg.url)}&mode=timeline`)}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '6px',
                            backgroundColor: '#4285F4',
                            color: '#fff',
                            border: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            flexShrink: 0
                          }}
                        >
                          Use Backdrop
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-view: PROPS */}
            {assetLibSubTab === 'props' && (
              <div>
                <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', paddingBottom: '12px', marginBottom: '14px' }}>
                  {PROPS_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAssetLibCategory(cat)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '16px',
                        border: assetLibCategory === cat ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: assetLibCategory === cat ? 'rgba(66, 133, 244, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                        color: assetLibCategory === cat ? '#60a5fa' : 'rgba(255, 255, 255, 0.65)',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="atd-props-grid" style={{ display: 'grid', gap: '16px' }}>
                  {filteredLibProps.map(prop => (
                    <div
                      key={prop.id}
                      style={{
                        borderRadius: '12px',
                        backgroundColor: '#111215',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        padding: '14px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px'
                      }}
                    >
                      <div style={{ height: '110px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img src={prop.thumbnail || prop.url || prop.image} alt={prop.name} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} loading="lazy" />
                      </div>
                      <div style={{ width: '100%', textAlign: 'center' }}>
                        <h4 style={{ fontSize: '0.8rem', fontWeight: 800, margin: '0 0 4px 0', color: '#fff' }}>{prop.name}</h4>
                        <span style={{ fontSize: '0.64rem', color: 'rgba(255,255,255,0.45)' }}>{prop.category}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`/studio?prop=${prop.id}&mode=timeline`)}
                        style={{
                          width: '100%',
                          padding: '6px',
                          borderRadius: '6px',
                          backgroundColor: 'rgba(66, 133, 244, 0.12)',
                          color: '#60a5fa',
                          border: '1px solid rgba(66, 133, 244, 0.25)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Equip in Studio
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* -------------------- TAB 2.6: IMAGE GENERATION VIEW -------------------- */}
        {activeTab === 'images' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1360px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                  AI Text-to-Image Generation
                </h1>
                <span style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  100% Free Unlimited
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Synthesize character turnaround sheets, scenery backdrops, and storyboard illustrations with state-of-the-art neural diffusion models.
              </p>
            </div>

            {/* Prompt Studio Card */}
            <div style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>
                    Image Generation Prompt
                  </label>
                  <button
                    type="button"
                    onClick={handleEnhancePrompt}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#60a5fa',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Sparkles size={13} />
                    <span>Magic Enhance Prompt</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="Describe your scene or character in detail (e.g. An Indian farmer walking with a staff beside a sacred river at golden sunset, 4k ultra detailed cinematic cartoon)..."
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    color: '#fff',
                    fontSize: '0.86rem',
                    outline: 'none',
                    resize: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Style Presets */}
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '8px' }}>
                  Artistic Style Presets
                </label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {[
                    'Village Cinematic',
                    '3D Pixar / Cartoon',
                    'Anime & Webtoon',
                    'Indian Mythology',
                    'Vector Flat 2D',
                    'Cyberpunk Sci-Fi',
                    'Realistic Photography',
                    'Watercolor Concept'
                  ].map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setImageStyle(st)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '20px',
                        border: imageStyle === st ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: imageStyle === st ? 'rgba(66, 133, 244, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                        color: imageStyle === st ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio & Resolution */}
              <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '6px' }}>
                    Aspect Ratio
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['16:9', '9:16', '1:1', '4:3'].map(ar => (
                      <button
                        key={ar}
                        type="button"
                        onClick={() => setImageAspect(ar)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: imageAspect === ar ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                          backgroundColor: imageAspect === ar ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                          color: '#fff',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ marginLeft: 'auto' }}>
                  <button
                    type="button"
                    disabled={isGeneratingImage}
                    onClick={handleGenerateImage}
                    style={{
                      height: '42px',
                      padding: '0 24px',
                      borderRadius: '10px',
                      backgroundColor: '#4285F4',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 14px rgba(66, 133, 244, 0.3)'
                    }}
                  >
                    <Wand2 size={16} />
                    <span>{isGeneratingImage ? 'Synthesizing...' : 'Generate Art (Free)'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Generated Showcase Gallery */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                  Generated Image Gallery ({generatedImages.length})
                </h3>
                <span style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.45)' }}>
                  All generated art is saved and available across your projects
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '18px' }}>
                {generatedImages.map(img => (
                  <div
                    key={img.id}
                    style={{
                      borderRadius: '14px',
                      backgroundColor: '#111215',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    <div style={{ aspectRatio: img.aspectRatio === '9:16' ? '9/16' : '16/9', width: '100%', backgroundColor: '#000', position: 'relative' }}>
                      <img src={img.url} alt={img.prompt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <span style={{ position: 'absolute', top: '8px', left: '8px', backgroundColor: 'rgba(0,0,0,0.65)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.64rem', fontWeight: 800, color: '#60a5fa' }}>
                        {img.style}
                      </span>
                    </div>
                    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <p style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.8)', margin: 0, lineHeight: 1.4, maxHeight: '42px', overflow: 'hidden' }}>
                        "{img.prompt}"
                      </p>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => navigate(`/studio?bg=${encodeURIComponent(img.url)}&mode=timeline`)}
                          style={{
                            flex: 1,
                            padding: '6px 8px',
                            borderRadius: '6px',
                            backgroundColor: '#4285F4',
                            color: '#fff',
                            border: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          Use in Studio
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(img.prompt);
                            showToast('Prompt copied to clipboard!', 'success');
                          }}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(255,255,255,0.05)',
                            color: 'rgba(255,255,255,0.8)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            fontSize: '0.72rem',
                            cursor: 'pointer'
                          }}
                        >
                          <Copy size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* -------------------- TAB 3: AUDIO GENERATION -------------------- */}
        {activeTab === 'audio' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                AI Voiceover & Audio Engine
              </h1>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Synthesize ultra-realistic dialogue for your 2D animation characters with natural cadence.
              </p>
            </div>

            <div style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '8px' }}>
                  Character Dialogue & Voiceover Script
                </label>
                <textarea
                  rows={4}
                  value={ttsText}
                  onChange={(e) => setTtsText(e.target.value)}
                  placeholder="Type dialogue for your character..."
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    color: '#fff',
                    fontSize: '0.88rem',
                    outline: 'none',
                    resize: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Voice Actor Selector */}
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '10px' }}>
                  Select Voice Model
                </label>
                <div className="atd-voices-grid">
                  {[
                    { id: 'Rohan', name: 'Rohan', style: 'Energetic Villager (Hindi/Eng)', lang: 'Hindi / English' },
                    { id: 'Priya', name: 'Priya', style: 'Warm Storyteller', lang: 'English' },
                    { id: 'Kabir', name: 'Kabir', style: 'Elder Sage / King', lang: 'Hindi' },
                    { id: 'Elara', name: 'Elara', style: 'Cinematic Narrator', lang: 'English' }
                  ].map(v => (
                    <div
                      key={v.id}
                      onClick={() => setTtsVoice(v.id)}
                      style={{
                        padding: '12px',
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: ttsVoice === v.id ? '#4285F4' : 'rgba(255, 255, 255, 0.08)',
                        backgroundColor: ttsVoice === v.id ? 'rgba(66, 133, 244, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#fff' }}>{v.name}</span>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.5)' }}>{v.style}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Synthesize / Upload Controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    ref={dashAudioUploadRef}
                    type="file"
                    accept="audio/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = URL.createObjectURL(file);
                      setAudioUrl(url);
                      setAudioTrackName(file.name);
                      showToast(`Loaded "${file.name}"`, 'success');
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => dashAudioUploadRef.current?.click()}
                    style={{
                      padding: '9px 14px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(255, 255, 255, 0.06)',
                      color: '#e2e8f0',
                      border: '1px solid rgba(255, 255, 255, 0.14)',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Upload size={15} />
                    <span>Upload Audio File</span>
                  </button>

                  {SFX_PRESETS.slice(0, 2).map((sfx) => (
                    <button
                      key={sfx.id}
                      type="button"
                      onClick={() => {
                        const url = createSynthesizedWavUrl({ presetId: sfx.id, durationSec: sfx.durationSec });
                        setAudioUrl(url);
                        setAudioTrackName(`SFX: ${sfx.label}.wav`);
                        showToast(`Synthesized "${sfx.label}" WAV`, 'success');
                      }}
                      style={{
                        padding: '9px 12px',
                        borderRadius: '10px',
                        backgroundColor: 'rgba(255, 255, 255, 0.04)',
                        color: '#c4b5fd',
                        border: '1px solid rgba(168, 85, 247, 0.25)',
                        fontWeight: 700,
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      + {sfx.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={isSynthesizing}
                  onClick={() => {
                    if (!ttsText.trim()) {
                      showToast('Enter dialogue script text first', 'error');
                      return;
                    }
                    setIsSynthesizing(true);
                    stopDialogue();
                    if (dashAudioElRef.current) dashAudioElRef.current.pause();
                    const dur = Math.max(2.2, Math.min(8.0, ttsText.trim().length * 0.06));
                    const wavUrl = createSynthesizedWavUrl({ presetId: 'voice_cadence', durationSec: dur, seedText: `${ttsVoice}:${ttsText}` });
                    setAudioUrl(wavUrl);
                    setAudioTrackName(`${ttsVoice} - Dialogue Track.wav`);
                    speakDialogue({
                      text: ttsText,
                      voiceId: ttsVoice,
                      volume: 85,
                      onStart: () => {
                        setIsSynthesizing(false);
                        setIsAudioPlaying(true);
                      },
                      onEnd: () => {
                        setIsSynthesizing(false);
                        setIsAudioPlaying(false);
                      }
                    });
                    showToast(`Synthesized & playing dialogue with ${ttsVoice}`, 'success');
                  }}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '10px',
                    backgroundColor: '#4285F4',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Volume2 size={16} />
                  <span>{isSynthesizing ? 'Synthesizing...' : 'Generate & Play Voice Audio'}</span>
                </button>
              </div>

              {audioUrl && (
                <div style={{
                  padding: '14px 18px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(66, 133, 244, 0.1)',
                  border: '1px solid rgba(66, 133, 244, 0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          if (isAudioPlaying) {
                            stopDialogue();
                            if (dashAudioElRef.current) dashAudioElRef.current.pause();
                            setIsAudioPlaying(false);
                            return;
                          }
                          if (audioTrackName.startsWith('SFX:') || !audioTrackName.includes('Dialogue Track.wav')) {
                            if (!dashAudioElRef.current || dashAudioElRef.current.src !== audioUrl) {
                              dashAudioElRef.current = new window.Audio(audioUrl);
                            }
                            dashAudioElRef.current.onended = () => setIsAudioPlaying(false);
                            dashAudioElRef.current.play().then(() => setIsAudioPlaying(true)).catch(() => setIsAudioPlaying(false));
                          } else {
                            speakDialogue({
                              text: ttsText,
                              voiceId: ttsVoice,
                              volume: 85,
                              onStart: () => setIsAudioPlaying(true),
                              onEnd: () => setIsAudioPlaying(false)
                            });
                          }
                        }}
                        title={isAudioPlaying ? 'Stop playback' : 'Play synthesized audio'}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          backgroundColor: isAudioPlaying ? '#dc2626' : '#4285F4',
                          border: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          flexShrink: 0
                        }}
                      >
                        {isAudioPlaying ? <Pause size={14} fill="#fff" color="#fff" /> : <Play size={14} fill="#fff" color="#fff" />}
                      </button>
                      <div>
                        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#fff', display: 'block' }}>
                          {audioTrackName || `${ttsVoice} - Dialogue Track`}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.55)' }}>
                          {isAudioPlaying ? 'Playing live audio preview...' : 'Ready for playback, download, or Studio Timeline Sync'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <a
                        href={audioUrl}
                        download={audioTrackName || 'animdraft-voiceover.wav'}
                        style={{
                          padding: '7px 12px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(16, 185, 129, 0.16)',
                          border: '1px solid rgba(16, 185, 129, 0.4)',
                          color: '#34d399',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          textDecoration: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <Download size={13} />
                        <span>Download</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => navigate(`/studio?mode=timeline&tab=audio-gen&voiceText=${encodeURIComponent(ttsText)}&voiceVoice=${encodeURIComponent(ttsVoice)}`)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: '8px',
                          backgroundColor: '#4285F4',
                          color: '#fff',
                          border: 'none',
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        Import to Studio Canvas
                      </button>
                    </div>
                  </div>

                  <audio
                    ref={dashAudioElRef}
                    controls
                    src={audioUrl}
                    style={{ width: '100%', height: '34px' }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* -------------------- TAB 4: AI VIDEO GENERATION -------------------- */}
        {activeTab === 'videos' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                AI Video Generator
              </h1>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Synthesize high-definition motion video scenes from descriptive prompts.
              </p>
            </div>

            <div style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '8px' }}>
                  Video Prompt Description
                </label>
                <textarea
                  rows={3}
                  value={videoPrompt}
                  onChange={(e) => setVideoPrompt(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    color: '#fff',
                    fontSize: '0.88rem',
                    outline: 'none',
                    resize: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  disabled={isGeneratingVideo}
                  onClick={() => {
                    setIsGeneratingVideo(true);
                    showToast('Generating AI Video sequence...', 'info');
                    setTimeout(() => {
                      setIsGeneratingVideo(false);
                      setGeneratedVideo('/assets/media/videos/animation-studio.mp4');
                      showToast('Video synthesized successfully!', 'success');
                    }, 2500);
                  }}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '10px',
                    backgroundColor: '#4285F4',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Film size={16} />
                  <span>{isGeneratingVideo ? 'Synthesizing Video...' : 'Generate Video (100% Free Unlimited)'}</span>
                </button>
              </div>

              {generatedVideo && (
                <div style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#000' }}>
                  <video
                    src={generatedVideo}
                    autoPlay
                    loop
                    muted
                    controls
                    style={{ width: '100%', maxHeight: '420px', objectFit: 'contain' }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* -------------------- TAB 5: AI STORY WRITER -------------------- */}
        {activeTab === 'story' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                AI Story & Script Writer
              </h1>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Draft 6-chapter video scripts and animation story arcs instantly.
              </p>
            </div>

            <div style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '8px' }}>
                  Story Core Concept
                </label>
                <textarea
                  rows={3}
                  value={storyPrompt}
                  onChange={(e) => setStoryPrompt(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    color: '#fff',
                    fontSize: '0.88rem',
                    outline: 'none',
                    resize: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  disabled={isGeneratingStory}
                  onClick={() => {
                    setIsGeneratingStory(true);
                    showToast('Generating 6-chapter animation script...', 'info');
                    setTimeout(() => {
                      setIsGeneratingStory(false);
                      setGeneratedStory({
                        title: 'The Legend of the Sacred Stream',
                        chapters: [
                          'Chapter 1: The Whispering Water - Deepak senses the river frequency.',
                          'Chapter 2: The Talisman Awakes - Ancient glyphs glow in golden light.',
                          'Chapter 3: Journey Across the Mist - Facing the forest guardians.',
                          'Chapter 4: The Forgotten Bell - The village temple chimes after 30 years.',
                          'Chapter 5: Gathering of the Villagers - Celebration at the banyan tree.',
                          'Chapter 6: The Eternal Harmony - The beacon of peace is restored.'
                        ]
                      });
                      showToast('Script generated successfully!', 'success');
                    }, 1800);
                  }}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '10px',
                    backgroundColor: '#4285F4',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <PenLine size={16} />
                  <span>{isGeneratingStory ? 'Writing Script...' : 'Generate Full Script'}</span>
                </button>
              </div>

              {generatedStory && (
                <div style={{
                  padding: '20px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                      {generatedStory.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => navigate('/studio?mode=cineprompt')}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '8px',
                        backgroundColor: '#4285F4',
                        color: '#fff',
                        border: 'none',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      Export to Storyboard Studio
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {generatedStory.chapters.map((ch, idx) => (
                      <div key={idx} style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.02)', fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.8)' }}>
                        {ch}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* -------------------- TAB 5.5: SEO WRITER VIEW -------------------- */}
        {activeTab === 'seo' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                  AI SEO &amp; YouTube Title Optimizer
                </h1>
                <span style={{ backgroundColor: 'rgba(66, 133, 244, 0.15)', color: '#60a5fa', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '6px' }}>
                  High-CTR Optimizer
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Generate viral YouTube animation titles, algorithm-ranked video descriptions, and high-converting keyword tags.
              </p>
            </div>

            <div style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px'
            }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '8px' }}>
                  Animation Topic or Main Keyword
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    value={seoKeyword}
                    onChange={(e) => setSeoKeyword(e.target.value)}
                    placeholder="e.g. Village Animated Cartoon Story Hindi, Deepak and the Tiger..."
                    style={{
                      flex: 1,
                      backgroundColor: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '10px',
                      padding: '10px 14px',
                      color: '#fff',
                      fontSize: '0.86rem',
                      outline: 'none'
                    }}
                  />
                  <button
                    type="button"
                    disabled={isGeneratingSeo}
                    onClick={handleGenerateSeo}
                    style={{
                      padding: '0 22px',
                      borderRadius: '10px',
                      backgroundColor: '#4285F4',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <Sparkles size={15} />
                    <span>{isGeneratingSeo ? 'Optimizing...' : 'Generate Viral SEO'}</span>
                  </button>
                </div>
              </div>

              {generatedSeo && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '10px' }}>
                  {/* Viral Titles */}
                  <div>
                    <h4 style={{ fontSize: '0.84rem', fontWeight: 800, color: '#60a5fa', marginBottom: '10px' }}>
                      🔥 Top 5 High-CTR YouTube Titles
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {generatedSeo.titles.map((t, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '10px 14px',
                            borderRadius: '8px',
                            backgroundColor: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px'
                          }}
                        >
                          <span style={{ fontSize: '0.84rem', color: '#fff', fontWeight: 600 }}>{t}</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(t);
                              showToast('Title copied!', 'success');
                            }}
                            style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', padding: '4px' }}
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Description Box */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h4 style={{ fontSize: '0.84rem', fontWeight: 800, color: '#60a5fa', margin: 0 }}>
                        📝 Algorithm-Ranked Video Description
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedSeo.description);
                          showToast('Description copied!', 'success');
                        }}
                        style={{ background: 'none', border: 'none', color: '#60a5fa', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Copy size={13} />
                        <span>Copy Description</span>
                      </button>
                    </div>
                    <textarea
                      readOnly
                      rows={7}
                      value={generatedSeo.description}
                      style={{
                        width: '100%',
                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        color: 'rgba(255, 255, 255, 0.85)',
                        fontSize: '0.82rem',
                        outline: 'none',
                        resize: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {/* Viral Tags */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h4 style={{ fontSize: '0.84rem', fontWeight: 800, color: '#60a5fa', margin: 0 }}>
                        🏷️ High-Volume Keyword Tags
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedSeo.tags.join(', '));
                          showToast('Tags copied to clipboard!', 'success');
                        }}
                        style={{ background: 'none', border: 'none', color: '#60a5fa', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Copy size={13} />
                        <span>Copy All Tags</span>
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {generatedSeo.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '14px',
                            backgroundColor: 'rgba(66, 133, 244, 0.12)',
                            color: '#60a5fa',
                            border: '1px solid rgba(66, 133, 244, 0.25)',
                            fontSize: '0.74rem',
                            fontWeight: 600
                          }}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* -------------------- TAB 6: YOUTUBE & AI CHANNEL GURU -------------------- */}
        {activeTab === 'youtube' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                AI Channel Guru
              </h1>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Analyze animation channel virality, optimize CTR with AI titles, and plan content.
              </p>
            </div>

            <div style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              height: '520px'
            }}>
              {/* Chat Messages */}
              <div style={{
                flex: 1,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                paddingRight: '6px'
              }}>
                {guruMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    style={{
                      alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '80%',
                      padding: '12px 16px',
                      borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                      backgroundColor: msg.sender === 'user' ? '#4285F4' : 'rgba(255, 255, 255, 0.06)',
                      color: '#fff',
                      fontSize: '0.84rem',
                      lineHeight: 1.5
                    }}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="Ask Channel Guru for viral video ideas, thumbnail feedback..."
                  value={guruInput}
                  onChange={(e) => setGuruInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && guruInput.trim()) {
                      const userTxt = guruInput.trim();
                      setGuruMessages(prev => [...prev, { sender: 'user', text: userTxt }]);
                      setGuruInput('');
                      setTimeout(() => {
                        setGuruMessages(prev => [
                          ...prev,
                          {
                            sender: 'guru',
                            text: `Great concept! For "${userTxt}", high retention comes from a 3-second visual hook. I recommend placing Deepak at the center of the frame in an "Over-the-shoulder" wide shot with high contrast sunset lighting. Target Title: "The Mystery of the River Village That Disappeared | Full Hindi 3D Animation"`
                          }
                        ]);
                      }, 1000);
                    }
                  }}
                  style={{
                    flex: 1,
                    height: '42px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    padding: '0 14px',
                    color: '#fff',
                    fontSize: '0.86rem',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!guruInput.trim()) return;
                    const userTxt = guruInput.trim();
                    setGuruMessages(prev => [...prev, { sender: 'user', text: userTxt }]);
                    setGuruInput('');
                    setTimeout(() => {
                      setGuruMessages(prev => [
                        ...prev,
                        {
                          sender: 'guru',
                          text: `Great concept! For "${userTxt}", high retention comes from a 3-second visual hook. I recommend placing Deepak at the center of the frame with high contrast sunset lighting. Target Title: "The Mystery of the River Village | Full Animation"`
                        }
                      ]);
                    }, 1000);
                  }}
                  style={{
                    height: '42px',
                    padding: '0 18px',
                    borderRadius: '10px',
                    backgroundColor: '#4285F4',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {/* -------------------- TAB 7: TRASH VIEW -------------------- */}
        {activeTab === 'trash' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                Trash
              </h1>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Items in trash can be restored back to your Project Library or deleted permanently.
              </p>
            </div>

            {trashList.length === 0 ? (
              <div style={{
                padding: '60px 20px',
                textAlign: 'center',
                backgroundColor: '#111215',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px'
              }}>
                <Trash2 size={36} color="rgba(255, 255, 255, 0.25)" />
                <span style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.6)', fontWeight: 700 }}>Trash is Empty</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {trashList.map(proj => (
                  <div
                    key={proj.id}
                    style={{
                      padding: '14px 18px',
                      borderRadius: '12px',
                      backgroundColor: '#111215',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: '0.86rem', fontWeight: 800, margin: '0 0 2px 0' }}>{proj.title}</h4>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.45)' }}>{proj.type} • {proj.category}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => handleRestoreFromTrash(proj.id)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(66, 133, 244, 0.15)',
                          color: '#60a5fa',
                          border: 'none',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePermanently(proj.id)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(239, 68, 68, 0.15)',
                          color: '#ef4444',
                          border: 'none',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Delete Forever
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* -------------------- TAB 8: HELP & SUPPORT -------------------- */}
        {activeTab === 'help' && (
          <div className="atd-dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                Help & Support Center
              </h1>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Learn how to master AnimDraft Studio tools, rig custom characters, and generate 4K films.
              </p>
            </div>

            <div className="atd-help-grid">
              <div 
                onClick={() => navigate('/video-tutorials')}
                style={{
                  padding: '22px',
                  borderRadius: '14px',
                  backgroundColor: '#111215',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  cursor: 'pointer'
                }}
              >
                <Film size={24} color="#4285F4" style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '0.94rem', fontWeight: 800, margin: '0 0 6px 0' }}>Video Tutorials</h3>
                <p style={{ fontSize: '0.74rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0, lineHeight: 1.4 }}>
                  Watch step-by-step masterclasses on building multi-shot animated movies.
                </p>
              </div>

              <div 
                onClick={() => navigate('/contact-us')}
                style={{
                  padding: '22px',
                  borderRadius: '14px',
                  backgroundColor: '#111215',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  cursor: 'pointer'
                }}
              >
                <HelpCircle size={24} color="#10b981" style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '0.94rem', fontWeight: 800, margin: '0 0 6px 0' }}>Contact Support</h3>
                <p style={{ fontSize: '0.74rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0, lineHeight: 1.4 }}>
                  Talk to our engineering team for custom model training and enterprise tools.
                </p>
              </div>

              <div 
                onClick={() => navigate('/blog')}
                style={{
                  padding: '22px',
                  borderRadius: '14px',
                  backgroundColor: '#111215',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  cursor: 'pointer'
                }}
              >
                <PenLine size={24} color="#f59e0b" style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '0.94rem', fontWeight: 800, margin: '0 0 6px 0' }}>Creator Guides</h3>
                <p style={{ fontSize: '0.74rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0, lineHeight: 1.4 }}>
                  Read in-depth articles on prompt engineering, character rigging, and lighting.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* -------------------- 3. CREATE PROJECT MODAL -------------------- */}
      {isCreateModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '560px',
            backgroundColor: '#131518',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: '#4285F4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Plus size={18} color="#fff" strokeWidth={2.5} />
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: '#fff' }}>
                  Create New Studio Project
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255, 255, 255, 0.5)',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Project Type Picker */}
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '8px' }}>
                  Select Project Engine
                </label>
                <div className="atd-modal-grid-3">
                  {[
                    { id: 'ANIMATION', title: 'Animation Studio', desc: '2D Characters & Timeline' },
                    { id: 'STORYBOARD', title: 'Cinema Studio', desc: 'Prompt to Film Pipeline' },
                    { id: 'IMAGE', title: 'AI Art & Image', desc: 'Concept Art Generator' }
                  ].map(t => (
                    <div
                      key={t.id}
                      onClick={() => setNewProjectType(t.id)}
                      style={{
                        padding: '12px 10px',
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: newProjectType === t.id ? '#4285F4' : 'rgba(255, 255, 255, 0.08)',
                        backgroundColor: newProjectType === t.id ? 'rgba(66, 133, 244, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        textAlign: 'center'
                      }}
                    >
                      <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fff' }}>{t.title}</span>
                      <span style={{ fontSize: '0.64rem', color: 'rgba(255, 255, 255, 0.5)' }}>{t.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '8px' }}>
                  Project Title
                </label>
                <input
                  type="text"
                  value={newProjectTitle}
                  onChange={(e) => setNewProjectTitle(e.target.value)}
                  placeholder="e.g. Deepak and the Ancient River Legend"
                  style={{
                    width: '100%',
                    height: '40px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    padding: '0 14px',
                    color: '#fff',
                    fontSize: '0.86rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Aspect Ratio Picker */}
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '8px' }}>
                  Target Aspect Ratio
                </label>
                <div className="atd-modal-grid-3">
                  {[
                    { value: '16:9', label: '16:9 (Landscape YouTube)' },
                    { value: '9:16', label: '9:16 (Shorts / Reels)' },
                    { value: '1:1', label: '1:1 (Square Post)' }
                  ].map(a => (
                    <button
                      key={a.value}
                      type="button"
                      onClick={() => setNewProjectAspect(a.value)}
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        border: '1px solid',
                        borderColor: newProjectAspect === a.value ? '#4285F4' : 'rgba(255, 255, 255, 0.08)',
                        backgroundColor: newProjectAspect === a.value ? 'rgba(66, 133, 244, 0.15)' : 'transparent',
                        color: newProjectAspect === a.value ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '16px 24px',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '10px',
              backgroundColor: '#101215'
            }}>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '9px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCreateProject}
                style={{
                  padding: '9px 24px',
                  borderRadius: '9px',
                  backgroundColor: '#4285F4',
                  border: 'none',
                  color: '#fff',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(66, 133, 244, 0.3)'
                }}
              >
                Launch Studio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: toast.type === 'error' ? '#ef4444' : toast.type === 'success' ? '#10b981' : '#4285F4',
          color: '#fff',
          padding: '10px 18px',
          borderRadius: '10px',
          fontSize: '0.82rem',
          fontWeight: 700,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          zIndex: 200,
          animation: 'fadeIn 0.2s ease'
        }}>
          <Sparkles size={15} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
