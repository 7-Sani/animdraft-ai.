import React from 'react';
import {
  User,
  Image as ImageIcon,
  Clapperboard,
  Wand2,
  Video,
  Volume2,
  Grid,
  Type,
  SlidersHorizontal
} from 'lucide-react';

export const EDITOR_DOCK_ITEMS = [
  { id: 'characters', label: 'Characters', icon: User, drawerWidth: 400 },
  { id: 'assets', label: 'Assets', icon: ImageIcon, drawerWidth: 320 },
  { id: 'scenes', label: 'Scenes', icon: Clapperboard, drawerWidth: 320 },
  { id: 'image-gen', label: 'Image Gen', icon: Wand2, drawerWidth: 340 },
  { id: 'video-gen', label: 'Video Gen', icon: Video, drawerWidth: 340 },
  { id: 'audio-gen', label: 'Audio Gen', icon: Volume2, drawerWidth: 340 },
  { id: 'thumbnail-gen', label: 'Thumbnails', icon: Grid, drawerWidth: 320 },
  { id: 'text', label: 'Text', icon: Type, drawerWidth: 290 },
];

export default function EditorLeftDock({
  activePanel,
  onTogglePanel
}) {
  return (
    <aside 
      className="atd-editor-left-dock"
      style={{
        backgroundColor: '#111215',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 0',
        userSelect: 'none',
        zIndex: 30,
        flexShrink: 0
      }}
    >
      {/* Top Main Tools */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        gap: '4px'
      }}>
        {EDITOR_DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePanel === item.id;

          return (
            <button
              key={item.id}
              type="button"
              className="atd-dock-btn"
              onClick={() => onTogglePanel(item.id)}
              title={item.label}
              style={{
                borderRadius: '10px',
                backgroundColor: isActive ? 'rgba(66, 133, 244, 0.15)' : 'transparent',
                border: 'none',
                color: isActive ? '#60a5fa' : 'rgba(255, 255, 255, 0.6)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                cursor: 'pointer',
                position: 'relative',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.color = '#fff';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)';
                }
              }}
            >
              {/* Active blue indicator pill */}
              {isActive && (
                <div style={{
                  position: 'absolute',
                  left: '-4px',
                  top: '12px',
                  bottom: '12px',
                  width: '3px',
                  backgroundColor: '#4285F4',
                  borderRadius: '0 4px 4px 0'
                }} />
              )}
              <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
              <span style={{
                fontSize: '0.65rem',
                fontWeight: isActive ? 700 : 500,
                letterSpacing: '-0.01em',
                lineHeight: 1
              }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Settings Tool */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        paddingTop: '8px',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        <button
          type="button"
          className="atd-dock-btn"
          onClick={() => onTogglePanel('settings')}
          title="Project Settings"
          style={{
            borderRadius: '10px',
            backgroundColor: activePanel === 'settings' ? 'rgba(66, 133, 244, 0.15)' : 'transparent',
            border: 'none',
            color: activePanel === 'settings' ? '#60a5fa' : 'rgba(255, 255, 255, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            if (activePanel !== 'settings') {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.color = '#fff';
            }
          }}
          onMouseLeave={(e) => {
            if (activePanel !== 'settings') {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)';
            }
          }}
        >
          <SlidersHorizontal size={18} />
          <span style={{ fontSize: '0.625rem', fontWeight: 600 }}>Settings</span>
        </button>
      </div>
    </aside>
  );
}
