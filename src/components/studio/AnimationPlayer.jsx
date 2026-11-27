import React, { useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Repeat, 
  Download, 
  Volume2, 
  VolumeX, 
  SkipBack, 
  SkipForward 
} from 'lucide-react';

export default function AnimationPlayer({
  isPlaying,
  onTogglePlay,
  currentTime = 0,
  onCurrentTimeChange,
  totalDuration = 5.0,
  playbackSpeed = 1.0,
  onSpeedChange,
  isLooping = true,
  onToggleLoop,
  charScale = 250,
  onScaleChange,
  onExport,
  volume = 80,
  onVolumeChange = () => {},
  showToast = () => {}
}) {
  const lastVolumeRef = useRef(80);
  const isMuted = volume <= 0;
  if (volume > 0) lastVolumeRef.current = volume;

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    const ms = Math.floor((time % 1) * 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${ms}`;
  };

  const handleStepBack = () => {
    if (onCurrentTimeChange) {
      onCurrentTimeChange(Math.max(0, Number((currentTime - 0.1).toFixed(2))));
    }
  };

  const handleStepForward = () => {
    if (onCurrentTimeChange) {
      onCurrentTimeChange(Math.min(totalDuration, Number((currentTime + 0.1).toFixed(2))));
    }
  };

  const toggleMute = () => {
    if (onVolumeChange) {
      onVolumeChange(isMuted ? (lastVolumeRef.current || 80) : 0);
    }
  };

  const playheadPercent = Math.min(100, Math.max(0, (currentTime / totalDuration) * 100));

  return (
    <div className="atd-anim-player" style={{
      minHeight: '58px',
      backgroundColor: '#111215',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '5px 12px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: '3px',
      userSelect: 'none',
      boxSizing: 'border-box'
    }}>
      {/* Top Controls Row */}
      <div
        className="atd-player-controls-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '6px',
          minWidth: 0
        }}
      >
        {/* Playback Button Group */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
          {/* Main Play/Pause Button */}
          <button
            type="button"
            onClick={onTogglePlay}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              backgroundColor: '#4285F4',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(66, 133, 244, 0.38)',
              transition: 'transform 0.1s ease',
              flexShrink: 0
            }}
            onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.94)'}
            onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {isPlaying ? <Pause size={13} fill="#fff" /> : <Play size={13} fill="#fff" style={{ marginLeft: '2px' }} />}
          </button>

          {/* Transport Step & Loop Segmented Controls */}
          <div className="atd-seg-group atd-hide-mobile" style={{ height: '26px' }}>
            <button
              type="button"
              className="atd-seg-btn"
              onClick={() => onCurrentTimeChange && onCurrentTimeChange(0)}
              title="Rewind to Start"
              style={{ width: '22px', height: '20px', padding: 0 }}
            >
              <RotateCcw size={12} />
            </button>
            <button
              type="button"
              className="atd-seg-btn"
              onClick={handleStepBack}
              title="Step Back 1 Frame (-0.1s)"
              style={{ width: '22px', height: '20px', padding: 0 }}
            >
              <SkipBack size={12} />
            </button>
            <button
              type="button"
              className="atd-seg-btn"
              onClick={handleStepForward}
              title="Step Forward 1 Frame (+0.1s)"
              style={{ width: '22px', height: '20px', padding: 0 }}
            >
              <SkipForward size={12} />
            </button>
            <button
              type="button"
              className={`atd-seg-btn ${isLooping ? 'is-selected' : ''}`}
              onClick={onToggleLoop}
              title={isLooping ? "Loop Playback (Active)" : "Loop Playback (Inactive)"}
              style={{ width: '22px', height: '20px', padding: 0 }}
            >
              <Repeat size={12} />
            </button>
          </div>

          {/* Timecode and FPS */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            height: '26px',
            backgroundColor: 'rgba(0, 0, 0, 0.38)',
            padding: '0 6px',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            flexShrink: 0
          }}>
            <div style={{
              fontSize: '0.7rem',
              fontWeight: 800,
              fontFamily: 'monospace',
              fontVariantNumeric: 'tabular-nums',
              color: '#fff',
              letterSpacing: '0.01em',
              whiteSpace: 'nowrap'
            }}>
              <span>{formatTime(currentTime)}</span>
              <span style={{ color: 'rgba(255, 255, 255, 0.35)', margin: '0 2px' }}>/</span>
              <span style={{ color: 'rgba(255, 255, 255, 0.55)' }}>{formatTime(totalDuration)}</span>
            </div>
            <span style={{ fontSize: '0.58rem', fontWeight: 700, color: '#60a5fa', whiteSpace: 'nowrap' }}>
              30 FPS
            </span>
          </div>

          {/* Playback Speed Segmented Pill */}
          <div className="atd-seg-group atd-hide-mobile" style={{ height: '26px' }}>
            {[0.5, 1.0, 1.5, 2.0].map(s => (
              <button
                key={s}
                type="button"
                className={`atd-seg-btn ${playbackSpeed === s ? 'is-primary' : ''}`}
                onClick={() => onSpeedChange && onSpeedChange(s)}
                style={{ padding: '0 5px', height: '20px', fontSize: '0.64rem' }}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Audio Volume Slider */}
          <div className="atd-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? "Unmute" : "Mute"}
              style={{ background: 'none', border: 'none', color: isMuted ? '#ef4444' : 'rgba(255,255,255,0.6)', cursor: 'pointer', display: 'flex', padding: '1px' }}
            >
              {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                onVolumeChange(Number(e.target.value));
              }}
              style={{ width: '40px', accentColor: '#a855f7', height: '4px', cursor: 'pointer' }}
            />
          </div>
        </div>

        {/* Right Scale Slider & Export */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {/* Character Scale Slider */}
          <div className="atd-player-scale-slider atd-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '0.66rem', color: 'rgba(255, 255, 255, 0.55)', fontWeight: 600, whiteSpace: 'nowrap' }}>
              Scale
            </span>
            <input
              type="range"
              min="140"
              max="420"
              value={charScale}
              onChange={(e) => onScaleChange && onScaleChange(Number(e.target.value))}
              style={{ width: '44px', accentColor: '#4285F4', height: '4px', cursor: 'pointer' }}
            />
            <span style={{
              fontSize: '0.67rem',
              color: '#e2e8f0',
              fontWeight: 700,
              minWidth: '33px',
              textAlign: 'right',
              whiteSpace: 'nowrap',
              fontVariantNumeric: 'tabular-nums'
            }}>
              {charScale}px
            </span>
          </div>

          {/* Export Action Button */}
          <button
            type="button"
            className="atd-btn-tool is-primary"
            onClick={onExport}
            title="Export Animation"
            style={{
              height: '26px',
              padding: '0 8px',
              fontSize: '0.68rem',
              boxShadow: '0 2px 8px rgba(66, 133, 244, 0.32)'
            }}
          >
            <Download size={12} />
            <span className="atd-hide-mobile">Export</span>
          </button>
        </div>
      </div>

      {/* Scrubber with Audio Waveform Bar */}
      <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', gap: '3px' }}>
        {/* Subtle Waveform strip */}
        <div style={{ position: 'relative', width: '100%', height: '8px', opacity: 0.6, overflow: 'hidden' }}>
          <svg width="100%" height="8" preserveAspectRatio="none" viewBox="0 0 400 8" fill="none">
            <path
              d="M0 4 Q 10 1, 20 4 T 40 4 T 60 4 T 80 4 T 100 4 T 120 4 T 140 4 T 160 4 T 180 4 T 200 4 T 220 4 T 240 4 T 260 4 T 280 4 T 300 4 T 320 4 T 340 4 T 360 4 T 380 4 T 400 4"
              stroke="#a855f7"
              strokeWidth="1.5"
            />
          </svg>
          {/* Waveform playhead indicator */}
          <div style={{
            position: 'absolute',
            left: `${playheadPercent}%`,
            top: 0,
            bottom: 0,
            width: '2px',
            backgroundColor: '#ef4444'
          }} />
        </div>

        {/* Range Scrubber */}
        <input
          type="range"
          min="0"
          max={totalDuration}
          step="0.05"
          value={currentTime}
          onChange={(e) => onCurrentTimeChange && onCurrentTimeChange(Number(e.target.value))}
          style={{
            width: '100%',
            accentColor: '#4285F4',
            cursor: 'pointer',
            height: '4px'
          }}
        />
      </div>
    </div>
  );
}
