import React from 'react';
import { Search, X, ChevronLeft, Plus } from 'lucide-react';
import { AUTODRAFT_POSES } from '../../data/autodraftAnimations';

// AutoDraft Official Animation Header & Filters
export default function AnimationFilters({
  character,
  onBackToCharacters,
  searchQuery,
  onSearchChange,
  selectedAngle = 'front',
  onAngleChange,
  actors = [],
  activeActorId = null,
  onSelectActor,
  onAddActor,
  onRemoveActor
}) {
  const charThumb = (selectedAngle === 'front' && character?.frontAvatar)
    ? character.frontAvatar
    : (character?.avatar || character?.sideAvatar || `https://assets.autodraft.kr/canvas-animations/characters/${character?.baseId || character?.id || 'deepak'}/Idle.png`);

  const charDisplayName = (character?.name || 'Deepak').replace(/\(.*\)/, '').trim();

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      padding: '12px 14px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      backgroundColor: '#111215',
      flexShrink: 0
    }}>
      {/* 0. Multi-Actor Stage Cast Switcher Bar */}
      {actors.length > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          overflowX: 'auto',
          scrollbarWidth: 'none',
          paddingBottom: '2px'
        }}>
          {actors.map((act, idx) => {
            const isAct = act.uid === activeActorId;
            const shortName = (act.character?.name || `Actor ${idx + 1}`).split(' ')[0];
            return (
              <div
                key={act.uid}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 7px',
                  borderRadius: '999px',
                  backgroundColor: isAct ? 'rgba(66, 133, 244, 0.24)' : 'rgba(255, 255, 255, 0.06)',
                  border: isAct ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.1)',
                  flexShrink: 0
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectActor && onSelectActor(act.uid)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: isAct ? '#93c5fd' : 'rgba(255, 255, 255, 0.8)',
                    fontSize: '0.66rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  {shortName}
                </button>
                {onRemoveActor && actors.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveActor(act.uid);
                    }}
                    title={`Remove ${shortName}`}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'rgba(255, 255, 255, 0.45)',
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex'
                    }}
                  >
                    <X size={10} />
                  </button>
                )}
              </div>
            );
          })}
          {onAddActor && (
            <button
              type="button"
              onClick={onAddActor}
              title="Add another character to the stage"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
                padding: '3px 8px',
                borderRadius: '999px',
                backgroundColor: 'rgba(16, 185, 129, 0.16)',
                border: '1px solid rgba(16, 185, 129, 0.45)',
                color: '#34d399',
                fontSize: '0.66rem',
                fontWeight: 800,
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              <Plus size={11} />
              <span>Add Actor</span>
            </button>
          )}
        </div>
      )}

      {/* 1. AutoDraft Selected Character Header Banner (L7r component) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: '0.5rem',
        padding: '6px 10px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backgroundColor: 'rgba(255, 255, 255, 0.03)'
      }}>
        {/* Left: Back Button, Character Portrait & Name */}
        <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: '8px' }}>
          {/* Back button to character selection */}
          <button
            type="button"
            onClick={onBackToCharacters}
            title="Choose different character"
            style={{
              cursor: 'pointer',
              background: 'none',
              border: 'none',
              padding: '2px',
              color: 'rgba(255, 255, 255, 0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.75)'}
          >
            <ChevronLeft size={20} />
          </button>

          {/* Character Thumbnail */}
          <div style={{
            width: '2rem',
            height: '3rem',
            overflow: 'hidden',
            borderRadius: '4px',
            backgroundColor: '#000',
            flexShrink: 0
          }}>
            <img
              src={charThumb}
              alt={charDisplayName}
              style={{
                width: '2rem',
                height: '3rem',
                objectFit: 'cover',
                objectPosition: 'top'
              }}
              onError={(e) => {
                e.target.src = 'https://assets.autodraft.kr/thumbnails/thumbnail.png';
              }}
            />
          </div>

          {/* Character Name */}
          <span style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            color: '#fff',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '120px'
          }}>
            {charDisplayName}
          </span>
        </div>

        {/* Right: AutoDraft Official Gradient "Selected" Badge */}
        <div style={{
          color: '#fff',
          fontSize: '0.625rem',
          height: 'fit-content',
          fontWeight: 700,
          borderRadius: '0.5rem',
          padding: '0.25rem 0.5rem',
          background: 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.89) 100%)',
          letterSpacing: '-0.01em',
          userSelect: 'none',
          boxShadow: '0 2px 8px rgba(86, 77, 255, 0.35)'
        }}>
          Selected
        </div>
      </div>

      {/* 2. AutoDraft Search Animations Bar */}
      <div style={{ position: 'relative' }}>
        <Search
          size={14}
          color="rgba(255, 255, 255, 0.4)"
          style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)'
          }}
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search Animations"
          style={{
            width: '100%',
            padding: '8px 12px 8px 34px',
            borderRadius: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff',
            fontSize: '0.78rem',
            outline: 'none',
            fontFamily: 'inherit',
            boxSizing: 'border-box',
            transition: 'border-color 0.15s ease'
          }}
          onFocus={(e) => e.target.style.borderColor = '#4285F4'}
          onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'transparent',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.5)',
              cursor: 'pointer',
              padding: 0
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* 3. AutoDraft Pose Angle Filter Pills (F7r component) */}
      <div style={{
        display: 'flex',
        gap: '6px',
        flexWrap: 'wrap',
        userSelect: 'none'
      }}>
        {AUTODRAFT_POSES.map(({ pose, label }) => {
          const isSelected = selectedAngle === pose;
          return (
            <button
              key={pose}
              type="button"
              onClick={() => onAngleChange(pose)}
              style={{
                borderRadius: '999px',
                backgroundColor: isSelected ? 'white' : 'rgba(255, 255, 255, 0.12)',
                color: isSelected ? '#111215' : 'rgba(255, 255, 255, 0.96)',
                fontSize: '10px',
                fontWeight: 600,
                lineHeight: 1.1,
                letterSpacing: '-0.01em',
                cursor: 'pointer',
                userSelect: 'none',
                padding: '6px 12px',
                textAlign: 'center',
                border: 'none',
                boxShadow: isSelected 
                  ? '0 0 0 1px rgba(255, 255, 255, 0.08) inset' 
                  : 'inset 0 1px 0 rgba(255, 255, 255, 0.04)',
                transition: 'background-color 0.18s ease, color 0.18s ease'
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
