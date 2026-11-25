import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  PenLine,
  Check,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Share2,
  Clapperboard,
  Layers,
  Settings
} from 'lucide-react';

export default function EditorHeader({
  projectTitle = 'The Last Echo of the River Village',
  onTitleChange,
  aspectRatio = '16:9',
  onAspectRatioChange,
  zoomLevel = 100,
  onZoomIn,
  onZoomOut,
  onFitScreen,
  studioMode = 'timeline',
  onStudioModeChange,
  credits = 1250,
  onUndo,
  onRedo,
  canUndo = true,
  canRedo = false,
  onExport,
  onShare,
  activeDockPanel,
  onTogglePanel,
  isInspectorOpen,
  onToggleInspector,
  children
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(projectTitle);

  const handleTitleSubmit = () => {
    setIsEditingTitle(false);
    if (onTitleChange && editedTitle.trim()) {
      onTitleChange(editedTitle.trim());
    }
  };

  return (
    <header className="atd-editor-header" style={{
      height: '56px',
      backgroundColor: '#111215',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px',
      zIndex: 50,
      userSelect: 'none',
      flexShrink: 0,
      width: '100%',
      maxWidth: '100vw',
      boxSizing: 'border-box'
    }}>
      {/* Left: Navigation, Title & Undo/Redo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
        <Link 
          to="/"
          title="Back to Dashboard"
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(255, 255, 255, 0.7)',
            textDecoration: 'none',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            e.currentTarget.style.color = '#fff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
          }}
        >
          <ArrowLeft size={16} />
        </Link>

        {/* Brand Icon */}
        <div className="atd-hide-mobile" style={{
          width: '28px',
          height: '28px',
          borderRadius: '7px',
          backgroundColor: '#4285F4',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 12px rgba(66, 133, 244, 0.4)'
        }}>
          <Sparkles size={15} color="#fff" />
        </div>

        {/* Project Title Editor */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isEditingTitle ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
                autoFocus
                style={{
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  border: '1px solid #4285F4',
                  borderRadius: '6px',
                  padding: '3px 8px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  outline: 'none'
                }}
              />
              <button
                type="button"
                onClick={handleTitleSubmit}
                style={{
                  padding: '4px',
                  borderRadius: '6px',
                  backgroundColor: '#4285F4',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >
                <Check size={13} />
              </button>
            </div>
          ) : (
            <div 
              onClick={() => setIsEditingTitle(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
              title="Click to rename project"
            >
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#fff', maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {projectTitle}
              </span>
              <PenLine size={13} color="rgba(255,255,255,0.4)" />
            </div>
          )}

          {/* AutoDraft Saved Indicator */}
          <div className="atd-hide-mobile" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            padding: '2px 8px',
            borderRadius: '12px',
            backgroundColor: 'rgba(74, 222, 128, 0.1)',
            border: '1px solid rgba(74, 222, 128, 0.25)',
            fontSize: '0.65rem',
            color: '#4ade80',
            fontWeight: 700
          }}>
            <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#4ade80' }} />
            <span>Saved</span>
          </div>
        </div>

        <div className="atd-hide-mobile" style={{ width: '1px', height: '20px', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />

        {/* Undo / Redo */}
        <div className="atd-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          <button
            type="button"
            title="Undo (Ctrl+Z)"
            onClick={onUndo}
            disabled={!canUndo}
            style={{
              padding: '6px',
              borderRadius: '6px',
              backgroundColor: 'transparent',
              border: 'none',
              color: canUndo ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 255, 255, 0.25)',
              cursor: canUndo ? 'pointer' : 'not-allowed'
            }}
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            title="Redo (Ctrl+Y)"
            onClick={onRedo}
            disabled={!canRedo}
            style={{
              padding: '6px',
              borderRadius: '6px',
              backgroundColor: 'transparent',
              border: 'none',
              color: canRedo ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 255, 255, 0.25)',
              cursor: canRedo ? 'pointer' : 'not-allowed'
            }}
          >
            <RotateCw size={14} />
          </button>
        </div>
      </div>

      {/* Center: Aspect Ratio & Mode Switcher or Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {children ? (
          children
        ) : (
          <>
            {/* Aspect Ratio Switcher */}
            <div className="atd-hide-mobile" style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '2px'
            }}>
              {['16:9', '9:16', '1:1'].map((ratio) => {
                const isSelected = aspectRatio === ratio;
                return (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => onAspectRatioChange && onAspectRatioChange(ratio)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.2)' : 'transparent',
                      border: isSelected ? '1px solid rgba(66, 133, 244, 0.4)' : '1px solid transparent',
                      color: isSelected ? '#60a5fa' : 'rgba(255, 255, 255, 0.6)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {ratio}
                  </button>
                );
              })}
            </div>

            {/* Zoom Controls */}
            <div className="atd-hide-mobile" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '2px 6px'
            }}>
              <button
                type="button"
                onClick={onZoomOut}
                title="Zoom Out"
                style={{ padding: '4px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}
              >
                <ZoomOut size={13} />
              </button>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, minWidth: '38px', textAlign: 'center' }}>
                {zoomLevel}%
              </span>
              <button
                type="button"
                onClick={onZoomIn}
                title="Zoom In"
                style={{ padding: '4px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}
              >
                <ZoomIn size={13} />
              </button>
              {onFitScreen && (
                <button
                  type="button"
                  onClick={onFitScreen}
                  title="Fit to Screen"
                  style={{ padding: '4px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}
                >
                  <Maximize2 size={12} />
                </button>
              )}
            </div>
          </>
        )}

        {/* Mode Switcher Pill */}
        <div style={{
          display: 'flex',
          backgroundColor: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '20px',
          padding: '2px'
        }}>
          <button
            type="button"
            onClick={() => onStudioModeChange('timeline')}
            style={{
              background: studioMode === 'timeline' ? '#4285F4' : 'transparent',
              color: studioMode === 'timeline' ? '#fff' : '#9ca3af',
              border: 'none',
              borderRadius: '16px',
              padding: '4px 12px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <Layers size={12} />
            <span className="atd-hide-mobile">2D Studio</span>
          </button>
          <button
            type="button"
            onClick={() => onStudioModeChange('cineprompt')}
            style={{
              background: studioMode === 'cineprompt' ? '#4285F4' : 'transparent',
              color: studioMode === 'cineprompt' ? '#fff' : '#9ca3af',
              border: 'none',
              borderRadius: '16px',
              padding: '4px 12px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <Clapperboard size={12} />
            <span className="atd-hide-mobile">CinePrompt</span>
          </button>
        </div>

        {/* Quick Panel Toggle Buttons (2D Studio Mode) */}
        {studioMode === 'timeline' && (
          <div className="atd-hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={() => onTogglePanel && onTogglePanel(activeDockPanel ? null : 'characters')}
              title={activeDockPanel ? "Close Left Tool Panel" : "Open Left Tool Panel"}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '16px',
                backgroundColor: activeDockPanel ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                border: '1px solid',
                borderColor: activeDockPanel ? 'rgba(66, 133, 244, 0.5)' : 'rgba(255, 255, 255, 0.08)',
                color: activeDockPanel ? '#60a5fa' : 'rgba(255, 255, 255, 0.65)',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <Layers size={12} />
              <span>Tools Drawer</span>
            </button>

            <button
              type="button"
              onClick={onToggleInspector}
              title={isInspectorOpen ? "Collapse Right Inspector" : "Open Right Inspector"}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: '16px',
                backgroundColor: isInspectorOpen ? 'rgba(66, 133, 244, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                border: '1px solid',
                borderColor: isInspectorOpen ? 'rgba(66, 133, 244, 0.5)' : 'rgba(255, 255, 255, 0.08)',
                color: isInspectorOpen ? '#60a5fa' : 'rgba(255, 255, 255, 0.65)',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <Settings size={12} />
              <span>Properties</span>
            </button>
          </div>
        )}
      </div>

      {/* Right: Credits, Share & Signature AutoDraft Gradient Export Button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Unlimited Free Credits Badge */}
        <div className="atd-hide-mobile" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '5px 12px',
          borderRadius: '16px',
          backgroundColor: 'rgba(74, 222, 128, 0.12)',
          border: '1px solid rgba(74, 222, 128, 0.3)',
          fontSize: '0.75rem',
          fontWeight: 800,
          color: '#4ade80'
        }}>
          <Sparkles size={13} color="#4ade80" />
          <span>UNLIMITED (Free)</span>
        </div>

        {/* Share Button */}
        <button
          type="button"
          onClick={onShare}
          title="Share Project"
          className="atd-hide-mobile"
          style={{
            padding: '7px 12px',
            borderRadius: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Share2 size={13} />
          <span>Share</span>
        </button>

        {/* AutoDraft Signature Gradient Export Button */}
        <button
          type="button"
          onClick={onExport}
          style={{
            padding: '7px 16px',
            borderRadius: '8px',
            background: 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.89) 100%)',
            border: 'none',
            color: '#fff',
            fontSize: '0.78rem',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 4px 16px rgba(86, 77, 255, 0.4)',
            transition: 'transform 0.15s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1.0)'}
        >
          <Download size={13} />
          <span className="atd-hide-mobile">Export Video</span>
        </button>
      </div>
    </header>
  );
}
