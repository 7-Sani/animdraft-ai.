import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  Clapperboard,
  Sparkles,
  Film,
  Camera,
  RefreshCw,
  RotateCcw,
  Download,
  Share2,
  Plus,
  Trash2,
  Pencil,
  Check,
  ChevronRight,
  ChevronDown,
  Layers,
  Volume2,
  VolumeX,
  Sliders,
  X,
  ArrowRight,
  ArrowLeft,
  Upload,
  Maximize2,
  Eye,
  Loader2,
  Settings
} from 'lucide-react';
import {
  CINEMA_VOICES,
  RESOLUTION_OPTIONS,
  INITIAL_CINEMA_PROJECT,
  PRESET_STORIES,
  generateDynamicCinemaProject
} from '../../data/cinemaDefaultData';
import { templatesData } from '../../data/templatesData';
import EditSceneModal from './EditSceneModal';

const STORAGE_KEY = 'animdraft_cinema_project';

export default function CinemaStudio({
  isFullscreenMode = false,
  onNavigateToTimeline = null,
  showToast = () => {}
}) {
  const navigate = useNavigate();

  // Load project from localStorage or use default
  const [project, setProject] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.chapters && parsed.chapters.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load cinema project from localStorage', e);
    }
    return INITIAL_CINEMA_PROJECT;
  });

  const location = useLocation();

  // Helper to map route or query param to step index
  const getStepFromLocation = () => {
    const p = location.pathname.toLowerCase();
    if (p.includes('/script-review')) return 1;
    if (p.includes('/characters')) return 2;
    if (p.includes('/board')) return 3;
    if (p.includes('/video')) return 4;
    if (p.includes('/prompt')) return 0;

    const search = new URLSearchParams(location.search);
    const stepParam = search.get('step');
    if (stepParam) {
      if (stepParam === '1' || stepParam === 'script') return 1;
      if (stepParam === '2' || stepParam === 'characters') return 2;
      if (stepParam === '3' || stepParam === 'storyboard' || stepParam === 'board') return 3;
      if (stepParam === '4' || stepParam === 'video') return 4;
      if (stepParam === '0' || stepParam === 'prompt') return 0;
    }
    return 0;
  };

  const [currentStep, setCurrentStepState] = useState(getStepFromLocation);

  const setCurrentStep = (newStep) => {
    setCurrentStepState(newStep);
    const p = location.pathname.toLowerCase();
    if (p.includes('/storyboard') || p.includes('/storyboard')) {
      const stepRoutes = [
        '/storyBoard/prompt',
        '/storyBoard/script-review',
        '/storyBoard/characters',
        '/storyBoard/board',
        '/storyBoard/video'
      ];
      navigate(stepRoutes[newStep] || '/storyBoard/prompt');
    }
  };

  useEffect(() => {
    const s = getStepFromLocation();
    setCurrentStepState(s);
  }, [location.pathname, location.search]);

  // Generation Loading Modal state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState(0);
  const [processingText, setProcessingText] = useState('Analyzing cinematic prompt...');

  // Step 0: Prompt configuration states
  const [promptInput, setPromptInput] = useState(project.prompt || '');
  const [durationMinutes, setDurationMinutes] = useState(project.durationMinutes || 2);
  const [aspectRatio, setAspectRatio] = useState(project.aspectRatio || '16:9');
  const [storyAudioMode, setStoryAudioMode] = useState(project.storyMode || 'Dialogue');
  const [selectedVoiceId, setSelectedVoiceId] = useState(project.voiceId || 'rohan');
  const [selectedTemplateId, setSelectedTemplateId] = useState(project.styleTemplateId || 2000335);

  // Voice Preview Web Speech Synthesizer
  const [playingVoiceId, setPlayingVoiceId] = useState(null);

  // Step 1: Script Review editing states
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingSynopsis, setIsEditingSynopsis] = useState(false);
  const [editingChapterTitleId, setEditingChapterTitleId] = useState(null);
  const [editingSceneField, setEditingSceneField] = useState({});
  const [collapsedChapters, setCollapsedChapters] = useState({});
  const [isRegenOptionsOpen, setIsRegenOptionsOpen] = useState(false);
  const [regenLanguage, setRegenLanguage] = useState('Hinglish');
  const [regenTone, setRegenTone] = useState('Dramatic');
  const [regenLength, setRegenLength] = useState('Standard (5m)');
  const [isRegeneratingScript, setIsRegeneratingScript] = useState(false);

  // Step 2: Characters Turnaround Modal state
  const [turnaroundChar, setTurnaroundChar] = useState(null);
  const [turnaroundAngle, setTurnaroundAngle] = useState('front');
  const [isAddCharModalOpen, setIsAddCharModalOpen] = useState(false);
  const [newCharName, setNewCharName] = useState('');
  const [newCharRole, setNewCharRole] = useState('Supporting Ally');
  const [newCharVoice, setNewCharVoice] = useState('rohan');

  // Step 3: Storyboard Sequences states
  const [editingSceneItem, setEditingSceneItem] = useState(null);
  const [editingChapterId, setEditingChapterId] = useState(null);
  const [expandedPrompts, setExpandedPrompts] = useState({});
  const [generatingVideoScenes, setGeneratingVideoScenes] = useState({});
  const [isOneClickGenerating, setIsOneClickGenerating] = useState(false);

  // Multi-Track Timeline Sync
  const [timelineClips, setTimelineClips] = useState(() => {
    if (project.chapters?.[0]?.scenes?.length) {
      return project.chapters[0].scenes.slice(0, 3);
    }
    return [];
  });

  // Step 4: Master Video Production states
  const [masterPlaying, setMasterPlaying] = useState(false);
  const [masterQuality, setMasterQuality] = useState(project.quality || '1080p (HD)');
  const [activeMasterSceneIdx, setActiveMasterSceneIdx] = useState(0);
  const [isRenderingFinal, setIsRenderingFinal] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const masterVideoRef = useRef(null);

  // Save project to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch (e) {
      console.error('Failed to save cinema project to localStorage', e);
    }
  }, [project]);

  // All scenes flat list
  const allScenes = useMemo(() => {
    return (project.chapters || []).flatMap(c => c.scenes || []);
  }, [project.chapters]);

  // Reset to default sample project
  const handleResetProject = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProject(INITIAL_CINEMA_PROJECT);
    setPromptInput(INITIAL_CINEMA_PROJECT.prompt);
    setDurationMinutes(INITIAL_CINEMA_PROJECT.durationMinutes);
    setAspectRatio(INITIAL_CINEMA_PROJECT.aspectRatio);
    setStoryAudioMode(INITIAL_CINEMA_PROJECT.storyMode);
    setSelectedVoiceId(INITIAL_CINEMA_PROJECT.voiceId);
    setSelectedTemplateId(INITIAL_CINEMA_PROJECT.styleTemplateId);
    setTimelineClips(INITIAL_CINEMA_PROJECT.chapters[0].scenes.slice(0, 3));
    setCurrentStep(0);
    showToast('Reset project to default sample story!', 'info');
  };

  // Quick select preset story
  const handleSelectPresetStory = (preset) => {
    setPromptInput(preset.prompt);
    setDurationMinutes(preset.duration);
    setAspectRatio(preset.aspect);
    setSelectedTemplateId(preset.styleId);
    setSelectedVoiceId(preset.voiceId);
    showToast(`Loaded "${preset.label}" preset!`, 'success');
  };

  // Web Speech API Voice Sample Preview
  const handlePlayVoiceSample = (voice) => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech synthesis not supported in this browser', 'info');
      return;
    }

    if (playingVoiceId === voice.id) {
      window.speechSynthesis.cancel();
      setPlayingVoiceId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(voice.sampleText);
    utterance.rate = 0.95;
    utterance.pitch = voice.gender === 'Female' ? 1.15 : 0.95;

    utterance.onstart = () => setPlayingVoiceId(voice.id);
    utterance.onend = () => setPlayingVoiceId(null);
    utterance.onerror = () => setPlayingVoiceId(null);

    window.speechSynthesis.speak(utterance);
    showToast(`Playing ${voice.name} voice preview (${voice.lang})`, 'info');
  };

  // Step 0: Generate Script & Storyboard from Prompt
  const handleStartCreation = () => {
    if (!promptInput.trim()) {
      showToast('Please describe your story idea or script prompt first.', 'error');
      return;
    }

    setIsProcessing(true);
    setProcessingStage(0);
    setProcessingText('Analyzing cinematic prompt & narrative tone...');

    const stages = [
      'Analyzing cinematic prompt & narrative tone...',
      'Structuring 3-act narrative script and scene beats...',
      'Casting consistent character models with LoRA...',
      'Synthesizing multi-camera storyboard panels & angles...',
      'Compiling sequence into production timeline...'
    ];

    let current = 0;
    const interval = setInterval(() => {
      current++;
      if (current < stages.length) {
        setProcessingStage(current);
        setProcessingText(stages[current]);
      } else {
        clearInterval(interval);
        const newProj = generateDynamicCinemaProject({
          prompt: promptInput,
          durationMinutes,
          aspectRatio,
          styleTemplateId: selectedTemplateId,
          voiceId: selectedVoiceId
        });

        setProject(newProj);
        setTimelineClips(newProj.chapters[0].scenes.slice(0, 3));
        setIsProcessing(false);
        setCurrentStep(1); // Advance to Script Review
        showToast('Script, Characters, and Storyboard synthesized successfully!', 'success');
      }
    }, 650);
  };

  const handleUpdateSceneInline = (chapterId, sceneId, updates) => {
    setProject(prev => ({
      ...prev,
      chapters: prev.chapters.map(ch => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          scenes: ch.scenes.map(sc => sc.id === sceneId ? { ...sc, ...updates } : sc)
        };
      })
    }));
  };

  const handleDeleteScene = (chapterId, sceneId) => {
    setProject(prev => ({
      ...prev,
      chapters: prev.chapters.map(ch => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          scenes: ch.scenes.filter(sc => sc.id !== sceneId)
        };
      })
    }));
    setTimelineClips(prev => prev.filter(sc => sc.id !== sceneId));
    showToast('Deleted sequence from storyboard', 'info');
  };

  const handleAddNewScene = (chapterId) => {
    const chapter = project.chapters.find(c => c.id === chapterId);
    if (!chapter) return;

    const totalScenes = allScenes.length + 1;
    const newScene = {
      id: `c-sc-${Date.now()}`,
      seq: totalScenes,
      title: `Sequence ${totalScenes}`,
      desc: 'Hero contemplates next steps in front of ancient landmark.',
      scenePrompt: `Hero standing amidst lush cinematic landscape, Sequence ${totalScenes}, 8k render, masterpiece`,
      videoPrompt: 'Camera pulls back in slow tracking motion',
      narration: 'And with the path chosen, there was no turning back.',
      dialogues: [
        { subject: 'Hero', emotion: 'Resolute', dialogue: 'We press forward together.' }
      ],
      camera: 'Wide Shot',
      angle: 'Eye Level',
      duration: '5.0s',
      img: 'https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp',
      videoUrl: 'https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4',
      mediaMode: 'image',
      videoResolution: '1080',
      imageStatus: 'Ready',
      videoStatus: 'Ready'
    };

    setProject(prev => ({
      ...prev,
      chapters: prev.chapters.map(ch => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          scenes: [...ch.scenes, newScene]
        };
      })
    }));

    showToast(`Added Sequence ${totalScenes} to ${chapter.title}!`, 'success');
  };

  // Step 1: Regeneration Options execution
  const handleConfirmRegenerateScript = () => {
    setIsRegeneratingScript(true);
    showToast(`Regenerating script with Tone: ${regenTone}, Lang: ${regenLanguage}...`, 'info');

    setTimeout(() => {
      setIsRegeneratingScript(false);
      setIsRegenOptionsOpen(false);
      showToast('Script successfully regenerated with updated narrative tone!', 'success');
    }, 1200);
  };

  // Step 2: Characters handlers
  const handleAddCustomCharacter = () => {
    if (!newCharName.trim()) {
      showToast('Please enter a character name', 'error');
      return;
    }

    const newChar = {
      id: `char-${Date.now()}`,
      name: newCharName.trim(),
      role: newCharRole,
      consistency: 0.97,
      voice: newCharVoice,
      img: 'https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp',
      frontImg: 'https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp',
      sideImg: 'https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp',
      angle34Img: 'https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp',
      desc: `A brave member of the cast acting as ${newCharRole}.`
    };

    setProject(prev => ({
      ...prev,
      characters: [...prev.characters, newChar]
    }));

    setIsAddCharModalOpen(false);
    setNewCharName('');
    showToast(`Added ${newChar.name} to character cast!`, 'success');
  };

  // Step 3: Storyboard handlers
  const toggleMediaMode = (chapterId, sceneId, mode) => {
    setProject(prev => ({
      ...prev,
      chapters: prev.chapters.map(ch => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          scenes: ch.scenes.map(sc => sc.id === sceneId ? { ...sc, mediaMode: mode } : sc)
        };
      })
    }));
  };

  const handleChangeResolution = (chapterId, sceneId, res) => {
    setProject(prev => ({
      ...prev,
      chapters: prev.chapters.map(ch => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          scenes: ch.scenes.map(sc => sc.id === sceneId ? { ...sc, videoResolution: res } : sc)
        };
      })
    }));
  };

  // Single Scene Video Generation
  const handleGenerateSceneVideo = (chapterId, sceneId) => {
    const scene = allScenes.find(s => s.id === sceneId);
    if (!scene) return;

    setGeneratingVideoScenes(prev => ({ ...prev, [sceneId]: true }));
    showToast(`Synthesizing ${scene.videoResolution || '1080'}p motion video for ${scene.title}...`, 'info');

    setTimeout(() => {
      setProject(prev => ({
        ...prev,
        chapters: prev.chapters.map(ch => {
          if (ch.id !== chapterId) return ch;
          return {
            ...ch,
            scenes: ch.scenes.map(sc => sc.id === sceneId ? {
              ...sc,
              videoStatus: 'Ready',
              mediaMode: 'video'
            } : sc)
          };
        })
      }));
      setGeneratingVideoScenes(prev => ({ ...prev, [sceneId]: false }));
      showToast(`${scene.title} video generated successfully!`, 'success');
    }, 1800);
  };

  // Single Scene Image Plate Generation
  const handleGenerateSceneImage = (chapterId, sceneId) => {
    showToast('Regenerating image plate with neural diffusion...', 'info');

    const alternativePlates = [
      'https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/2.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/3.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/7.webp',
      'https://assets.autodraft.in/custom-models/CM2000335/templates/8.webp'
    ];

    setTimeout(() => {
      const nextPlate = alternativePlates[Math.floor(Math.random() * alternativePlates.length)];
      setProject(prev => ({
        ...prev,
        chapters: prev.chapters.map(ch => {
          if (ch.id !== chapterId) return ch;
          return {
            ...ch,
            scenes: ch.scenes.map(sc => sc.id === sceneId ? {
              ...sc,
              img: nextPlate,
              mediaMode: 'image'
            } : sc)
          };
        })
      }));
      showToast('Visual plate regenerated with LoRA consistency!', 'success');
    }, 1100);
  };

  // 1-Click Master Video Generation for all scenes
  const handleOneClickVideoGeneration = () => {
    setIsOneClickGenerating(true);
    showToast('Synthesizing motion videos for all storyboard scenes...', 'info');

    setTimeout(() => {
      setProject(prev => ({
        ...prev,
        chapters: prev.chapters.map(ch => ({
          ...ch,
          scenes: ch.scenes.map(sc => ({
            ...sc,
            videoStatus: 'Ready',
            mediaMode: 'video'
          }))
        }))
      }));
      setIsOneClickGenerating(false);
      showToast('All scene videos synthesized and ready for master production!', 'success');
    }, 2400);
  };

  // Add Scene to Timeline
  const handleAddToTimeline = (scene) => {
    if (!timelineClips.some(c => c.id === scene.id)) {
      setTimelineClips(prev => [...prev, scene]);
      showToast(`Added ${scene.title} to timeline sequence!`, 'success');
    } else {
      showToast(`${scene.title} is already queued in timeline`, 'info');
    }
  };

  // Save changes from EditSceneModal
  const handleSaveSceneFromModal = (updatedScene, chapterId) => {
    setProject(prev => ({
      ...prev,
      chapters: prev.chapters.map(ch => {
        if (ch.id !== chapterId) return ch;
        return {
          ...ch,
          scenes: ch.scenes.map(sc => sc.id === updatedScene.id ? updatedScene : sc)
        };
      })
    }));

    setTimelineClips(prev => prev.map(c => c.id === updatedScene.id ? updatedScene : c));
  };

  // Download single scene media
  const handleDownloadSceneMedia = (scene) => {
    const url = scene.mediaMode === 'video' ? scene.videoUrl : scene.img;
    const isVideo = scene.mediaMode === 'video';
    const a = document.createElement('a');
    a.href = url;
    a.download = `${scene.title.replace(/\s+/g, '-').toLowerCase()}.${isVideo ? 'mp4' : 'webp'}`;
    a.target = '_blank';
    a.click();
    showToast(`Downloading Sequence ${scene.seq} ${isVideo ? 'video' : 'image'}...`, 'info');
  };

  // Share scene
  const handleShareScene = (scene) => {
    const url = scene.mediaMode === 'video' ? scene.videoUrl : scene.img;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      showToast(`Copied ${scene.title} media URL to clipboard!`, 'success');
    } else {
      showToast('Media URL ready for sharing', 'info');
    }
  };

  // Open 2D Studio Canvas with scene
  const handleOpenIn2DStudio = (scene = null) => {
    const bgUrl = scene?.img || timelineClips[0]?.img || project.chapters?.[0]?.scenes?.[0]?.img;
    if (onNavigateToTimeline) {
      onNavigateToTimeline(bgUrl);
    } else {
      navigate(`/studio?mode=timeline&bg=${encodeURIComponent(bgUrl)}`);
    }
    showToast('Loaded Cinema Scene Plate into 2D Studio Canvas!', 'success');
  };

  // Master Video Render Execution
  const handleStartFinalRender = () => {
    setIsRenderingFinal(true);
    setRenderProgress(10);
    const interval = setInterval(() => {
      setRenderProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsRenderingFinal(false);
          showToast(`Film render complete! Master ${masterQuality} export ready.`, 'success');
          handleDownloadMasterMP4();
          return 100;
        }
        return p + 20;
      });
    }, 450);
  };

  // Download Master MP4
  const handleDownloadMasterMP4 = () => {
    showToast('Downloading high-definition master film MP4...', 'info');
    const a = document.createElement('a');
    a.href = 'https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4';
    a.download = `${project.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-master.mp4`;
    a.target = '_blank';
    a.click();
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        maxWidth: isFullscreenMode ? '100%' : '1360px',
        width: '100%',
        margin: '0 auto',
        boxSizing: 'border-box'
      }}
    >
      {/* ------------------------------------------------------------- */}
      {/* TOP STEPPER & BRAND NAVIGATION HEADER                         */}
      {/* ------------------------------------------------------------- */}
      <div
        style={{
          backgroundColor: '#111215',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px'
        }}
      >
        {/* Brand & Project Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              backgroundColor: '#4285F4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(66, 133, 244, 0.35)',
              color: '#fff'
            }}
          >
            <Clapperboard size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>
                Cinema Studio
              </span>
              <span
                style={{
                  backgroundColor: 'rgba(66, 133, 244, 0.15)',
                  color: '#60a5fa',
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '6px'
                }}
              >
                CinePrompt
              </span>
              <span
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: 'rgba(255, 255, 255, 0.6)',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: '4px'
                }}
              >
                {aspectRatio}
              </span>
            </div>
            <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
              {project.title}
            </span>
          </div>
        </div>

        {/* Center 5-Step Stepper */}
        <div className="atd-stepper-scroll" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {['Prompt', 'Script', 'Characters', 'Storyboard', 'Video'].map((stepName, sIdx) => {
            const isCurrent = currentStep === sIdx;
            const isPassed = currentStep > sIdx;

            return (
              <React.Fragment key={stepName}>
                <button
                  type="button"
                  onClick={() => setCurrentStep(sIdx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '6px 10px',
                    borderRadius: '8px',
                    backgroundColor: isCurrent ? 'rgba(66, 133, 244, 0.15)' : 'transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: isCurrent ? '#4285F4' : isPassed ? '#22c55e' : 'rgba(255, 255, 255, 0.08)',
                      color: isCurrent || isPassed ? '#fff' : 'rgba(255, 255, 255, 0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.72rem',
                      fontWeight: 800
                    }}
                  >
                    {isPassed ? <Check size={13} strokeWidth={3} /> : sIdx + 1}
                  </div>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: isCurrent ? 800 : 600,
                      color: isCurrent ? '#fff' : isPassed ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.45)'
                    }}
                  >
                    {stepName}
                  </span>
                </button>

                {sIdx < 4 && <ChevronRight size={13} color="rgba(255, 255, 255, 0.2)" />}
              </React.Fragment>
            );
          })}
        </div>

        {/* Right Actions: Reset & Studio Link */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={handleResetProject}
            title="Reset to default sample story"
            style={{
              height: '34px',
              padding: '0 12px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease'
            }}
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>

          {!isFullscreenMode ? (
            <Link
              to="/storyBoard/prompt"
              style={{
                height: '34px',
                padding: '0 14px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                textDecoration: 'none'
              }}
            >
              <Maximize2 size={13} color="#60a5fa" />
              <span>Fullscreen Studio</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => handleOpenIn2DStudio()}
              style={{
                height: '34px',
                padding: '0 14px',
                borderRadius: '8px',
                backgroundColor: 'rgba(66, 133, 244, 0.15)',
                color: '#60a5fa',
                border: '1px solid rgba(66, 133, 244, 0.3)',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Layers size={14} />
              <span>2D Studio Canvas</span>
            </button>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* PROCESSING OVERLAY (GenerationLoadingModal)                  */}
      {/* ------------------------------------------------------------- */}
      {isProcessing && (
        <div
          style={{
            padding: '70px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
            backgroundColor: '#111215',
            borderRadius: '20px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)'
          }}
        >
          <div style={{ position: 'relative', width: '80px', height: '80px' }}>
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                border: '4px solid rgba(66, 133, 244, 0.2)',
                borderTopColor: '#4285F4',
                animation: 'spin 1s linear infinite'
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: '#4285F4',
                borderRadius: '50%',
                filter: 'blur(25px)',
                opacity: 0.35
              }}
            />
          </div>

          <div style={{ textAlign: 'center', maxWidth: '480px' }}>
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 800,
                color: '#60a5fa',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                display: 'block',
                marginBottom: '6px'
              }}
            >
              Stage {processingStage + 1} of 5
            </span>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff', margin: '0 0 8px 0' }}>
              {processingText}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.45)', margin: 0, lineHeight: 1.5 }}>
              AnimDraft CinePrompt Neural Engine is synthesizing 3-act scripts, casting consistent LoRA characters, and sequencing multi-camera storyboard panels.
            </p>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* STEP 0: TURN PROMPTS INTO FILM (PromptPage.js)                */}
      {/* ------------------------------------------------------------- */}
      {currentStep === 0 && !isProcessing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Hero Video Banner */}
          <div
            style={{
              position: 'relative',
              textAlign: 'center',
              padding: '38px 24px',
              borderRadius: '20px',
              overflow: 'hidden',
              backgroundColor: '#0c0d10',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <video
              autoPlay
              muted
              loop
              playsInline
              src="https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'blur(35px) brightness(0.22) saturate(1.4)'
              }}
            />
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(11, 12, 16, 0.55)' }} />

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                maxWidth: '660px'
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(66, 133, 244, 0.2)',
                  border: '1px solid rgba(66, 133, 244, 0.35)',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  color: '#93c5fd',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em'
                }}
              >
                <Sparkles size={12} color="#60a5fa" />
                ANIMDRAFT CINEPROMPT AI PIPELINE
              </div>

              <h1 style={{ fontSize: '2.3rem', fontWeight: 900, color: '#fff', margin: 0, letterSpacing: '-0.03em' }}>
                Turn Prompts Into Film
              </h1>

              <p style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.5, margin: 0 }}>
                Describe your story idea or choose a preset. Cinema Studio generates multi-act scripts, consistent characters, and sequence storyboards.
              </p>
            </div>
          </div>

          {/* Configuration Card */}
          <div
            style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '18px',
              padding: '24px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '22px',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)'
            }}
          >
            {/* 1-Click Preset Stories */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  ⚡ Quick Sample Story Presets
                </span>
                <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                  Click to populate instantly
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {PRESET_STORIES.map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPresetStory(preset)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(66, 133, 244, 0.1)',
                      border: '1px solid rgba(66, 133, 244, 0.25)',
                      color: '#93c5fd',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(66, 133, 244, 0.25)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(66, 133, 244, 0.1)'}
                  >
                    <span>{preset.label}</span>
                    <span style={{ fontSize: '0.66rem', color: 'rgba(255,255,255,0.45)' }}>({preset.genre})</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Story Prompt Textarea */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>
                  Story Idea or Script Prompt
                </label>
                <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                  {promptInput.length} characters
                </span>
              </div>

              <textarea
                rows={4}
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Describe your film idea in detail (e.g. An Indian warrior prince ventures across a sacred river to find a glowing ancient temple at sunset, 4k cinematic cartoon animation)..."
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  color: '#fff',
                  fontSize: '0.92rem',
                  lineHeight: 1.6,
                  outline: 'none',
                  resize: 'none',
                  boxSizing: 'border-box'
                }}
              />

              {/* Quick Genre Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                {[
                  'Short Film',
                  'YouTube Story',
                  'Product Ad',
                  'Anime Style',
                  'Cinematic Trailer',
                  'Indian Village Folk',
                  'Cyberpunk Epic',
                  'Mythological Tale'
                ].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setPromptInput(prev => `${prev} [${tag}]`)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '20px',
                      backgroundColor: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      color: 'rgba(255, 255, 255, 0.7)',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(66, 133, 244, 0.15)';
                      e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                      e.currentTarget.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
                    }}
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Settings Row 1: Aspect Ratio, Story Length, Story Audio Mode */}
            <div className="atd-cinema-settings-grid" style={{ paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
              {/* Aspect Ratio */}
              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '8px' }}>
                  Aspect Ratio
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { id: '16:9', label: '16:9 (Landscape / YouTube)' },
                    { id: '9:16', label: '9:16 (Shorts / Reels)' }
                  ].map(ar => (
                    <button
                      key={ar.id}
                      type="button"
                      onClick={() => setAspectRatio(ar.id)}
                      style={{
                        flex: 1,
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: aspectRatio === ar.id ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: aspectRatio === ar.id ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                        color: aspectRatio === ar.id ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {ar.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Story Length (Minutes slider & presets) */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>
                    Story Length ({durationMinutes} mins)
                  </label>
                  <span style={{ fontSize: '0.7rem', color: '#60a5fa', fontWeight: 700 }}>
                    ~{Math.round(durationMinutes * 3.5)} scenes
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[1, 2, 3, 5].map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDurationMinutes(m)}
                      style={{
                        flex: 1,
                        padding: '8px 4px',
                        borderRadius: '8px',
                        border: durationMinutes === m ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: durationMinutes === m ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                        color: durationMinutes === m ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {m} Min{m > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Story Audio Mode */}
              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '8px' }}>
                  Story Audio Mode
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    { id: 'Dialogue', label: 'Character Dialogue' },
                    { id: 'Narration', label: 'Narrator Voice' }
                  ].map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setStoryAudioMode(m.id)}
                      style={{
                        flex: 1,
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: storyAudioMode === m.id ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: storyAudioMode === m.id ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                        color: storyAudioMode === m.id ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Narrator Voice Model Selector */}
            <div style={{ paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff', display: 'block' }}>
                    Narrator Voice Model
                  </label>
                  <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                    Select voice actor for automated TTS narration and character dialogue
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                {CINEMA_VOICES.map(voice => {
                  const isSelected = selectedVoiceId === voice.id;
                  const isPlaying = playingVoiceId === voice.id;

                  return (
                    <div
                      key={voice.id}
                      onClick={() => setSelectedVoiceId(voice.id)}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.14)' : 'rgba(255, 255, 255, 0.02)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '0.82rem', fontWeight: 800, color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.8)' }}>
                            {voice.name}
                          </span>
                          <span style={{ fontSize: '0.64rem', color: '#60a5fa', fontWeight: 700 }}>
                            {voice.lang}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.4)', display: 'block', marginTop: '2px' }}>
                          {voice.style}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayVoiceSample(voice);
                        }}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          backgroundColor: isPlaying ? '#ef4444' : 'rgba(255, 255, 255, 0.08)',
                          border: 'none',
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                        title={isPlaying ? 'Stop voice sample' : 'Listen to voice sample'}
                      >
                        {isPlaying ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Art Style Templates Grid */}
            <div style={{ paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff', display: 'block' }}>
                  Video Art Style Template
                </label>
                <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                  Consistent diffusion weights applied across character turnarounds and scene plates
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                  gap: '12px'
                }}
              >
                {templatesData.slice(0, 8).map(tpl => {
                  const isSelected = selectedTemplateId === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      style={{
                        borderRadius: '12px',
                        overflow: 'hidden',
                        border: isSelected ? '2px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: '#181a20',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        position: 'relative'
                      }}
                    >
                      <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1', backgroundColor: '#000' }}>
                        <img
                          src={tpl.thumbnail || tpl.samples?.[0]}
                          alt={tpl.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        {isSelected && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '6px',
                              right: '6px',
                              width: '20px',
                              height: '20px',
                              borderRadius: '6px',
                              backgroundColor: '#4285F4',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#fff'
                            }}
                          >
                            <Check size={12} strokeWidth={3} />
                          </div>
                        )}
                      </div>
                      <div style={{ padding: '8px' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fff', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {tpl.title}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Bar: Upload Script & Generate Actions */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                paddingTop: '18px',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)'
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <Upload size={14} />
                <span>Upload Script File (.txt, .md, .doc, .json)</span>
                <input
                  type="file"
                  accept=".txt,.md,.doc,.docx,.json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        const txt = evt.target?.result;
                        if (typeof txt === 'string' && txt.trim()) {
                          setPromptInput(txt.trim());
                          showToast(`Imported script "${file.name}"!`, 'success');
                        }
                      };
                      reader.readAsText(file);
                    }
                  }}
                />
              </label>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentStep(1);
                    showToast('Opening script review for current story...', 'info');
                  }}
                  style={{
                    padding: '12px 20px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span>Continue to Script Review</span>
                  <ArrowRight size={14} />
                </button>

                <button
                  type="button"
                  onClick={handleStartCreation}
                  style={{
                    padding: '12px 32px',
                    borderRadius: '12px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #4285F4 0%, #1a73e8 100%)',
                    color: '#fff',
                    fontSize: '0.88rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 6px 20px rgba(66, 133, 244, 0.35)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Sparkles size={16} />
                  <span>Generate Script &amp; Storyboard</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* STEP 1: SCRIPT REVIEW (ScriptReviewPage.js)                   */}
      {/* ------------------------------------------------------------- */}
      {currentStep === 1 && !isProcessing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Top Review Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', margin: '0 0 4px 0' }}>
                Script Review
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Review narrative breakdown, dialogue pacing, and chapter sequence beats.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', marginRight: '8px' }}>
                <span>{project.script?.duration || '2m Duration'}</span>
                <span>•</span>
                <span>{project.script?.wordCount || '840 words'}</span>
                <span>•</span>
                <span>{project.chapters?.length} Chapters / {allScenes.length} Sequences</span>
              </div>

              {/* Back to Prompt Button */}
              <button
                type="button"
                onClick={() => setCurrentStep(0)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <ArrowLeft size={13} />
                <span>Back</span>
              </button>

              {/* Regeneration Options button */}
              <button
                type="button"
                onClick={() => setIsRegenOptionsOpen(true)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Sliders size={13} />
                <span>Regeneration Options</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                style={{
                  padding: '10px 24px',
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
                  boxShadow: '0 4px 16px rgba(66, 133, 244, 0.3)'
                }}
              >
                <span>Approve &amp; Cast Characters</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Script Synopsis & 3-Act Card */}
          <div
            style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                {isEditingTitle ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, maxWidth: '640px' }}>
                    <input
                      type="text"
                      value={project.script?.title || project.title || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProject(prev => ({
                          ...prev,
                          title: val,
                          script: { ...prev.script, title: val }
                        }));
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(false)}
                      style={{
                        flex: 1,
                        backgroundColor: 'rgba(255,255,255,0.06)',
                        border: '1px solid #4285F4',
                        borderRadius: '8px',
                        padding: '6px 12px',
                        color: '#fff',
                        fontSize: '1.15rem',
                        fontWeight: 800,
                        outline: 'none'
                      }}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setIsEditingTitle(false)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '8px',
                        backgroundColor: '#4285F4',
                        border: 'none',
                        color: '#fff',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                      {project.script?.title || project.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsEditingTitle(true)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#60a5fa',
                        cursor: 'pointer',
                        padding: '2px',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title="Edit story title"
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                )}
              </div>

              {isEditingSynopsis ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <textarea
                    rows={3}
                    value={project.script?.synopsis || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setProject(prev => ({
                        ...prev,
                        script: { ...prev.script, synopsis: val }
                      }));
                    }}
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      border: '1px solid #4285F4',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      color: '#fff',
                      fontSize: '0.88rem',
                      lineHeight: 1.6,
                      outline: 'none',
                      resize: 'vertical',
                      boxSizing: 'border-box'
                    }}
                    autoFocus
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => setIsEditingSynopsis(false)}
                      style={{
                        padding: '5px 14px',
                        borderRadius: '6px',
                        backgroundColor: '#4285F4',
                        border: 'none',
                        color: '#fff',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Save Synopsis
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                  <p style={{ fontSize: '0.88rem', color: 'rgba(255, 255, 255, 0.7)', lineHeight: 1.6, margin: 0 }}>
                    {project.script?.synopsis}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsEditingSynopsis(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#60a5fa',
                      cursor: 'pointer',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      flexShrink: 0
                    }}
                    title="Edit synopsis"
                  >
                    <Pencil size={13} />
                  </button>
                </div>
              )}
            </div>

            {/* 3 Acts Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '16px' }}>
              {(project.script?.acts || []).map(act => (
                <div
                  key={act.id}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#60a5fa', display: 'block', marginBottom: '4px' }}>
                    {act.title}
                  </span>
                  <p style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.8)', lineHeight: 1.5, margin: 0 }}>
                    {act.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Chapters & Scenes Breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {(project.chapters || []).map(chapter => {
              const isCollapsed = collapsedChapters[chapter.id];

              return (
                <div
                  key={chapter.id}
                  style={{
                    backgroundColor: '#111215',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '16px',
                    overflow: 'hidden'
                  }}
                >
                  {/* Chapter Header */}
                  <div
                    style={{
                      padding: '16px 20px',
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      borderBottom: isCollapsed ? 'none' : '1px solid rgba(255, 255, 255, 0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer'
                    }}
                    onClick={() => setCollapsedChapters(prev => ({ ...prev, [chapter.id]: !prev[chapter.id] }))}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 800, color: '#fff' }}>
                        {chapter.title}
                      </span>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: 'rgba(66, 133, 244, 0.15)',
                          color: '#60a5fa'
                        }}
                      >
                        {chapter.scenes.length} Scenes
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddNewScene(chapter.id);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          backgroundColor: 'rgba(66, 133, 244, 0.12)',
                          border: '1px solid rgba(66, 133, 244, 0.25)',
                          color: '#60a5fa',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        <Plus size={12} />
                        <span>Add Scene</span>
                      </button>

                      <ChevronDown
                        size={16}
                        color="rgba(255, 255, 255, 0.5)"
                        style={{
                          transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s'
                        }}
                      />
                    </div>
                  </div>

                  {/* Scenes List */}
                  {!isCollapsed && (
                    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {chapter.scenes.map(sc => {
                        const isDescEditing = editingSceneField[`${sc.id}-desc`];
                        const isNarrEditing = editingSceneField[`${sc.id}-narr`];

                        return (
                          <div
                            key={sc.id}
                            style={{
                              padding: '14px 16px',
                              borderRadius: '12px',
                              backgroundColor: 'rgba(255, 255, 255, 0.02)',
                              border: '1px solid rgba(255, 255, 255, 0.05)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '10px'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ backgroundColor: '#4285F4', color: '#fff', fontSize: '0.65rem', fontWeight: 800, padding: '2px 6px', borderRadius: '4px' }}>
                                  Seq {sc.seq}
                                </span>
                                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff' }}>
                                  {sc.title}
                                </span>
                                <span style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                                  ({sc.camera} • {sc.angle} • {sc.duration})
                                </span>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingSceneItem(sc);
                                    setEditingChapterId(chapter.id);
                                  }}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '3px 8px',
                                    borderRadius: '6px',
                                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    color: '#fff',
                                    fontSize: '0.7rem',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                  }}
                                >
                                  <Pencil size={11} />
                                  <span>Edit in Studio Modal</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteScene(chapter.id, sc.id)}
                                  style={{
                                    padding: '4px',
                                    borderRadius: '6px',
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    color: 'rgba(255, 255, 255, 0.4)',
                                    cursor: 'pointer'
                                  }}
                                  title="Delete scene"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>

                            {/* Scene Description with Inline Pencil Edit */}
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.4)', textTransform: 'uppercase' }}>
                                  Scene Action &amp; Description
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setEditingSceneField(prev => ({ ...prev, [`${sc.id}-desc`]: !prev[`${sc.id}-desc`] }))}
                                  style={{
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    color: '#60a5fa',
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '3px'
                                  }}
                                >
                                  <Pencil size={10} />
                                  <span>{isDescEditing ? 'Done' : 'Edit'}</span>
                                </button>
                              </div>

                              {isDescEditing ? (
                                <textarea
                                  rows={2}
                                  value={sc.desc}
                                  onChange={(e) => handleUpdateSceneInline(chapter.id, sc.id, { desc: e.target.value })}
                                  style={{
                                    width: '100%',
                                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid #4285F4',
                                    borderRadius: '6px',
                                    padding: '6px 10px',
                                    color: '#fff',
                                    fontSize: '0.8rem',
                                    outline: 'none',
                                    resize: 'none',
                                    boxSizing: 'border-box'
                                  }}
                                />
                              ) : (
                                <p style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.8)', margin: 0, lineHeight: 1.5 }}>
                                  {sc.desc}
                                </p>
                              )}
                            </div>

                            {/* Narration with Inline Edit */}
                            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.04)', paddingTop: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.4)', textTransform: 'uppercase' }}>
                                  🎙️ Narration Voiceover
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setEditingSceneField(prev => ({ ...prev, [`${sc.id}-narr`]: !prev[`${sc.id}-narr`] }))}
                                  style={{
                                    backgroundColor: 'transparent',
                                    border: 'none',
                                    color: '#60a5fa',
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '3px'
                                  }}
                                >
                                  <Pencil size={10} />
                                  <span>{isNarrEditing ? 'Done' : 'Edit'}</span>
                                </button>
                              </div>

                              {isNarrEditing ? (
                                <input
                                  type="text"
                                  value={sc.narration || ''}
                                  onChange={(e) => handleUpdateSceneInline(chapter.id, sc.id, { narration: e.target.value })}
                                  style={{
                                    width: '100%',
                                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid #4285F4',
                                    borderRadius: '6px',
                                    padding: '6px 10px',
                                    color: '#fff',
                                    fontSize: '0.8rem',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                  }}
                                />
                              ) : (
                                <p style={{ fontSize: '0.8rem', color: '#93c5fd', fontStyle: 'italic', margin: 0 }}>
                                  "{sc.narration || 'No narration entered'}"
                                </p>
                              )}
                            </div>

                            {/* Spoken Dialogues */}
                            {sc.dialogues && sc.dialogues.length > 0 && (
                              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.04)', paddingTop: '8px' }}>
                                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'rgba(255, 255, 255, 0.4)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                                  Dialogues
                                </span>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                  {sc.dialogues.map((dlg, dIdx) => (
                                    <div
                                      key={dIdx}
                                      style={{
                                        padding: '8px 12px',
                                        borderRadius: '8px',
                                        backgroundColor: 'rgba(255, 255, 255, 0.02)',
                                        border: '1px solid rgba(255, 255, 255, 0.05)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: '10px'
                                      }}
                                    >
                                      <div>
                                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#60a5fa' }}>
                                          {dlg.subject} {dlg.emotion ? `(${dlg.emotion})` : ''}:
                                        </span>
                                        <span style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.85)', marginLeft: '6px' }}>
                                          "{dlg.dialogue}"
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Navigation Row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <button
              type="button"
              onClick={() => setCurrentStep(0)}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <ArrowLeft size={14} />
              <span>Back to Prompt</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              style={{
                padding: '10px 24px',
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
                boxShadow: '0 4px 16px rgba(66, 133, 244, 0.3)'
              }}
            >
              <span>Approve &amp; Cast Characters</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Regeneration Options Drawer Modal */}
          {isRegenOptionsOpen && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                backgroundColor: 'rgba(0,0,0,0.7)',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px'
              }}
              onClick={() => setIsRegenOptionsOpen(false)}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '480px',
                  backgroundColor: '#141517',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '16px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '18px'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                    Script Regeneration Options
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsRegenOptionsOpen(false)}
                    style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Language */}
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    Language
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['Hinglish', 'English', 'Hindi'].map(lang => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setRegenLanguage(lang)}
                        style={{
                          flex: 1,
                          padding: '8px',
                          borderRadius: '8px',
                          border: regenLanguage === lang ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                          backgroundColor: regenLanguage === lang ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                          color: regenLanguage === lang ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tone */}
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    Narrative Tone
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['Informative', 'Dramatic', 'Humorous', 'Mythological'].map(tone => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setRegenTone(tone)}
                        style={{
                          flex: 1,
                          padding: '8px 4px',
                          borderRadius: '8px',
                          border: regenTone === tone ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                          backgroundColor: regenTone === tone ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                          color: regenTone === tone ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Target Length */}
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    Target Length
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['Short (2m)', 'Standard (5m)', 'Detailed (10m)'].map(len => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => setRegenLength(len)}
                        style={{
                          flex: 1,
                          padding: '8px 4px',
                          borderRadius: '8px',
                          border: regenLength === len ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                          backgroundColor: regenLength === len ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                          color: regenLength === len ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {len}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmRegenerateScript}
                  disabled={isRegeneratingScript}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: '#4285F4',
                    border: 'none',
                    color: '#fff',
                    fontSize: '0.85rem',
                    fontWeight: 800,
                    cursor: isRegeneratingScript ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 14px rgba(66, 133, 244, 0.3)'
                  }}
                >
                  {isRegeneratingScript ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                  <span>{isRegeneratingScript ? 'Regenerating...' : 'Confirm & Regenerate Script'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* STEP 2: CONSISTENT CHARACTER CAST (characterGeneration.js)   */}
      {/* ------------------------------------------------------------- */}
      {currentStep === 2 && !isProcessing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', margin: '0 0 4px 0' }}>
                Consistent Character Cast
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Maintain 100% facial and costume identity consistency across all visual storyboard sequences.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <ArrowLeft size={13} />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddCharModalOpen(true)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Plus size={13} />
                <span>Cast New Character</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                style={{
                  padding: '10px 24px',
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
                  boxShadow: '0 4px 16px rgba(66, 133, 244, 0.3)'
                }}
              >
                <span>Build Storyboard Sequences</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Character Cards Grid */}
          <div className="atd-cinema-cards-grid">
            {(project.characters || []).map(char => (
              <div
                key={char.id}
                style={{
                  backgroundColor: '#111215',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  boxShadow: '0 4px 18px rgba(0, 0, 0, 0.3)'
                }}
              >
                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <img
                    src={char.img}
                    alt={char.name}
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '12px',
                      objectFit: 'cover',
                      border: '2px solid rgba(66, 133, 244, 0.4)',
                      backgroundColor: '#181a20'
                    }}
                  />
                  <div>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', margin: '0 0 4px 0' }}>
                      {char.name}
                    </h4>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(66, 133, 244, 0.15)',
                        color: '#60a5fa'
                      }}
                    >
                      {char.role}
                    </span>
                  </div>
                </div>

                <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.5, margin: 0 }}>
                  {char.desc}
                </p>

                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    fontSize: '0.74rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255, 255, 255, 0.5)' }}>
                    <span>LoRA Consistency</span>
                    <span style={{ color: '#4ade80', fontWeight: 800 }}>{Math.round(char.consistency * 100)}%</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(255, 255, 255, 0.5)' }}>
                    <span>Voice Actor</span>
                    <span style={{ color: '#fff', fontWeight: 700 }}>{char.voice}</span>
                  </div>
                </div>

                {/* Turnaround Angle Switcher Button */}
                <button
                  type="button"
                  onClick={() => {
                    setTurnaroundChar(char);
                    setTurnaroundAngle('front');
                  }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#fff',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Eye size={13} />
                  <span>Preview Turnaround Views</span>
                </button>

                {/* Animate in 2D Studio Button */}
                <button
                  type="button"
                  onClick={() => {
                    navigate(`/studio?mode=timeline&character=${char.id}`);
                    showToast(`Loaded ${char.name} into 2D Animation Studio!`, 'success');
                  }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(66, 133, 244, 0.12)',
                    border: '1px solid rgba(66, 133, 244, 0.3)',
                    color: '#60a5fa',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Layers size={13} />
                  <span>Animate in 2D Studio</span>
                </button>
              </div>
            ))}
          </div>

          {/* Bottom Navigation Row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <ArrowLeft size={14} />
              <span>Back to Script</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              style={{
                padding: '10px 24px',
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
                boxShadow: '0 4px 16px rgba(66, 133, 244, 0.3)'
              }}
            >
              <span>Build Storyboard Sequences</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Turnaround Views Modal */}
          {turnaroundChar && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                backgroundColor: 'rgba(0,0,0,0.8)',
                backdropFilter: 'blur(12px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px'
              }}
              onClick={() => setTurnaroundChar(null)}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '560px',
                  backgroundColor: '#111215',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '18px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '18px'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                      {turnaroundChar.name} - Turnaround Angles
                    </h3>
                    <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)' }}>
                      100% Identity consistent turnaround views for 3D animation rigging
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTurnaroundChar(null)}
                    style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Angle Selector Tabs */}
                <div style={{ display: 'flex', gap: '8px', backgroundColor: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px' }}>
                  {[
                    { id: 'front', label: 'Front View' },
                    { id: 'side', label: 'Side Profile' },
                    { id: '34', label: '3/4 Turnaround' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTurnaroundAngle(tab.id)}
                      style={{
                        flex: 1,
                        padding: '6px',
                        borderRadius: '6px',
                        border: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        backgroundColor: turnaroundAngle === tab.id ? '#4285F4' : 'transparent',
                        color: turnaroundAngle === tab.id ? '#fff' : 'rgba(255,255,255,0.5)'
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Big Preview Image */}
                <div
                  style={{
                    width: '100%',
                    height: '280px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    backgroundColor: '#000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <img
                    src={
                      turnaroundAngle === 'front'
                        ? turnaroundChar.frontImg || turnaroundChar.img
                        : turnaroundAngle === 'side'
                        ? turnaroundChar.sideImg || turnaroundChar.img
                        : turnaroundChar.angle34Img || turnaroundChar.img
                    }
                    alt={turnaroundChar.name}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Add Character Modal */}
          {isAddCharModalOpen && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                backgroundColor: 'rgba(0,0,0,0.7)',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px'
              }}
              onClick={() => setIsAddCharModalOpen(false)}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '440px',
                  backgroundColor: '#141517',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '16px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                    Cast New Character
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsAddCharModalOpen(false)}
                    style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                    Character Name
                  </label>
                  <input
                    type="text"
                    value={newCharName}
                    onChange={(e) => setNewCharName(e.target.value)}
                    placeholder="e.g. Maya / Arjun"
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      color: '#fff',
                      fontSize: '0.85rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                    Narrative Role
                  </label>
                  <input
                    type="text"
                    value={newCharRole}
                    onChange={(e) => setNewCharRole(e.target.value)}
                    placeholder="e.g. Village Guardian / Forest Guide"
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      color: '#fff',
                      fontSize: '0.85rem',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                    Assigned Voice Model
                  </label>
                  <select
                    value={newCharVoice}
                    onChange={(e) => setNewCharVoice(e.target.value)}
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      color: '#fff',
                      fontSize: '0.85rem',
                      outline: 'none'
                    }}
                  >
                    {CINEMA_VOICES.map(v => (
                      <option key={v.id} value={v.name} style={{ backgroundColor: '#111215' }}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleAddCustomCharacter}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    backgroundColor: '#4285F4',
                    border: 'none',
                    color: '#fff',
                    fontSize: '0.85rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(66, 133, 244, 0.3)'
                  }}
                >
                  Confirm &amp; Add Character
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* STEP 3: STORYBOARD CHAPTERS & SCENE CARDS (StoryboardPage4.js)*/}
      {/* ------------------------------------------------------------- */}
      {currentStep === 3 && !isProcessing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Header Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', margin: 0 }}>
                  Storyboard Sequences
                </h2>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: '6px',
                    backgroundColor: 'rgba(66, 133, 244, 0.15)',
                    color: '#60a5fa',
                    fontSize: '0.72rem',
                    fontWeight: 800
                  }}
                >
                  {project.chapters?.length} Chapters • {allScenes.length} Sequences
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.5)', margin: '4px 0 0 0' }}>
                Aspect Ratio: {aspectRatio} • Low Cost 480p Video Enabled • Master Quality: {project.quality || '1080p'}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <ArrowLeft size={13} />
                <span>Back</span>
              </button>

              {/* 1-Click Master Video Generation */}
              <button
                type="button"
                onClick={handleOneClickVideoGeneration}
                disabled={isOneClickGenerating}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(66, 133, 244, 0.15)',
                  border: '1px solid rgba(66, 133, 244, 0.3)',
                  color: '#60a5fa',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: isOneClickGenerating ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {isOneClickGenerating ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                <span>{isOneClickGenerating ? 'Synthesizing...' : '1-Click All Video Generation'}</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                style={{
                  padding: '10px 24px',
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
                  boxShadow: '0 4px 16px rgba(66, 133, 244, 0.3)'
                }}
              >
                <span>Finalize Production</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Chapters List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {(project.chapters || []).map((chapter) => (
              <div key={chapter.id} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'rgba(255, 255, 255, 0.95)', margin: 0 }}>
                      {chapter.title}
                    </h3>
                    <div style={{ height: '1px', flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddNewScene(chapter.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      color: '#60a5fa',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      marginLeft: '12px'
                    }}
                  >
                    <Plus size={11} />
                    <span>Add Sequence</span>
                  </button>
                </div>

                {/* 3-Column Scene Cards */}
                <div className="atd-cinema-cards-grid">
                  {chapter.scenes.map((sc) => {
                    const isExpanded = expandedPrompts[sc.id];
                    const isGeneratingVideo = generatingVideoScenes[sc.id];
                    const isVideoMode = sc.mediaMode === 'video';

                    return (
                      <div
                        key={sc.id}
                        style={{
                          backgroundColor: '#111315',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '14px',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          transition: 'all 0.2s ease',
                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)'
                        }}
                      >
                        {/* Card Header with segmented media switcher */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            backgroundColor: 'rgba(0, 0, 0, 0.3)',
                            borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '0.65rem', fontWeight: 800, padding: '2px 6px', borderRadius: '4px', backgroundColor: '#4285F4', color: '#fff' }}>
                              Seq {sc.seq}
                            </span>
                            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fff' }}>
                              {sc.title}
                            </span>
                          </div>

                          {/* Image vs Video Toggle */}
                          <div style={{ display: 'flex', backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '2px', borderRadius: '6px', gap: '2px' }}>
                            <button
                              type="button"
                              onClick={() => toggleMediaMode(chapter.id, sc.id, 'image')}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                border: 'none',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                backgroundColor: !isVideoMode ? '#4285F4' : 'transparent',
                                color: !isVideoMode ? '#fff' : 'rgba(255, 255, 255, 0.4)'
                              }}
                            >
                              <Camera size={11} />
                              <span>Image</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleMediaMode(chapter.id, sc.id, 'video')}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                border: 'none',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                backgroundColor: isVideoMode ? '#4285F4' : 'transparent',
                                color: isVideoMode ? '#fff' : 'rgba(255, 255, 255, 0.4)'
                              }}
                            >
                              <Film size={11} />
                              <span>Video</span>
                            </button>
                          </div>
                        </div>

                        {/* Media Container with Overlays */}
                        <div
                          style={{
                            width: '100%',
                            aspectRatio: aspectRatio === '9:16' ? '9/16' : '16/9',
                            backgroundColor: '#000',
                            position: 'relative',
                            overflow: 'hidden'
                          }}
                        >
                          {isVideoMode ? (
                            <video
                              src={sc.videoUrl}
                              autoPlay
                              loop
                              muted
                              playsInline
                              controls
                              poster={sc.img}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <img
                              src={sc.img}
                              alt={sc.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          )}

                          {/* Generating Spinner Overlay */}
                          {isGeneratingVideo && (
                            <div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: 'rgba(0, 0, 0, 0.65)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px'
                              }}
                            >
                              <Loader2 size={24} className="animate-spin text-[#4285F4]" />
                              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fff' }}>
                                Synthesizing Video...
                              </span>
                            </div>
                          )}

                          {/* Top Badges */}
                          <div style={{ position: 'absolute', top: '8px', left: '8px', display: 'flex', gap: '4px' }}>
                            <span style={{ backgroundColor: 'rgba(0,0,0,0.75)', color: '#fff', fontSize: '0.62rem', fontWeight: 800, padding: '2px 6px', borderRadius: '4px' }}>
                              {sc.duration}
                            </span>
                            <span style={{ backgroundColor: 'rgba(0,0,0,0.75)', color: '#93c5fd', fontSize: '0.62rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px' }}>
                              {sc.camera}
                            </span>
                          </div>

                          {/* Quick Overlay Action Buttons */}
                          <div style={{ position: 'absolute', top: '8px', right: '8px', display: 'flex', gap: '4px' }}>
                            {/* Edit Scene Modal Button */}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSceneItem(sc);
                                setEditingChapterId(chapter.id);
                              }}
                              style={{
                                padding: '4px 8px',
                                borderRadius: '6px',
                                backgroundColor: 'rgba(0,0,0,0.75)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                color: '#fff',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px'
                              }}
                              title="Edit Scene"
                            >
                              <Pencil size={11} />
                              <span>Edit</span>
                            </button>

                            {/* Download Button */}
                            <button
                              type="button"
                              onClick={() => handleDownloadSceneMedia(sc)}
                              style={{
                                padding: '4px 6px',
                                borderRadius: '6px',
                                backgroundColor: 'rgba(0,0,0,0.75)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                color: '#fff',
                                cursor: 'pointer'
                              }}
                              title="Download Media"
                            >
                              <Download size={11} />
                            </button>

                            {/* Share Button */}
                            <button
                              type="button"
                              onClick={() => handleShareScene(sc)}
                              style={{
                                padding: '4px 6px',
                                borderRadius: '6px',
                                backgroundColor: 'rgba(0,0,0,0.75)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                color: '#fff',
                                cursor: 'pointer'
                              }}
                              title="Share Media"
                            >
                              <Share2 size={11} />
                            </button>
                          </div>
                        </div>

                        {/* Card Body */}
                        <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                          {/* Scene Prompt Drawer */}
                          <div
                            style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.02)',
                              border: '1px solid rgba(255, 255, 255, 0.04)',
                              borderRadius: '8px',
                              padding: '8px 10px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '4px'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <span style={{ fontSize: '0.64rem', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>
                                Scene Prompt
                              </span>
                              <button
                                type="button"
                                onClick={() => setExpandedPrompts(prev => ({ ...prev, [sc.id]: !prev[sc.id] }))}
                                style={{
                                  backgroundColor: 'transparent',
                                  border: 'none',
                                  color: '#60a5fa',
                                  fontSize: '0.64rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  padding: 0
                                }}
                              >
                                {isExpanded ? 'View Less' : 'View More'}
                              </button>
                            </div>
                            <p
                              style={{
                                color: 'rgba(255, 255, 255, 0.75)',
                                fontSize: '0.74rem',
                                lineHeight: '1.45',
                                margin: 0,
                                display: isExpanded ? 'block' : '-webkit-box',
                                WebkitLineClamp: isExpanded ? 'unset' : 2,
                                lineClamp: isExpanded ? 'unset' : 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                              }}
                            >
                              {sc.scenePrompt || sc.desc}
                            </p>
                          </div>

                          {/* Spoken Narration or Dialogue */}
                          {(sc.narration || sc.dialogues?.[0]?.dialogue) && (
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '5px 8px',
                                borderRadius: '6px',
                                backgroundColor: 'rgba(66, 133, 244, 0.08)',
                                border: '1px solid rgba(66, 133, 244, 0.15)',
                                fontSize: '0.7rem',
                                color: '#93c5fd'
                              }}
                            >
                              <Volume2 size={12} color="#60a5fa" />
                              <span style={{ fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {sc.narration || sc.dialogues?.[0]?.dialogue}
                              </span>
                            </div>
                          )}

                          {/* Resolution Selector with Signature Low Cost Badge */}
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              backgroundColor: 'rgba(0, 0, 0, 0.3)',
                              border: '1px solid rgba(255, 255, 255, 0.08)',
                              borderRadius: '8px',
                              padding: '2px',
                              gap: '4px'
                            }}
                          >
                            {RESOLUTION_OPTIONS.map((resOpt) => {
                              const isSelected = (sc.videoResolution || '1080') === resOpt.value;
                              return (
                                <button
                                  key={resOpt.value}
                                  type="button"
                                  onClick={() => handleChangeResolution(chapter.id, sc.id, resOpt.value)}
                                  style={{
                                    position: 'relative',
                                    flex: 1,
                                    padding: '4px 0',
                                    borderRadius: '6px',
                                    border: 'none',
                                    fontSize: '0.66rem',
                                    fontWeight: 800,
                                    cursor: 'pointer',
                                    backgroundColor: isSelected ? '#4285F4' : 'transparent',
                                    color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.5)'
                                  }}
                                >
                                  {resOpt.lowCost && (
                                    <span
                                      style={{
                                        position: 'absolute',
                                        top: '-7px',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        backgroundColor: '#3b82f6',
                                        color: '#fff',
                                        fontSize: '0.48rem',
                                        fontWeight: 800,
                                        padding: '1px 4px',
                                        borderRadius: '6px'
                                      }}
                                    >
                                      Low Cost
                                    </span>
                                  )}
                                  {resOpt.label}
                                </button>
                              );
                            })}
                          </div>

                          {/* Action Buttons: Add to Timeline & Generate Video / Image */}
                          <div style={{ display: 'flex', gap: '6px', marginTop: 'auto', paddingTop: '6px' }}>
                            <button
                              type="button"
                              onClick={() => handleAddToTimeline(sc)}
                              style={{
                                flex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '4px',
                                padding: '7px',
                                borderRadius: '7px',
                                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                color: '#fff',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              <Plus size={11} />
                              <span>Timeline</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleGenerateSceneImage(chapter.id, sc.id)}
                              style={{
                                padding: '7px 10px',
                                borderRadius: '7px',
                                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                color: '#fff',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                              title="Regenerate Image Plate"
                            >
                              <Camera size={12} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleGenerateSceneVideo(chapter.id, sc.id)}
                              disabled={isGeneratingVideo}
                              style={{
                                flex: 1.2,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '5px',
                                padding: '7px',
                                borderRadius: '7px',
                                backgroundColor: '#4285F4',
                                color: '#fff',
                                border: 'none',
                                fontSize: '0.7rem',
                                fontWeight: 800,
                                cursor: isGeneratingVideo ? 'not-allowed' : 'pointer'
                              }}
                            >
                              {isGeneratingVideo ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <Sparkles size={12} />
                              )}
                              <span>Video</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* DOCKED MULTI-TRACK TIMELINE DRAWER */}
          <div
            style={{
              position: 'sticky',
              bottom: '16px',
              zIndex: 40,
              backgroundColor: 'rgba(15, 17, 20, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '16px',
              padding: '14px 20px',
              backdropFilter: 'blur(16px)',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(66, 133, 244, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#4285F4'
                  }}
                >
                  <Film size={15} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 800, margin: 0, color: '#fff' }}>
                    Multi-Track Sequence Timeline
                  </h4>
                  <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)' }}>
                    {timelineClips.length} scenes queued ({timelineClips.length * 5}s total duration)
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: 'rgba(255, 255, 255, 0.8)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <ArrowLeft size={13} />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenIn2DStudio()}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#fff',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Layers size={13} />
                  <span>Open 2D Canvas Editor</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  style={{
                    padding: '6px 18px',
                    borderRadius: '8px',
                    backgroundColor: '#4285F4',
                    color: '#fff',
                    border: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span>Finalize Production</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>

            {/* Video Track Thumbnails Strip */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                overflowX: 'auto',
                padding: '6px 2px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '10px'
              }}
            >
              {timelineClips.map((clip, idx) => (
                <div
                  key={clip.id}
                  style={{
                    position: 'relative',
                    width: '120px',
                    height: '68px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid rgba(66, 133, 244, 0.4)',
                    flexShrink: 0
                  }}
                >
                  <img src={clip.img} alt={clip.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)'
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '4px',
                      left: '6px',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      color: '#fff'
                    }}
                  >
                    {clip.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimelineClips(prev => prev.filter(c => c.id !== clip.id))}
                    title="Remove clip"
                    style={{
                      position: 'absolute',
                      top: '3px',
                      right: '3px',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(0,0,0,0.7)',
                      border: 'none',
                      color: '#fff',
                      fontSize: '0.6rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
              {timelineClips.length === 0 && (
                <div style={{ padding: '12px', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>
                  Click "+ Timeline" on any scene card above to queue it into your film sequence.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* STEP 4: VIDEO PRODUCTION & RENDER                            */}
      {/* ------------------------------------------------------------- */}
      {currentStep === 4 && !isProcessing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#fff', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
                Master Video Production
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                Review final sequence playback, choose resolution, and download your cinema master cut.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <ArrowLeft size={13} />
              <span>Back to Storyboard</span>
            </button>
          </div>

          {/* Master Video Player Card */}
          <div
            style={{
              backgroundColor: '#111215',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
            }}
          >
            {/* Player Viewport */}
            <div
              style={{
                width: '100%',
                aspectRatio: aspectRatio === '9:16' ? '9/16' : '16/9',
                maxHeight: '520px',
                backgroundColor: '#000',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <video
                ref={masterVideoRef}
                src={
                  timelineClips[activeMasterSceneIdx]?.videoUrl ||
                  allScenes[activeMasterSceneIdx]?.videoUrl ||
                  'https://az-assets.autodraft.kr/internal-assets/cimema-studio.mp4'
                }
                autoPlay
                loop
                muted
                playsInline
                controls
                poster={
                  timelineClips[activeMasterSceneIdx]?.img ||
                  allScenes[activeMasterSceneIdx]?.img ||
                  'https://assets.autodraft.in/custom-models/CM2000335/templates/1.webp'
                }
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />

              {/* Title overlay at bottom */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '12px 24px',
                  background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  pointerEvents: 'none'
                }}
              >
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>
                  {project.title} - Master Cut ({masterQuality})
                </span>
                <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                  Sequence {activeMasterSceneIdx + 1} of {timelineClips.length || allScenes.length}
                </span>
              </div>
            </div>

            {/* Sequence Scene Tabs Picker */}
            <div
              style={{
                padding: '12px 20px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                display: 'flex',
                gap: '8px',
                overflowX: 'auto'
              }}
            >
              {(timelineClips.length > 0 ? timelineClips : allScenes).map((sc, idx) => {
                const isActive = activeMasterSceneIdx === idx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setActiveMasterSceneIdx(idx)}
                    style={{
                      flexShrink: 0,
                      padding: '6px 14px',
                      borderRadius: '8px',
                      border: isActive ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                      backgroundColor: isActive ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                      color: isActive ? '#60a5fa' : 'rgba(255, 255, 255, 0.7)',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <span>Seq {sc.seq || idx + 1}</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '0.68rem' }}>({sc.duration})</span>
                  </button>
                );
              })}
            </div>

            {/* Render Specs & CTA Bar */}
            <div
              style={{
                padding: '24px 28px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '20px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                backgroundColor: '#0c0d10'
              }}
            >
              <div style={{ display: 'flex', gap: '32px' }}>
                <div>
                  <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Estimated Render Time
                  </span>
                  <p style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', margin: '4px 0 0 0' }}>Instant (VIP Mod)</p>
                </div>

                <div>
                  <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Export Quality
                  </span>
                  <div style={{ marginTop: '4px' }}>
                    <select
                      value={masterQuality}
                      onChange={(e) => setMasterQuality(e.target.value)}
                      style={{
                        backgroundColor: 'transparent',
                        color: '#60a5fa',
                        border: 'none',
                        fontSize: '1rem',
                        fontWeight: 800,
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="1080p (HD)" style={{ backgroundColor: '#111215', color: '#fff' }}>1080p Full HD</option>
                      <option value="4K (Ultra)" style={{ backgroundColor: '#111215', color: '#fff' }}>4K Ultra Cinema</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Credits Required
                  </span>
                  <p style={{ fontSize: '1.05rem', fontWeight: 800, color: '#4ade80', margin: '4px 0 0 0' }}>∞ Unlimited Free</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={handleDownloadMasterMP4}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#fff',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Download size={14} />
                  <span>Download MP4</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenIn2DStudio()}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(66, 133, 244, 0.15)',
                    border: '1px solid rgba(66, 133, 244, 0.3)',
                    color: '#60a5fa',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Layers size={14} />
                  <span>Open in 2D Studio Timeline</span>
                </button>

                <button
                  type="button"
                  onClick={handleStartFinalRender}
                  disabled={isRenderingFinal}
                  style={{
                    padding: '10px 24px',
                    borderRadius: '10px',
                    backgroundColor: '#4285F4',
                    border: 'none',
                    color: '#fff',
                    fontSize: '0.84rem',
                    fontWeight: 800,
                    cursor: isRenderingFinal ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 16px rgba(66, 133, 244, 0.35)'
                  }}
                >
                  {isRenderingFinal ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Rendering {renderProgress}%</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={15} />
                      <span>Render Master Video</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* INTERACTIVE EDIT SCENE MODAL (Kr from StoryboardPage4.js)     */}
      {/* ------------------------------------------------------------- */}
      <EditSceneModal
        isOpen={Boolean(editingSceneItem)}
        scene={editingSceneItem}
        chapterId={editingChapterId}
        aspectRatio={aspectRatio}
        onClose={() => {
          setEditingSceneItem(null);
          setEditingChapterId(null);
        }}
        onSave={handleSaveSceneFromModal}
        onAddToTimeline={handleAddToTimeline}
        showToast={showToast}
      />
    </div>
  );
}
