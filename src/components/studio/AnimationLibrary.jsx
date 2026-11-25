import React, { useState, useMemo, useEffect, useRef } from 'react';
import AnimationFilters from './AnimationFilters';
import AnimationCard from './AnimationCard';
import { 
  AUTODRAFT_ANIMATIONS, 
  getAnimationCategory, 
  searchAnimationMatches,
  getAnimationMotionType
} from '../../data/autodraftAnimations';
import { ANIMAL_ANIMATIONS } from '../../data/animationSystem';
import { CHARACTERS_DATA } from '../../data/charactersData';
import { isAnimalCharacter } from '../../utils/spineConverter';
import { Search, X, Check, Footprints, MessageSquare, Swords, Music, Smile, Activity } from 'lucide-react';

const ANIM_FILTER_TABS = [
  { id: 'All', label: 'All (394)' },
  { id: 'Locomotion & Walking', label: 'Locomotion', icon: Footprints },
  { id: 'Dialogue & LipSync', label: 'LipSync / Talk', icon: MessageSquare },
  { id: 'Action & Combat', label: 'Action & Combat', icon: Swords },
  { id: 'Dance & Celebration', label: 'Dance & Cheer', icon: Music },
  { id: 'Emotions & Expressions', label: 'Emotions', icon: Smile },
  { id: 'Daily Life & Gestures', label: 'Daily Gestures', icon: Activity }
];

export default function AnimationLibrary({
  character,
  activeAnimation,
  onSelectAnimation,
  onSelectCharacter,
  selectedAngle = 'front',
  onAngleChange,
  actors = [],
  activeActorId = null,
  onSelectActor,
  onRemoveActor
}) {
  const [viewMode, setViewMode] = useState(character ? 'animations' : 'characters'); // 'animations' or 'characters'
  const [charPickMode, setCharPickMode] = useState('add'); // 'add' | 'replace'
  const [animCategory, setAnimCategory] = useState('All');
  const [animSearch, setAnimSearch] = useState('');
  const [charSearch, setCharSearch] = useState('');
  const [charCategory, setCharCategory] = useState('All');
  const prevActorKeyRef = useRef(activeActorId || character?.id || null);

  const isAnimal = isAnimalCharacter(character);

  // Switch automatically between character picker and animation list when active stage actor changes
  useEffect(() => {
    const nextKey = activeActorId || character?.id || null;
    if (!nextKey) {
      setViewMode('characters');
    } else if (nextKey !== prevActorKeyRef.current) {
      setViewMode('animations');
      setAnimCategory('All');
    }
    prevActorKeyRef.current = nextKey;
  }, [activeActorId, character?.id]);

  // 1. Filtered Animations: Animal Spine bank (10 anims) for animals, Official 394 bank for humans
  const filteredAnimations = useMemo(() => {
    let list = isAnimal ? ANIMAL_ANIMATIONS : AUTODRAFT_ANIMATIONS;

    if (animCategory !== 'All') {
      list = list.filter(item => {
        const title = typeof item === 'string' ? item : (item.id || item.name || '');
        const itemCat = typeof item === 'object' && item.category ? item.category : getAnimationCategory(title);
        return itemCat === animCategory || getAnimationCategory(title) === animCategory;
      });
    }

    if (animSearch.trim()) {
      const q = animSearch.toLowerCase();
      list = list.filter(item => {
        const title = typeof item === 'string' ? item : (item.id || item.name || '');
        const displayName = typeof item === 'object' && item.name ? item.name.toLowerCase() : '';
        return searchAnimationMatches(title, animSearch) || displayName.includes(q);
      });
    }

    return list;
  }, [isAnimal, animCategory, animSearch]);

  // 2. Filtered AutoDraft Characters
  const filteredCharacters = useMemo(() => {
    let list = CHARACTERS_DATA.filter(c => !c.isFront);

    if (charCategory !== 'All') {
      list = list.filter(c => c.category === charCategory);
    }

    if (charSearch.trim()) {
      const q = charSearch.toLowerCase();
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.tags && c.tags.some(t => t.toLowerCase().includes(q)))
      );
    }

    return list;
  }, [charCategory, charSearch]);

  const characterCategories = useMemo(() => {
    const cats = new Set(CHARACTERS_DATA.map(c => c.category).filter(Boolean));
    return ['All', ...Array.from(cats)];
  }, []);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      minHeight: 0,
      flex: 1,
      overflow: 'hidden',
      backgroundColor: '#111215'
    }}>
      {/* ============================================================== */}
      {/* VIEW A: AUTODRAFT OFFICIAL ANIMATION LIBRARY (When Actor is Picked) */}
      {/* ============================================================== */}
      {viewMode === 'animations' ? (
        <>
          {/* Official AutoDraft Header, Back Arrow, Pose Pills & Search */}
          <AnimationFilters
            character={character}
            onBackToCharacters={() => {
              setCharPickMode(actors.length > 0 ? 'replace' : 'add');
              setViewMode('characters');
            }}
            searchQuery={animSearch}
            onSearchChange={setAnimSearch}
            selectedAngle={selectedAngle}
            onAngleChange={onAngleChange}
            actors={actors}
            activeActorId={activeActorId}
            onSelectActor={onSelectActor}
            onAddActor={() => {
              setCharPickMode('add');
              setViewMode('characters');
            }}
            onRemoveActor={onRemoveActor}
          />

          {/* Quick Category Filter Strip */}
          <div style={{
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            padding: '8px 14px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            scrollbarWidth: 'none',
            flexShrink: 0,
            backgroundColor: 'rgba(0,0,0,0.2)'
          }}>
            {ANIM_FILTER_TABS.map(tab => {
              const isSelected = animCategory === tab.id;
              const Icon = tab.icon;
              const tabLabel = tab.id === 'All'
                ? (isAnimal ? `All (${ANIMAL_ANIMATIONS.length})` : tab.label)
                : tab.label;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAnimCategory(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                    backgroundColor: isSelected ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                    color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.68rem',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {Icon && <Icon size={11} />}
                  <span>{tabLabel}</span>
                </button>
              );
            })}
          </div>

          {/* 2-Column Animation Cards Grid (AutoDraft B7r component) */}
          <div style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            padding: '12px 14px',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '10px',
            alignContent: 'start',
            boxSizing: 'border-box'
          }}>
            {filteredAnimations.map((animItem) => {
              const rawTitle = typeof animItem === 'string' ? animItem : (animItem.id || animItem.name || '');
              const activeTitle = typeof activeAnimation === 'string' ? activeAnimation : (activeAnimation?.id || activeAnimation?.name || '');
              const isSelected = activeTitle.replace(/[\s_]/g, '').toLowerCase() === rawTitle.replace(/[\s_]/g, '').toLowerCase();

              return (
                <AnimationCard
                  key={rawTitle}
                  animation={animItem}
                  character={character}
                  selectedAngle={selectedAngle}
                  isSelected={isSelected}
                  onSelect={(anim) => {
                    const raw = typeof anim === 'string' ? anim : (anim.id || anim.name || '');
                    const animObj = typeof anim === 'string' ? {
                      id: raw,
                      name: raw.replace(/_/g, ' '),
                      motionType: getAnimationMotionType(raw),
                      durationSec: 3.0
                    } : {
                      ...anim,
                      motionType: anim.motionType || getAnimationMotionType(anim.id || anim.name)
                    };
                    onSelectAnimation(animObj);
                  }}
                />
              );
            })}

            {filteredAnimations.length === 0 && (
              <div style={{
                gridColumn: '1 / -1',
                padding: '40px 16px',
                textAlign: 'center',
                color: 'rgba(255, 255, 255, 0.45)',
                fontSize: '0.8rem'
              }}>
                No animations found matching "{animSearch}".
              </div>
            )}
          </div>
        </>
      ) : (
        /* ============================================================== */
        /* VIEW B: AUTODRAFT CHARACTER SELECTION GRID (y6e component)      */
        /* ============================================================== */
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, flex: 1, overflow: 'hidden' }}>
          {/* Header & Search */}
          <div style={{
            padding: '12px 14px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            flexShrink: 0
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ fontSize: '0.813rem', fontWeight: 700, color: '#fff' }}>
                {actors.length > 0 && charPickMode === 'add' ? 'Add Character to Stage' : 'Select Character'}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {actors.length > 0 && (
                  <div style={{ display: 'flex', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '6px', padding: '2px' }}>
                    <button
                      type="button"
                      onClick={() => setCharPickMode('add')}
                      style={{
                        border: 'none',
                        borderRadius: '4px',
                        padding: '2px 7px',
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        backgroundColor: charPickMode === 'add' ? '#10b981' : 'transparent',
                        color: charPickMode === 'add' ? '#fff' : 'rgba(255,255,255,0.6)'
                      }}
                    >
                      + Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setCharPickMode('replace')}
                      style={{
                        border: 'none',
                        borderRadius: '4px',
                        padding: '2px 7px',
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        backgroundColor: charPickMode === 'replace' ? '#4285F4' : 'transparent',
                        color: charPickMode === 'replace' ? '#fff' : 'rgba(255,255,255,0.6)'
                      }}
                    >
                      Replace
                    </button>
                  </div>
                )}
                {character && (
                  <button
                    type="button"
                    onClick={() => setViewMode('animations')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#60a5fa',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <Search
                size={14}
                color="rgba(255, 255, 255, 0.4)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                value={charSearch}
                onChange={(e) => setCharSearch(e.target.value)}
                placeholder="Search Characters"
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 34px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '0.78rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              {charSearch && (
                <button
                  type="button"
                  onClick={() => setCharSearch('')}
                  style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Category Filter Pills (AutoDraft N7r component) */}
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {characterCategories.map(cat => {
                const isSelected = charCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCharCategory(cat)}
                    style={{
                      background: isSelected ? '#FFFFFF' : '#303031',
                      color: isSelected ? '#1A1B1E' : '#D1D1D2',
                      borderRadius: '0.55rem',
                      padding: '4px 10px',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.70rem',
                      cursor: 'pointer',
                      border: 'none',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Character Cards Grid (AutoDraft y6e component) */}
          <div style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            padding: '12px 14px',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '10px',
            alignContent: 'start',
            boxSizing: 'border-box'
          }}>
            {filteredCharacters.map((char) => {
              const isSelected = character?.id === char.id;
              const charThumb = char.frontAvatar || char.avatar || char.sideAvatar;

              return (
                <div
                  key={char.id}
                  onClick={() => {
                    onSelectCharacter(char, actors.length > 0 ? charPickMode : 'add');
                    setViewMode('animations');
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '10px 8px',
                    borderRadius: '0.75rem',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.15)' : '#1A1B1E',
                    border: isSelected ? '1.5px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                    position: 'relative',
                    transition: 'all 0.15s ease',
                    boxSizing: 'border-box'
                  }}
                >
                  {actors.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCharacter(char, 'add');
                        setViewMode('animations');
                      }}
                      title={`Add ${char.name} alongside stage characters`}
                      style={{
                        position: 'absolute',
                        top: '6px',
                        left: '6px',
                        padding: '2px 6px',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(16, 185, 129, 0.2)',
                        border: '1px solid rgba(16, 185, 129, 0.45)',
                        color: '#34d399',
                        fontSize: '0.6rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                        zIndex: 2
                      }}
                    >
                      + Add
                    </button>
                  )}
                  {isSelected && (
                    <div style={{
                      position: 'absolute',
                      top: '6px',
                      right: '6px',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#4285F4',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Check size={10} color="#fff" strokeWidth={3} />
                    </div>
                  )}

                  <div style={{
                    width: '60px',
                    height: '80px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}>
                    <img
                      src={charThumb}
                      alt={char.name}
                      style={{
                        height: '100%',
                        objectFit: 'contain',
                        pointerEvents: 'none'
                      }}
                      onError={(e) => {
                        e.target.src = char.sideAvatar || char.avatar;
                      }}
                    />
                  </div>

                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: isSelected ? '#93c5fd' : '#fff',
                    marginTop: '6px',
                    textAlign: 'center',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    width: '100%'
                  }}>
                    {char.name}
                  </span>
                  <span style={{
                    fontSize: '0.62rem',
                    color: 'rgba(255, 255, 255, 0.45)',
                    marginTop: '1px'
                  }}>
                    {char.category}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
