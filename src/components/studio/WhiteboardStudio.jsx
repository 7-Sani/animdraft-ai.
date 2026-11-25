import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  Download,
  Volume2,
  VolumeX,
  RotateCcw,
  PenTool,
  Layers,
  Loader2,
  Edit3
} from 'lucide-react';
import { CINEMA_VOICES } from '../../data/cinemaDefaultData';

export const WHITEBOARD_PRESETS = [
  {
    id: 'wb-neural-nets',
    title: 'How Neural Networks Learn',
    category: 'Technology & AI',
    duration: '20s',
    aspect: '16:9',
    voice: 'rohan',
    surface: 'whiteboard',
    hand: 'hand-marker',
    inkColor: '#1e293b',
    poster: 'https://assets.autodraft.in/custom-models/CM2000335/templates/4.webp',
    scenes: [
      {
        id: 1,
        title: 'Step 1: The Input Layer',
        text: 'Every neural network begins with raw data: pixels, audio frequencies, or text tokens.',
        doodle: 'circle-inputs',
        duration: '6.0s'
      },
      {
        id: 2,
        title: 'Step 2: Hidden Synaptic Weights',
        text: 'Layers of interconnected nodes multiply and calculate signals, discovering deep patterns.',
        doodle: 'mesh-connections',
        duration: '7.5s'
      },
      {
        id: 3,
        title: 'Step 3: Loss & Backpropagation',
        text: 'By measuring the prediction error, the network tunes millions of weights backwards in milliseconds.',
        doodle: 'gradient-curve',
        duration: '6.5s'
      }
    ]
  },
  {
    id: 'wb-pareto',
    title: 'The 80/20 Pareto Principle',
    category: 'Productivity & Strategy',
    duration: '18s',
    aspect: '16:9',
    voice: 'aravind',
    surface: 'whiteboard',
    hand: 'stylus',
    inkColor: '#0f172a',
    poster: 'https://assets.autodraft.in/custom-models/CM2000335/templates/5.webp',
    scenes: [
      {
        id: 1,
        title: 'The Core Imbalance',
        text: 'In 1896, Vilfredo Pareto noticed that 80% of Italy’s land belonged to just 20% of the population.',
        doodle: 'pie-8020',
        duration: '6.0s'
      },
      {
        id: 2,
        title: 'Universal Application',
        text: 'Today, 20% of your daily habits generate 80% of your real breakthroughs and creative results.',
        doodle: 'bar-chart',
        duration: '6.0s'
      },
      {
        id: 3,
        title: 'The Golden Rule',
        text: 'Stop spreading yourself thin. Ruthlessly eliminate the trivial many to master the vital few.',
        doodle: 'target-arrow',
        duration: '6.0s'
      }
    ]
  },
  {
    id: 'wb-compound',
    title: 'Compound Interest: The 8th Wonder',
    category: 'Finance & Wealth',
    duration: '22s',
    aspect: '16:9',
    voice: 'maya',
    surface: 'chalkboard',
    hand: 'hand-marker',
    inkColor: '#f8fafc',
    poster: 'https://assets.autodraft.in/custom-models/CM2000335/templates/6.webp',
    scenes: [
      {
        id: 1,
        title: 'The Linear Illusion',
        text: 'Most people think wealth builds in a straight line. But money has a secret multiplier.',
        doodle: 'linear-line',
        duration: '7.0s'
      },
      {
        id: 2,
        title: 'The Hockey Stick Curve',
        text: 'When your returns earn their own returns, growth starts quiet and suddenly rockets upward.',
        doodle: 'exponential-curve',
        duration: '8.0s'
      },
      {
        id: 3,
        title: 'Time is the Catalyst',
        text: 'Starting 5 years earlier outperforms investing double the amount later. Time does the heavy lifting.',
        doodle: 'hourglass-gold',
        duration: '7.0s'
      }
    ]
  },
  {
    id: 'wb-funnel',
    title: 'SaaS Flywheel: Growth Engines',
    category: 'Business & SaaS',
    duration: '20s',
    aspect: '9:16',
    voice: 'rohan',
    surface: 'blueprint',
    hand: 'stylus',
    inkColor: '#38bdf8',
    poster: 'https://assets.autodraft.in/custom-models/CM2000335/templates/7.webp',
    scenes: [
      {
        id: 1,
        title: 'Frictionless Onboarding',
        text: 'Deliver delight within the first 60 seconds of a user signing up.',
        doodle: 'rocket-launch',
        duration: '6.5s'
      },
      {
        id: 2,
        title: 'Organic Habit Loops',
        text: 'Build everyday collaborative triggers so usage naturally multiplies across teams.',
        doodle: 'circular-loop',
        duration: '7.0s'
      },
      {
        id: 3,
        title: 'Customer Advocacy',
        text: 'Turn your happiest champions into your most viral acquisition engine.',
        doodle: 'megaphone-network',
        duration: '6.5s'
      }
    ]
  }
];

export const SURFACES = [
  { id: 'whiteboard', name: 'Clean Whiteboard', bg: '#fdfdfd', border: '#e2e8f0', dark: false },
  { id: 'chalkboard', name: 'Slate Chalkboard', bg: '#1c2220', border: '#2d3733', dark: true },
  { id: 'blueprint', name: 'Blueprint Grid', bg: '#0b233a', border: '#1e3a5f', dark: true },
  { id: 'parchment', name: 'Vintage Kraft', bg: '#f3ece2', border: '#e0d4c3', dark: false }
];

export const HAND_MODELS = [
  { id: 'hand-marker', name: 'Right Hand with Marker', icon: '✍️' },
  { id: 'stylus', name: 'Digital Stylus Pen', icon: '🖊️' },
  { id: 'chalk-hand', name: 'Chalk Artist Hand', icon: '🖐️' },
  { id: 'nohand', name: 'Direct Drawing (No Hand)', icon: '⚡' }
];

export default function WhiteboardStudio({ showToast = () => {}, onOpenStudio = () => {} }) {
  const [selectedPreset, setSelectedPreset] = useState(WHITEBOARD_PRESETS[0]);
  const [topicTitle, setTopicTitle] = useState(selectedPreset.title);
  const [aspectRatio, setAspectRatio] = useState(selectedPreset.aspect);
  const [surfaceStyle, setSurfaceStyle] = useState(selectedPreset.surface);
  const [handModel, setHandModel] = useState(selectedPreset.hand);
  const [drawSpeed, setDrawSpeed] = useState('1.0x');
  const [selectedVoiceId, setSelectedVoiceId] = useState('rohan');
  const [scenes, setScenes] = useState(selectedPreset.scenes);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  // Playback & Animation State
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const playStartTimeRef = useRef(null);

  // When preset changes
  const handleSelectPreset = (p) => {
    setSelectedPreset(p);
    setTopicTitle(p.title);
    setAspectRatio(p.aspect);
    setSurfaceStyle(p.surface);
    setHandModel(p.hand);
    setScenes(p.scenes);
    setActiveSceneIndex(0);
    setProgress(0);
    setIsPlaying(false);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    showToast(`Loaded Whiteboard Template: "${p.title}"`, 'success');
  };

  // TTS Voice Audition
  const handleToggleVoice = (customText) => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech Synthesis not supported in this browser.', 'warning');
      return;
    }

    if (isPlayingVoice) {
      window.speechSynthesis.cancel();
      setIsPlayingVoice(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToRead = customText || scenes[activeSceneIndex]?.text || topicTitle;
    const utterance = new SpeechSynthesisUtterance(textToRead);

    const voiceObj = CINEMA_VOICES.find(v => v.id === selectedVoiceId) || CINEMA_VOICES[0];
    utterance.pitch = voiceObj.pitch || 1.0;
    utterance.rate = voiceObj.speed || 1.0;

    utterance.onstart = () => setIsPlayingVoice(true);
    utterance.onend = () => setIsPlayingVoice(false);
    utterance.onerror = () => setIsPlayingVoice(false);

    window.speechSynthesis.speak(utterance);
  };

  // Interactive Stroke Simulation on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const activeSurface = SURFACES.find(s => s.id === surfaceStyle) || SURFACES[0];

    // 1. Draw Surface Background
    ctx.fillStyle = activeSurface.bg;
    ctx.fillRect(0, 0, width, height);

    // Grid lines for whiteboard / blueprint
    if (surfaceStyle === 'blueprint' || surfaceStyle === 'whiteboard') {
      ctx.strokeStyle = surfaceStyle === 'blueprint' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(0, 0, 0, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 32;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    }

    // 2. Stroke Colors
    const isDark = activeSurface.dark;
    const primaryInk = isDark ? '#38bdf8' : '#2563eb';
    const textInk = isDark ? '#f8fafc' : '#0f172a';
    const accentInk = isDark ? '#f43f5e' : '#e11d48';

    // 3. Render Simulated Animated Drawing Based on Progress
    const drawRatio = Math.max(0.01, Math.min(1, progress / 100));

    // Scene Header Text
    ctx.fillStyle = textInk;
    ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${scenes[activeSceneIndex]?.title || topicTitle}`, 40, 52);

    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.65)';
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    
    // Word-wrap narrative text
    const words = (scenes[activeSceneIndex]?.text || '').split(' ');
    let line = '';
    let textY = 88;
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > width - 100 && i > 0) {
        ctx.fillText(line, 40, textY);
        line = words[i] + ' ';
        textY += 22;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, 40, textY);

    // 4. Draw Animated Doodle
    const doodleY = 220;
    const doodleX = width / 2;

    ctx.save();
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = primaryInk;

    // Doodle variants based on active preset / scene
    const doodleType = scenes[activeSceneIndex]?.doodle || 'circle-inputs';
    let penX = doodleX;
    let penY = doodleY;

    if (doodleType === 'circle-inputs') {
      // 3 Input Nodes -> 2 Hidden -> 1 Output Node
      const nodes = [
        { x: doodleX - 160, y: doodleY - 60 },
        { x: doodleX - 160, y: doodleY },
        { x: doodleX - 160, y: doodleY + 60 },
        { x: doodleX, y: doodleY - 40 },
        { x: doodleX, y: doodleY + 40 },
        { x: doodleX + 160, y: doodleY }
      ];

      // Draw Connections up to drawRatio
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.4)' : 'rgba(37, 99, 235, 0.3)';
      const totalEdges = 11;
      let edgesDrawn = Math.floor(drawRatio * totalEdges);
      const edges = [
        [0, 3], [0, 4], [1, 3], [1, 4], [2, 3], [2, 4],
        [3, 5], [4, 5]
      ];
      for (let i = 0; i < Math.min(edges.length, edgesDrawn); i++) {
        const [a, b] = edges[i];
        ctx.beginPath();
        ctx.moveTo(nodes[a].x, nodes[a].y);
        ctx.lineTo(nodes[b].x, nodes[b].y);
        ctx.stroke();
      }

      // Draw Nodes
      nodes.forEach((n, idx) => {
        if (drawRatio > idx * 0.15) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 18, 0, Math.PI * 2);
          ctx.fillStyle = idx === 5 ? accentInk : (idx >= 3 ? primaryInk : (isDark ? '#475569' : '#cbd5e1'));
          ctx.fill();
          ctx.strokeStyle = textInk;
          ctx.lineWidth = 2;
          ctx.stroke();
          penX = n.x;
          penY = n.y;
        }
      });
    } else if (doodleType === 'pie-8020' || doodleType === 'target-arrow') {
      // Circular 80/20 Pie chart
      const radius = 80;
      ctx.beginPath();
      ctx.arc(doodleX, doodleY, radius, 0, Math.PI * 2 * drawRatio);
      ctx.strokeStyle = primaryInk;
      ctx.lineWidth = 6;
      ctx.stroke();

      if (drawRatio > 0.4) {
        ctx.beginPath();
        ctx.moveTo(doodleX, doodleY);
        ctx.arc(doodleX, doodleY, radius - 6, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * 0.2 * ((drawRatio - 0.4) / 0.6)));
        ctx.fillStyle = accentInk;
        ctx.fill();
        ctx.font = 'bold 18px system-ui';
        ctx.fillStyle = textInk;
        ctx.fillText('20% Vital', doodleX + 90, doodleY - 20);
        ctx.fillText('80% Results', doodleX - 160, doodleY + 20);
      }
      penX = doodleX + Math.cos(Math.PI * 2 * drawRatio) * radius;
      penY = doodleY + Math.sin(Math.PI * 2 * drawRatio) * radius;
    } else {
      // Exponential curve
      ctx.beginPath();
      ctx.moveTo(doodleX - 180, doodleY + 80);
      const points = 60;
      const count = Math.floor(points * drawRatio);
      for (let i = 0; i <= count; i++) {
        const x = doodleX - 180 + (i / points) * 360;
        const norm = i / points;
        const y = doodleY + 80 - Math.pow(norm, 2.5) * 160;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        penX = x;
        penY = y;
      }
      ctx.strokeStyle = accentInk;
      ctx.lineWidth = 6;
      ctx.stroke();

      // Axis lines
      ctx.beginPath();
      ctx.moveTo(doodleX - 180, doodleY + 85);
      ctx.lineTo(doodleX + 180, doodleY + 85);
      ctx.moveTo(doodleX - 180, doodleY + 85);
      ctx.lineTo(doodleX - 180, doodleY - 90);
      ctx.strokeStyle = isDark ? '#64748b' : '#94a3b8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    // 5. Draw Hand / Stylus Cursor if enabled
    if (handModel !== 'nohand' && isPlaying) {
      ctx.save();
      ctx.translate(penX, penY);
      // Stylus or Hand icon
      ctx.font = '36px system-ui';
      ctx.fillText(handModel === 'stylus' ? '🖊️' : '✍️', 0, 32);
      ctx.restore();
    }

  }, [progress, surfaceStyle, handModel, scenes, activeSceneIndex, isPlaying, topicTitle]);

  // Animation Loop for Playing
  useEffect(() => {
    if (!isPlaying) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    const durationMs = 6000; // 6 seconds per scene
    playStartTimeRef.current = performance.now() - (progress / 100) * durationMs;

    const tick = (now) => {
      const elapsed = now - playStartTimeRef.current;
      const newProgress = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(newProgress);

      if (newProgress >= 100) {
        // Auto-advance to next scene or loop
        if (activeSceneIndex < scenes.length - 1) {
          setActiveSceneIndex(prev => prev + 1);
          setProgress(0);
          playStartTimeRef.current = performance.now();
          animFrameRef.current = requestAnimationFrame(tick);
        } else {
          setIsPlaying(false);
          setProgress(100);
          showToast('Whiteboard sequence finished!', 'info');
        }
      } else {
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, activeSceneIndex, scenes.length]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if ('speechSynthesis' in window) window.speechSynthesis.pause();
    } else {
      if (progress >= 100) setProgress(0);
      setIsPlaying(true);
      handleToggleVoice(scenes[activeSceneIndex]?.text);
    }
  };

  const handleExportMp4 = () => {
    setIsExporting(true);
    setExportProgress(10);
    showToast('Rendering Whiteboard animation into 1080p MP4...', 'info');

    const interval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          // Trigger file download
          const canvas = canvasRef.current;
          if (canvas) {
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = `${topicTitle.toLowerCase().replace(/\s+/g, '-')}-whiteboard.png`;
            link.href = dataUrl;
            link.click();
          }
          showToast('Whiteboard video package exported successfully!', 'success');
          return 100;
        }
        return prev + 18;
      });
    }, 400);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '60px' }}>
      {/* Header Banner */}
      <div style={{
        borderRadius: '16px',
        backgroundColor: '#111315',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '24px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: 'rgba(66, 133, 244, 0.15)',
            border: '1px solid rgba(66, 133, 244, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#4285F4'
          }}>
            <PenTool size={26} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                Whiteboard AI Explainer Studio
              </h2>
              <span style={{
                fontSize: '0.65rem',
                fontWeight: 800,
                color: '#60a5fa',
                backgroundColor: 'rgba(66, 133, 244, 0.18)',
                padding: '2px 8px',
                borderRadius: '6px'
              }}>
                NEURAL DOODLE 2.0
              </span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.5)', margin: '4px 0 0 0' }}>
              Generate hand-drawn animated sketch explainers, diagrams, and educational videos from text prompts.
            </p>
          </div>
        </div>

        {/* Action Group */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => onOpenStudio(selectedPreset.poster)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '10px',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#fff',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'background 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
          >
            <Edit3 size={15} />
            <span>Open in 2D Studio</span>
          </button>

          <button
            type="button"
            onClick={handleExportMp4}
            disabled={isExporting}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
              borderRadius: '10px',
              backgroundColor: '#4285F4',
              border: 'none',
              color: '#fff',
              fontSize: '0.82rem',
              fontWeight: 700,
              cursor: isExporting ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 14px rgba(66, 133, 244, 0.4)'
            }}
          >
            {isExporting ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            <span>{isExporting ? `Rendering ${exportProgress}%` : 'Export MP4'}</span>
          </button>
        </div>
      </div>

      {/* Preset Pickers Row */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Featured Whiteboard Templates
          </span>
          <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
            1-Click Multi-Beat Interactive Doodle Sequences
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
          {WHITEBOARD_PRESETS.map(p => {
            const isSelected = selectedPreset.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => handleSelectPreset(p)}
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.12)' : '#111315',
                  border: isSelected ? '2px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#4285F4', textTransform: 'uppercase' }}>
                    {p.category}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                    {p.duration}
                  </span>
                </div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff', margin: '0 0 6px 0' }}>
                  {p.title}
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.5)' }}>
                  <span>{p.scenes.length} Scenes</span>
                  <span>•</span>
                  <span>{p.aspect}</span>
                  <span>•</span>
                  <span>{p.surface}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Studio Grid: Left Config & Script, Right Interactive Canvas */}
      <div 
        className="atd-whiteboard-grid"
        style={{ display: 'grid', gap: '24px' }}
      >
        {/* Left Column: Customization Controls & Script Beats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Surface & Hand Styling */}
          <div style={{
            borderRadius: '14px',
            backgroundColor: '#111315',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
            <h4 style={{ fontSize: '0.84rem', fontWeight: 800, color: '#fff', margin: 0 }}>
              Drawing Surface & Hand
            </h4>

            {/* Surface Picker */}
            <div>
              <label style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginBottom: '6px' }}>
                Canvas Texture
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {SURFACES.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSurfaceStyle(s.id)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      backgroundColor: surfaceStyle === s.id ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                      border: surfaceStyle === s.id ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                      color: surfaceStyle === s.id ? '#60a5fa' : 'rgba(255, 255, 255, 0.8)',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Hand Model Picker */}
            <div>
              <label style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginBottom: '6px' }}>
                Hand Model & Cursor
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {HAND_MODELS.map(h => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHandModel(h.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      backgroundColor: handModel === h.id ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                      border: handModel === h.id ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                      color: handModel === h.id ? '#60a5fa' : 'rgba(255, 255, 255, 0.8)',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    <span>{h.icon}</span>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Aspect Ratio */}
            <div>
              <label style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.5)', display: 'block', marginBottom: '6px' }}>
                Aspect Ratio
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[
                  { id: '16:9', label: '16:9 Landscape (YouTube)' },
                  { id: '9:16', label: '9:16 Vertical (Shorts/Reels)' }
                ].map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setAspectRatio(r.id)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      borderRadius: '8px',
                      backgroundColor: aspectRatio === r.id ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                      border: aspectRatio === r.id ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                      color: aspectRatio === r.id ? '#60a5fa' : '#fff',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Script Beats Timeline */}
          <div style={{
            borderRadius: '14px',
            backgroundColor: '#111315',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h4 style={{ fontSize: '0.84rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                Storyboard Beats ({scenes.length})
              </h4>
              <button
                type="button"
                onClick={() => handleToggleVoice()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  backgroundColor: isPlayingVoice ? 'rgba(239, 68, 68, 0.2)' : 'rgba(66, 133, 244, 0.15)',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  color: isPlayingVoice ? '#ef4444' : '#60a5fa',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {isPlayingVoice ? <VolumeX size={13} /> : <Volume2 size={13} />}
                <span>{isPlayingVoice ? 'Stop Audio' : 'Audition Voice'}</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {scenes.map((sc, idx) => {
                const isActive = activeSceneIndex === idx;
                return (
                  <div
                    key={sc.id}
                    onClick={() => {
                      setActiveSceneIndex(idx);
                      setProgress(0);
                      setIsPlaying(false);
                    }}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      backgroundColor: isActive ? 'rgba(66, 133, 244, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                      border: isActive ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.06)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '0.74rem', fontWeight: 800, color: isActive ? '#60a5fa' : '#fff' }}>
                        {sc.title}
                      </span>
                      <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.4)' }}>
                        {sc.duration}
                      </span>
                    </div>
                    <p style={{
                      fontSize: '0.74rem',
                      color: 'rgba(255, 255, 255, 0.65)',
                      margin: 0,
                      lineHeight: '1.35',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {sc.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Live Interactive Whiteboard Stage Canvas */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          borderRadius: '16px',
          backgroundColor: '#111315',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '20px'
        }}>
          {/* Stage Top Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>
                Live Canvas Simulation
              </span>
              <span style={{
                fontSize: '0.68rem',
                color: '#4ade80',
                backgroundColor: 'rgba(74, 222, 128, 0.12)',
                padding: '2px 6px',
                borderRadius: '4px',
                fontWeight: 700
              }}>
                ACTIVE RENDER
              </span>
            </div>

            {/* Scene Selector Tabs */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {scenes.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setActiveSceneIndex(i);
                    setProgress(0);
                    setIsPlaying(false);
                  }}
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    backgroundColor: activeSceneIndex === i ? '#4285F4' : 'rgba(255, 255, 255, 0.06)',
                    border: 'none',
                    color: '#fff',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Canvas Stage Wrapper */}
          <div style={{
            position: 'relative',
            width: '100%',
            aspectRatio: aspectRatio === '9:16' ? '9/16' : '16/9',
            maxHeight: '520px',
            backgroundColor: '#000',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <canvas
              ref={canvasRef}
              width={aspectRatio === '9:16' ? 450 : 800}
              height={aspectRatio === '9:16' ? 800 : 450}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block'
              }}
            />
          </div>

          {/* Playback Controls & Scrubber */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <button
              type="button"
              onClick={togglePlay}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#4285F4',
                border: 'none',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              {isPlaying ? <Pause size={16} fill="#fff" /> : <Play size={16} fill="#fff" style={{ marginLeft: '2px' }} />}
            </button>

            <button
              type="button"
              onClick={() => { setProgress(0); setIsPlaying(false); }}
              title="Reset"
              style={{
                padding: '6px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: 'none',
                color: 'rgba(255, 255, 255, 0.8)',
                cursor: 'pointer'
              }}
            >
              <RotateCcw size={15} />
            </button>

            {/* Scrubber bar */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={e => {
                  setProgress(Number(e.target.value));
                  setIsPlaying(false);
                }}
                style={{
                  flex: 1,
                  accentColor: '#4285F4',
                  cursor: 'pointer'
                }}
              />
              <span style={{ fontSize: '0.74rem', color: 'rgba(255, 255, 255, 0.6)', minWidth: '40px', textAlign: 'right' }}>
                {Math.round(progress)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
