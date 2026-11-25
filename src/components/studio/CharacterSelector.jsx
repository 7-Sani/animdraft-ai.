import React, { useState, useMemo } from 'react';
import { Search, X, Check, Users } from 'lucide-react';
import { CHARACTERS_DATA, CHARACTER_CATEGORIES } from '../../data/charactersData';

export default function CharacterSelector({
  isOpen,
  onClose,
  activeCharacter,
  onSelectCharacter,
  actorsCount = 0
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [pickMode, setPickMode] = useState('add'); // 'add' | 'replace'

  const charactersList = useMemo(() => {
    let list = CHARACTERS_DATA.filter(c => !c.isFront);

    if (selectedCategory !== 'All') {
      list = list.filter(c => c.category === selectedCategory);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c => 
        (c.name || '').toLowerCase().includes(q) ||
        (c.id || '').toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q) ||
        (c.tags || []).some(t => String(t).toLowerCase().includes(q))
      );
    }

    return list;
  }, [selectedCategory, search]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#111215',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '20px',
          maxWidth: '720px',
          width: '100%',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 32px 80px rgba(0, 0, 0, 0.8)',
          overflow: 'hidden'
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              backgroundColor: 'rgba(66, 133, 244, 0.2)',
              color: '#4285F4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Users size={16} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>
                {actorsCount > 0 ? 'Add or Switch Character' : 'Select Active Character'}
              </h3>
              <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.45)' }}>
                Add multiple actors side-by-side or replace the currently selected character
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {actorsCount > 0 && (
              <div style={{ display: 'flex', backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '8px', padding: '3px' }}>
                <button
                  type="button"
                  onClick={() => setPickMode('add')}
                  style={{
                    border: 'none',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: pickMode === 'add' ? '#10b981' : 'transparent',
                    color: pickMode === 'add' ? '#fff' : 'rgba(255,255,255,0.65)'
                  }}
                >
                  + Add to Stage
                </button>
                <button
                  type="button"
                  onClick={() => setPickMode('replace')}
                  style={{
                    border: 'none',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: pickMode === 'replace' ? '#4285F4' : 'transparent',
                    color: pickMode === 'replace' ? '#fff' : 'rgba(255,255,255,0.65)'
                  }}
                >
                  Replace Active
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255, 255, 255, 0.5)',
                cursor: 'pointer',
                padding: '4px'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Search & Category Tabs */}
        <div style={{
          padding: '14px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          {/* Search Input */}
          <div style={{ position: 'relative' }}>
            <Search size={14} color="rgba(255, 255, 255, 0.4)" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 130+ characters by name, category, or tag..."
              style={{
                width: '100%',
                padding: '8px 10px 8px 32px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#fff',
                fontSize: '0.8rem',
                outline: 'none'
              }}
            />
          </div>

          {/* Categories Horizontal Scroll */}
          <div style={{
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            paddingBottom: '2px',
            scrollbarWidth: 'none'
          }}>
            {['All', ...Object.keys(CHARACTER_CATEGORIES)].map(cat => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '12px',
                    border: isSelected ? '1px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                    backgroundColor: isSelected ? '#4285F4' : 'rgba(255, 255, 255, 0.04)',
                    color: isSelected ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Characters Grid */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px'
        }}>
          {charactersList.map(char => {
            const isSelected = activeCharacter?.id === char.id || activeCharacter?.baseId === char.id;
            const thumb = char.sideAvatar || char.avatar || char.frontAvatar;

            return (
              <div
                key={char.id}
                onClick={() => {
                  onSelectCharacter(char, actorsCount > 0 ? pickMode : 'add');
                  onClose();
                }}
                style={{
                  position: 'relative',
                  backgroundColor: isSelected ? 'rgba(66, 133, 244, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                  border: isSelected ? '2px solid #4285F4' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '12px',
                  padding: '10px 8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.borderColor = 'rgba(66, 133, 244, 0.4)';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                }}
              >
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
                    <Check size={10} strokeWidth={3} color="#fff" />
                  </div>
                )}

                <div style={{ width: '64px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img
                    src={thumb}
                    alt={char.name}
                    loading="lazy"
                    style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                    onError={(e) => {
                      const fallback = char.sideAvatar || char.avatar || `https://assets.autodraft.kr/canvas-animations/characters/${char.baseId || 'deepak'}/Idle.png`;
                      if (e.target.src !== fallback) {
                        e.target.src = fallback;
                      }
                    }}
                  />
                </div>

                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  marginTop: '8px',
                  textAlign: 'center',
                  lineHeight: '1.2',
                  maxHeight: '2.4em',
                  overflow: 'hidden',
                  color: isSelected ? '#60a5fa' : '#fff'
                }}>
                  {char.name}
                </span>

                <span style={{
                  fontSize: '0.62rem',
                  color: 'rgba(255, 255, 255, 0.4)',
                  marginTop: '2px'
                }}>
                  {char.category}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
