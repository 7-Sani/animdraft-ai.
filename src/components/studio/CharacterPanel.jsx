import React from 'react';
import { ChevronLeft, Sparkles } from 'lucide-react';

export default function CharacterPanel({
  character,
  onChangeCharacter,
  onResetPose,
  activeAnimation
}) {
  if (!character) return null;

  const charName = character.name || character.id;
  const avatarUrl = character.avatar || character.sideAvatar || character.frontAvatar;

  return (
    <div style={{
      padding: '14px 18px',
      backgroundColor: 'rgba(255, 255, 255, 0.02)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    }}>
      {/* Top Row: Back / Change Character & Selected Badge */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Left: Back button + Thumbnail + Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={onChangeCharacter}
            title="Change Character"
            style={{
              padding: '6px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'rgba(255, 255, 255, 0.8)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'}
          >
            <ChevronLeft size={16} />
          </button>

          {/* Character Thumbnail */}
          <div style={{
            width: '36px',
            height: '48px',
            borderRadius: '6px',
            overflow: 'hidden',
            backgroundColor: '#000',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            flexShrink: 0
          }}>
            <img
              src={avatarUrl}
              alt={charName}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top'
              }}
              onError={(e) => {
                const fallback = character.sideAvatar || character.avatar || `https://assets.autodraft.kr/canvas-animations/characters/${character.baseId || 'deepak'}/Idle.png`;
                if (e.target.src !== fallback) {
                  e.target.src = fallback;
                }
              }}
            />
          </div>

          <div>
            <h3 style={{
              fontSize: '0.92rem',
              fontWeight: 800,
              color: '#fff',
              margin: '0 0 2px 0',
              lineHeight: 1.2
            }}>
              {charName}
            </h3>
            <span style={{
              fontSize: '0.68rem',
              color: 'rgba(255, 255, 255, 0.45)',
              fontFamily: 'monospace'
            }}>
              {character.category} • {character.id}
            </span>
          </div>
        </div>

        {/* Right: Signature AutoDraft "Selected" Gradient Badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: '8px',
          background: 'linear-gradient(90deg, #564DFF 0%, rgba(255, 163, 142, 0.89) 100%)',
          color: '#fff',
          fontSize: '0.68rem',
          fontWeight: 700,
          letterSpacing: '-0.01em',
          boxShadow: '0 2px 10px rgba(86, 77, 255, 0.3)'
        }}>
          <Sparkles size={11} />
          <span>Active Actor</span>
        </div>
      </div>

      {/* Quick Action Pills: Current Active Animation Status */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 10px',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        fontSize: '0.72rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: 'rgba(255, 255, 255, 0.4)' }}>Action:</span>
          <span style={{ color: '#60a5fa', fontWeight: 700 }}>
            {activeAnimation ? activeAnimation.name : 'Idle Breathing'}
          </span>
        </div>

        <button
          type="button"
          onClick={onChangeCharacter}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#93c5fd',
            fontSize: '0.7rem',
            fontWeight: 700,
            cursor: 'pointer',
            padding: 0,
            textDecoration: 'underline'
          }}
        >
          Switch Character
        </button>
      </div>
    </div>
  );
}
