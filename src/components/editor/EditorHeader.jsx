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
      height: '52px',
      backgroundColor: '#111215',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 14px',
      gap: '12px',
      zIndex: 50,
      userSelect: 'none',
      flexShrink: 0,
      width: '100%',
      maxWidth: '100vw',
      boxSizing: 'border-box'
    }}>
      {/* Left: Navigation, Title & Undo/Redo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flexShrink: 1 }}>
        <Link
          to="/"
          title="Back to Dashboard"
          className="atd-btn-tool atd-btn-icon"
          style={{ textDecoration: 'none' }}
        >
          <ArrowLeft size={15} />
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
          flexShrink: 0
        }}>
          <Sparkles size={14} color="#fff" />
        </div>

        {/* Project Title Editor */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          {isEditingTitle ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
                autoFocus
                style={{
                  height: '28px',
                  backgroundColor: 'rgba(0,0,0,0.45)',
                  border: '1px solid #4285F4',
                  borderRadius: '6px',
                  padding: '0 8px',
                  color: '#fff',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  outline: 'none'
                }}
              />
              <button
                type="button"
                onClick={handleTitleSubmit}
                className="atd-btn-tool is-primary"
                style={{ height: '28px', padding: '0 8px' }}
              >
                <Check size={13} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditingTitle(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                background: 'transparent',
                border: 'none',
                padding: '4px 6px',
                borderRadius: '6px',
                minWidth: 0
              }}
              title="Click to rename project"
            >
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f3f4f6', maxWidth: '165px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {projectTitle}
              </span>
              <PenLine size={12} color="rgba(255,255,255,0.4)" style={{ flexShrink: 0 }} />
            </button>
          )}

          {/* AutoDraft Saved Indicator */}
          <div className="atd-hide-mobile" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            padding: '0 8px',
            height: '22px',
            borderRadius: '999px',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            fontSize: '0.65rem',
            color: '#34d399',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            flexShrink: 0
          }}>
            <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#34d399' }} />
            <span>Saved</span>
          </div>
        </div>

        <div className="atd-hide-mobile" style={{ width: '1px', height: '18px', backgroundColor: 'rgba(255, 255, 255, 0.08)', flexShrink: 0 }} />

        {/* Undo / Redo */}
        <div className="atd-hide-mobile atd-seg-group" style={{ gap: '2px', flexShrink: 0 }}>
          <button
            type="button"
            title="Undo (Ctrl+Z)"
            onClick={onUndo}
            disabled={!canUndo}
            className="atd-seg-btn"
            style={{ width: '28px', padding: 0, justifyContent: 'center' }}
          >
            <RotateCcw size={13} />
          </button>
          <button
            type="button"
            title="Redo (Ctrl+Y)"
            onClick={onRedo}
            disabled={!canRedo}
            className="atd-seg-btn"
            style={{ width: '28px', padding: 0, justifyContent: 'center' }}
          >
            <RotateCw size={13} />
          </button>
        </div>
      </div>

      {/* Center: Aspect Ratio, Zoom & Mode Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        {children ? (
          children
        ) : (
          <>
            {/* Aspect Ratio Switcher */}
            <div className="atd-hide-mobile atd-seg-group">
              {['16:9', '9:16', '1:1'].map((ratio) => {
                const isSelected = aspectRatio === ratio;
                return (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => onAspectRatioChange && onAspectRatioChange(ratio)}
                    className={`atd-seg-btn ${isSelected ? 'is-selected' : ''}`}
                    style={{ padding: '0 8px' }}
                  >
                    {ratio}
                  </button>
                );
              })}
            </div>

            {/* Zoom Controls */}
            <div className="atd-hide-mobile atd-seg-group" style={{ gap: '2px' }}>
              <button
                type="button"
                onClick={onZoomOut}
                title="Zoom Out"
                className="atd-seg-btn"
                style={{ width: '26px', padding: 0, justifyContent: 'center' }}
              >
                <ZoomOut size={13} />
              </button>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, minWidth: '38px', textAlign: 'center', color: '#e5e7eb', fontVariantNumeric: 'tabular-nums' }}>
                {zoomLevel}%
              </span>
              <button
                type="button"
                onClick={onZoomIn}
                title="Zoom In"
                className="atd-seg-btn"
                style={{ width: '26px', padding: 0, justifyContent: 'center' }}
              >
                <ZoomIn size={13} />
              </button>
              {onFitScreen && (
                <button
                  type="button"
                  onClick={onFitScreen}
                  title="Fit to Screen"
                  className="atd-seg-btn"
                  style={{ width: '26px', padding: 0, justifyContent: 'center' }}
                >
                  <Maximize2 size={12} />
                </button>
              )}
            </div>
          </>
        )}

        {/* Mode Switcher Pill */}
        <div className="atd-seg-group" style={{ borderRadius: '999px', padding: '2px' }}>
          <button
            type="button"
            onClick={() => onStudioModeChange('timeline')}
            className={`atd-seg-btn ${studioMode === 'timeline' ? 'is-primary' : ''}`}
            style={{ borderRadius: '999px', padding: '0 11px' }}
          >
            <Layers size={12} />
            <span className="atd-hide-mobile">2D Studio</span>
          </button>
          <button
            type="button"
            onClick={() => onStudioModeChange('cineprompt')}
            className={`atd-seg-btn ${studioMode === 'cineprompt' ? 'is-primary' : ''}`}
            style={{ borderRadius: '999px', padding: '0 11px' }}
          >
            <Clapperboard size={12} />
            <span className="atd-hide-mobile">CinePrompt</span>
          </button>
        </div>

        {/* Panel Visibility Toggles */}
        {studioMode === 'timeline' && (
          <div className="atd-hide-mobile atd-seg-group">
            <button
              type="button"
              onClick={() => onTogglePanel && onTogglePanel(activeDockPanel ? null : 'characters')}
              title={activeDockPanel ? 'Close Tools Drawer' : 'Open Tools Drawer'}
              className={`atd-seg-btn ${activeDockPanel ? 'is-selected' : ''}`}
            >
              <Layers size={12} />
              <span>Tools</span>
            </button>

            <button
              type="button"
              onClick={onToggleInspector}
              title={isInspectorOpen ? 'Collapse Properties Inspector' : 'Open Properties Inspector'}
              className={`atd-seg-btn ${isInspectorOpen ? 'is-selected' : ''}`}
            >
              <Settings size={12} />
              <span>Properties</span>
            </button>
          </div>
        )}
      </div>

      {/* Right: Credits, Share & Export Primary Action */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <div
          className="atd-hide-mobile"
          title="Unlimited Free Credits"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            height: '30px',
            padding: '0 10px',
            borderRadius: '8px',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            fontSize: '0.7rem',
            fontWeight: 700,
            color: '#34d399',
            whiteSpace: 'nowrap'
          }}
        >
          <Sparkles size={12} color="#34d399" />
          <span>UNLIMITED</span>
        </div>

        <button
          type="button"
          onClick={onShare}
          title="Share Project"
          className="atd-hide-mobile atd-btn-tool"
        >
          <Share2 size={13} />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={onExport}
          className="atd-btn-tool"
          style={{
            background: 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.92) 100%)',
            border: 'none',
            color: '#fff',
            fontWeight: 700,
            padding: '0 14px',
            boxShadow: '0 2px 12px rgba(86, 77, 255, 0.35)'
          }}
        >
          <Download size={13} />
          <span className="atd-hide-mobile">Export Video</span>
        </button>
      </div>
    </header>
  );
}
