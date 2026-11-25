import React, { useState } from 'react';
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
  const [isMuted, setIsMuted] = useState(false);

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
    setIsMuted(!isMuted);
    if (onVolumeChange) {
      onVolumeChange(isMuted ? 80 : 0);
    }
  };

  const playheadPercent = Math.min(100, Math.max(0, (currentTime / totalDuration) * 100));

  return (
    <div style={{
      height: '96px',
      backgroundColor: '#111215',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '10px 24px 10px 24px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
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
          gap: '16px'
        }}
      >
        {/* Playback Button Group */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Main Play/Pause Button */}
          <button
            type="button"
            onClick={onTogglePlay}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              backgroundColor: '#4285F4',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 14px rgba(66, 133, 244, 0.45)',
              transition: 'transform 0.1s ease',
              flexShrink: 0
            }}
            onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.94)'}
            onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {isPlaying ? <Pause size={17} fill="#fff" /> : <Play size={17} fill="#fff" style={{ marginLeft: '2px' }} />}
          </button>

          {/* Rewind to 0s */}
          <button className="atd-hide-mobile"
            type="button"
            onClick={() => onCurrentTimeChange && onCurrentTimeChange(0)}
            title="Rewind to Start"
            style={{
              padding: '6px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              color: 'rgba(255, 255, 255, 0.7)',
              cursor: 'pointer'
            }}
          >
            <RotateCcw size={14} />
          </button>

          {/* Step -1 Frame (-0.1s) */}
          <button className="atd-hide-mobile"
            type="button"
            onClick={handleStepBack}
            title="Step Back 1 Frame (-0.1s)"
            style={{
              padding: '6px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              color: 'rgba(255, 255, 255, 0.7)',
              cursor: 'pointer'
            }}
          >
            <SkipBack size={14} />
          </button>

          {/* Step +1 Frame (+0.1s) */}
          <button className="atd-hide-mobile"
            type="button"
            onClick={handleStepForward}
            title="Step Forward 1 Frame (+0.1s)"
            style={{
              padding: '6px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              color: 'rgba(255, 255, 255, 0.7)',
              cursor: 'pointer'
            }}
          >
            <SkipForward size={14} />
          </button>

          {/* Loop Button */}
          <button className="atd-hide-mobile"
            type="button"
            onClick={onToggleLoop}
            title={isLooping ? "Loop Playback (Active)" : "Loop Playback (Inactive)"}
            style={{
              padding: '6px',
              borderRadius: '8px',
              backgroundColor: isLooping ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.05)',
              border: isLooping ? '1px solid rgba(66, 133, 244, 0.4)' : '1px solid rgba(255, 255, 255, 0.06)',
              color: isLooping ? '#60a5fa' : 'rgba(255, 255, 255, 0.4)',
              cursor: 'pointer'
            }}
          >
            <Repeat size={14} />
          </button>

          {/* Timecode and FPS */}
          <div style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '6px',
            backgroundColor: 'rgba(0,0,0,0.4)',
            padding: '4px 10px',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <div style={{
              fontSize: '0.85rem',
              fontWeight: 800,
              fontFamily: 'monospace',
              color: '#fff',
              letterSpacing: '0.04em'
            }}>
              <span>{formatTime(currentTime)}</span>
              <span style={{ color: 'rgba(255, 255, 255, 0.35)', margin: '0 4px' }}>/</span>
              <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>{formatTime(totalDuration)}</span>
            </div>
            <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#60a5fa' }}>
              30 FPS
            </span>
          </div>

          {/* Playback Speed Pill */}
          <div className="atd-hide-mobile" style={{
            display: 'flex',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '6px',
            padding: '2px'
          }}>
            {[0.5, 1.0, 1.5, 2.0].map(s => (
              <button
                key={s}
                type="button"
                onClick={() => onSpeedChange && onSpeedChange(s)}
                style={{
                  padding: '2px 8px',
                  borderRadius: '4px',
                  border: 'none',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: playbackSpeed === s ? '#4285F4' : 'transparent',
                  color: playbackSpeed === s ? '#fff' : 'rgba(255, 255, 255, 0.5)'
                }}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Audio Volume Slider */}
          <div className="atd-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '6px' }}>
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? "Unmute" : "Mute"}
              style={{ background: 'none', border: 'none', color: isMuted ? '#ef4444' : 'rgba(255,255,255,0.6)', cursor: 'pointer', display: 'flex', padding: 0 }}
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                if (isMuted) setIsMuted(false);
                onVolumeChange(Number(e.target.value));
              }}
              style={{ width: '65px', accentColor: '#a855f7', height: '4px' }}
            />
          </div>
        </div>

        {/* Right Scale Slider & Export */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Character Scale Slider */}
          <div className="atd-player-scale-slider atd-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.5)', fontWeight: 600 }}>
              Scale:
            </span>
            <input
              type="range"
              min="140"
              max="420"
              value={charScale}
              onChange={(e) => onScaleChange && onScaleChange(Number(e.target.value))}
              style={{ width: '85px', accentColor: '#4285F4', height: '4px' }}
            />
            <span style={{ fontSize: '0.72rem', color: '#fff', fontWeight: 700, width: '38px' }}>
              {charScale}px
            </span>
          </div>

          {/* Export Action Button */}
          <button
            type="button"
            onClick={onExport}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 16px',
              borderRadius: '8px',
              backgroundColor: '#4285F4',
              color: '#fff',
              border: 'none',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(66, 133, 244, 0.35)',
              transition: 'transform 0.1s ease'
            }}
            onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.96)'}
            onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <Download size={14} />
            <span className="atd-hide-mobile">Export Animation</span>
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
