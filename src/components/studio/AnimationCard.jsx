import React, { useState } from 'react';
import {
  Check,
  Footprints,
  MessageSquare,
  Swords,
  Music,
  Smile,
  Activity
} from 'lucide-react';
import { 
  getAutodraftAnimationThumbnail,
  getAnimationCategory,
  getAnimationTrackType
} from '../../data/autodraftAnimations';
import { isAnimalCharacter } from '../../utils/spineConverter';

// Detect animation category & motion properties
export function getAnimationCategoryInfo(animName) {
  const cat = getAnimationCategory(animName);
  const track = getAnimationTrackType(animName);
  const explicitTrackLabel =
    track === 'hand_part' ? 'Hands' :
    track === 'leg_part' ? 'Legs' :
    track === 'expression' ? 'Face' :
    null;

  if (cat === 'Locomotion & Walking') {
    return {
      category: 'Locomotion',
      trackLabel: explicitTrackLabel || 'Full',
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.15)',
      Icon: Footprints,
      motionClass: 'anim-motion-locomotion'
    };
  }
  if (cat === 'Dialogue & LipSync') {
    return {
      category: 'LipSync & Talk',
      trackLabel: explicitTrackLabel || 'Speech',
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.15)',
      Icon: MessageSquare,
      motionClass: 'anim-motion-talk'
    };
  }
  if (cat === 'Action & Combat') {
    return {
      category: 'Action & Combat',
      trackLabel: explicitTrackLabel || 'Combat',
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.15)',
      Icon: Swords,
      motionClass: 'anim-motion-combat'
    };
  }
  if (cat === 'Dance & Celebration') {
    return {
      category: 'Dance & Cheer',
      trackLabel: explicitTrackLabel || 'Dance',
      color: '#ec4899',
      bg: 'rgba(236, 72, 153, 0.15)',
      Icon: Music,
      motionClass: 'anim-motion-dance'
    };
  }
  if (cat === 'Emotions & Expressions') {
    return {
      category: 'Emotions',
      trackLabel: explicitTrackLabel || 'Emotion',
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.15)',
      Icon: Smile,
      motionClass: 'anim-motion-emotion'
    };
  }
  return {
    category: 'Daily Gestures',
    trackLabel: explicitTrackLabel || 'Pose',
    color: '#8b5cf6',
    bg: 'rgba(139, 92, 246, 0.15)',
    Icon: Activity,
    motionClass: 'anim-motion-idle'
  };
}

// AutoDraft Official Animation Card (Enhanced with interactive live procedural previews)
export default function AnimationCard({
  animation,
  character,
  selectedAngle = 'front-side',
  isSelected = false,
  onSelect
}) {
  const [imgError, setImgError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Animation title (e.g. "Ak_47_Fire" or { name: "Ak 47 Fire" })
  const rawTitle = typeof animation === 'string' ? animation : (animation.id || animation.name || 'Idle');
  const displayTitle = rawTitle.replace(/_/g, ' ');

  // Reset imgError state when animation or angle changes
  React.useEffect(() => {
    setImgError(false);
  }, [rawTitle, selectedAngle]);

  // Category Info
  const catInfo = getAnimationCategoryInfo(rawTitle);
  const CategoryIcon = catInfo.Icon;

  // AutoDraft thumbnail source: always use full-body .gif on cards so limbs/heads never look detached
  const isAnimal = isAnimalCharacter(character);
  const gifUrl = isAnimal ? null : getAutodraftAnimationThumbnail(rawTitle, selectedAngle, true);

  // Character fallback portrait if gif not available
  const charFallback = (selectedAngle === 'front' && character?.frontAvatar)
    ? character.frontAvatar
    : (character?.avatar || character?.sideAvatar || `/assets/characters/${character?.baseId || character?.id || 'deepak'}/three-quarter-front/Idle.png`);

  return (
    <div
      onClick={() => onSelect(animation)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        color: '#FFFFFF',
        width: '100%',
        height: '140px',
        minWidth: 0,
        maxWidth: '100%',
        minHeight: '140px',
        borderRadius: '0.85rem',
        cursor: 'pointer',
        backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.18)' : '#16171B',
        border: isSelected ? '2px solid #4285F4' : isHovered ? '1px solid rgba(255, 255, 255, 0.25)' : '1px solid rgba(255, 255, 255, 0.08)',
        outline: 'none',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        padding: '8px 8px 6px 8px',
        transition: 'border 0.18s ease, transform 0.18s ease, background-color 0.18s ease',
        transform: isHovered && !isSelected ? 'translateY(-2px)' : 'none',
        boxShadow: isSelected ? '0 4px 20px rgba(66, 133, 244, 0.35)' : '0 2px 10px rgba(0,0,0,0.3)'
      }}
    >
      {/* Category Icon & Track Badge at Top Left */}
      <div style={{
        position: 'absolute',
        top: '6px',
        left: '6px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        zIndex: 2
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '3px',
          padding: '2px 5px',
          borderRadius: '5px',
          backgroundColor: catInfo.bg,
          border: `1px solid ${catInfo.color}33`,
          color: catInfo.color,
          fontSize: '0.58rem',
          fontWeight: 800,
          letterSpacing: '0.01em'
        }}>
          <CategoryIcon size={10} />
          <span>{catInfo.category.split(' ')[0]}</span>
        </div>

        {catInfo.trackLabel && (
          <div style={{
            padding: '2px 4px',
            borderRadius: '4px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            color: 'rgba(255, 255, 255, 0.65)',
            fontSize: '0.52rem',
            fontWeight: 700
          }}>
            {catInfo.trackLabel}
          </div>
        )}
      </div>

      {/* Selected Indicator Pill */}
      {isSelected && (
        <div style={{
          position: 'absolute',
          top: '6px',
          right: '6px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          backgroundColor: '#4285F4',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(66, 133, 244, 0.5)',
          zIndex: 3
        }}>
          <Check size={11} strokeWidth={3} color="#fff" />
        </div>
      )}

      {/* Stage Area with Character performing dynamic motion */}
      <div style={{
        flex: 1,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        paddingTop: '14px'
      }}>
        <img
          src={(imgError || !gifUrl) ? charFallback : gifUrl}
          alt={displayTitle}
          loading="lazy"
          onError={() => setImgError(true)}
          style={{
            height: '80%',
            maxHeight: '75px',
            objectFit: 'contain',
            pointerEvents: 'none',
            userSelect: 'none',
            filter: isSelected ? 'drop-shadow(0 4px 10px rgba(66,133,244,0.4))' : 'drop-shadow(0 4px 8px rgba(0,0,0,0.4))',
            transform: (isHovered || isSelected)
              ? catInfo.category === 'Locomotion'
                ? 'translateY(-4px) scale(1.04)'
                : catInfo.category === 'Dance & Cheer'
                ? 'rotate(-2deg) scale(1.05)'
                : catInfo.category === 'Action & Combat'
                ? 'translateX(3px) scale(1.05)'
                : 'scale(1.04)'
              : 'scale(1)',
            transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)'
          }}
        />
      </div>

      {/* Title at bottom */}
      <div style={{
        width: '100%',
        textAlign: 'center',
        paddingTop: '2px',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)'
      }}>
        <div style={{
          color: isSelected ? '#93c5fd' : 'rgba(255, 255, 255, 0.9)',
          fontSize: '0.68rem',
          fontWeight: 700,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          textTransform: 'capitalize',
          letterSpacing: '-0.01em'
        }}>
          {displayTitle}
        </div>
      </div>
    </div>
  );
}
