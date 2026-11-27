import React, { useMemo } from 'react';
import {
  Mic,
  MicOff,
  Eye,
  Hand,
  Footprints,
  Smile,
  Activity,
  RotateCcw,
  Sparkles,
  X
} from 'lucide-react';
import {
  SPEAKING_STYLE_OPTIONS,
  formatAnimLabel,
  getActorBaseAnimKey,
  getTrackOptionsForActor
} from '../../utils/actorLayerUtils';
import { isAnimalCharacter } from '../../utils/spineConverter';

/**
 * AutoDraft "100+ Custom Anim Controls" layered mixer widget.
 * Supports stacked Full-Body (Track 0) + Hands (Track 1) + Legs (Track 2) + Facial (Track 3) + Speaking (Track 4) + Blink (Track 5).
 */
export default function ActorLayerControls({
  actor,
  onUpdateActor,
  onBrowseLayer,
  variant = 'inspector' // 'inspector' | 'compact'
}) {
  const isAnimal = isAnimalCharacter(actor?.character);
  const baseKey = getActorBaseAnimKey(actor);
  const handClip = actor?.handAnimation || '';
  const legClip = actor?.legAnimation || '';
  const exprClip = actor?.expressionAnimation || '';
  const isSpeaking = Boolean(actor?.isSpeaking);
  const speakingStyle = actor?.speakingStyle || 'Lipsing_Loop_No_Movement';
  const autoBlink = actor?.autoBlink !== false;

  const baseOptions = useMemo(() => getTrackOptionsForActor(actor, 'full_body'), [actor?.character?.id, actor?.angle]);
  const handOptions = useMemo(() => getTrackOptionsForActor(actor, 'hand_part'), [actor?.character?.id, actor?.angle]);
  const legOptions = useMemo(() => getTrackOptionsForActor(actor, 'leg_part'), [actor?.character?.id, actor?.angle]);
  const exprOptions = useMemo(() => getTrackOptionsForActor(actor, 'expression'), [actor?.character?.id, actor?.angle]);

  if (!actor || !actor.character) return null;

  const hasAnyLayer = Boolean(handClip || legClip || exprClip || isSpeaking);

  const patchActor = (patch) => {
    if (onUpdateActor) onUpdateActor(actor.uid, patch);
  };

  const handleResetLayers = () => {
    patchActor({
      handAnimation: null,
      legAnimation: null,
      expressionAnimation: null,
      isSpeaking: false,
      autoBlink: true
    });
  };

  // COMPACT DRAWER STRIP MODE (inside AnimationLibrary above the GIF grid)
  if (variant === 'compact') {
    if (isAnimal) return null;

    return (
      <div
        data-testid="actor-layer-strip"
        style={{
          padding: '8px 10px',
          borderRadius: '10px',
          backgroundColor: 'rgba(18, 22, 32, 0.92)',
          border: '1px solid rgba(96, 165, 250, 0.22)',
          display: 'flex',
          flexDirection: 'column',
          gap: '7px',
          flexShrink: 0
        }}
      >
        {/* Top status & quick toggles row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#93c5fd', letterSpacing: '0.03em', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Sparkles size={11} color="#60a5fa" />
            Custom Anim Controls
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <button
              type="button"
              data-testid="toggle-speaking-btn"
              onClick={() => patchActor({ isSpeaking: !isSpeaking })}
              title="Toggle auto Speaking lip-sync on top of current pose"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 7px',
                borderRadius: '6px',
                border: isSpeaking ? '1px solid rgba(16, 185, 129, 0.6)' : '1px solid rgba(255,255,255,0.12)',
                backgroundColor: isSpeaking ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.05)',
                color: isSpeaking ? '#6ee7b7' : 'rgba(255,255,255,0.72)',
                fontSize: '0.66rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {isSpeaking ? <Mic size={10} /> : <MicOff size={10} />}
              <span>Speaking: {isSpeaking ? 'Yes' : 'No'}</span>
            </button>

            <button
              type="button"
              data-testid="toggle-blink-btn"
              onClick={() => patchActor({ autoBlink: !autoBlink })}
              title="Toggle automatic Eye Blink"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                padding: '3px 7px',
                borderRadius: '6px',
                border: autoBlink ? '1px solid rgba(96, 165, 250, 0.5)' : '1px solid rgba(255,255,255,0.12)',
                backgroundColor: autoBlink ? 'rgba(66, 133, 244, 0.16)' : 'rgba(255,255,255,0.04)',
                color: autoBlink ? '#93c5fd' : 'rgba(255,255,255,0.55)',
                fontSize: '0.66rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <Eye size={10} />
              <span>Blink</span>
            </button>

            {hasAnyLayer && (
              <button
                type="button"
                onClick={handleResetLayers}
                title="Clear all stacked Hands, Legs, Facial & Speaking layers"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '22px',
                  height: '22px',
                  borderRadius: '6px',
                  border: '1px solid rgba(248, 113, 113, 0.35)',
                  backgroundColor: 'rgba(239, 68, 68, 0.12)',
                  color: '#fca5a5',
                  cursor: 'pointer'
                }}
              >
                <RotateCcw size={10} />
              </button>
            )}
          </div>
        </div>

        {/* Active Track Chips: click chip to jump library filter to that Track Role; click X to clear */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          <button
            type="button"
            onClick={() => onBrowseLayer && onBrowseLayer('full_body')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 7px',
              borderRadius: '999px',
              border: '1px solid rgba(96,165,250,0.35)',
              backgroundColor: 'rgba(66,133,244,0.14)',
              color: '#dbeafe',
              fontSize: '0.64rem',
              fontWeight: 700,
              cursor: 'pointer',
              maxWidth: '100%'
            }}
          >
            <Activity size={10} color="#60a5fa" />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '112px' }}>
              Body: {formatAnimLabel(baseKey)}
            </span>
          </button>

          {[
            { key: 'handAnimation', role: 'hand_part', label: 'Hands', value: handClip, icon: Hand, color: '#34d399', bg: 'rgba(16,185,129,0.14)', border: 'rgba(52,211,153,0.4)' },
            { key: 'legAnimation', role: 'leg_part', label: 'Legs', value: legClip, icon: Footprints, color: '#fbbf24', bg: 'rgba(245,158,11,0.14)', border: 'rgba(251,191,36,0.4)' },
            { key: 'expressionAnimation', role: 'expression', label: 'Face', value: exprClip, icon: Smile, color: '#f472b6', bg: 'rgba(236,72,153,0.14)', border: 'rgba(244,114,182,0.4)' }
          ].map(({ key, role, label, value, icon: IconComp, color, bg, border }) => (
            <div
              key={key}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                padding: '2px 6px',
                borderRadius: '999px',
                border: `1px solid ${value ? border : 'rgba(255,255,255,0.1)'}`,
                backgroundColor: value ? bg : 'rgba(255,255,255,0.03)',
                color: value ? '#fff' : 'rgba(255,255,255,0.52)',
                fontSize: '0.64rem',
                fontWeight: 700
              }}
            >
              <button
                type="button"
                onClick={() => onBrowseLayer && onBrowseLayer(role)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'inherit',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: 'inherit',
                  fontWeight: 'inherit',
                  cursor: 'pointer'
                }}
              >
                <IconComp size={10} color={value ? color : 'rgba(255,255,255,0.4)'} />
                <span style={{ maxWidth: '88px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {value ? formatAnimLabel(value) : `+ ${label}`}
                </span>
              </button>
              {value && (
                <button
                  type="button"
                  onClick={() => patchActor({ [key]: null })}
                  title={`Remove ${label} layer`}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '0 1px',
                    color: '#fca5a5',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center'
                  }}
                >
                  <X size={10} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // FULL INSPECTOR CARD MODE (Right Properties Inspector)
  const layerSelectStyle = {
    width: '100%',
    minWidth: 0,
    padding: '6px 8px',
    borderRadius: '7px',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    color: '#fff',
    fontSize: '0.72rem',
    fontWeight: 600,
    outline: 'none',
    cursor: 'pointer'
  };

  return (
    <div className="atd-inspector-card" data-testid="inspector-custom-anim-controls">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
        <span className="atd-inspector-title" style={{ color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Sparkles size={12} color="#60a5fa" />
          Custom Anim Controls
        </span>
        {hasAnyLayer && !isAnimal && (
          <button
            type="button"
            className="atd-btn-tool is-ghost"
            onClick={handleResetLayers}
            title="Clear Hands, Legs, Facial & Speaking overlays"
            style={{ height: '22px', padding: '0 7px', fontSize: '0.64rem', color: '#fca5a5' }}
          >
            <RotateCcw size={10} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Speaking (Yes / No) + Eye Blink Quick Toggles */}
      {!isAnimal && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            <button
              type="button"
              data-testid="inspector-speaking-toggle"
              className={`atd-btn-tool ${isSpeaking ? 'is-emerald' : ''}`}
              onClick={() => patchActor({ isSpeaking: !isSpeaking })}
              style={{ justifyContent: 'space-between', padding: '0 8px', fontSize: '0.68rem' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {isSpeaking ? <Mic size={12} /> : <MicOff size={12} />}
                <span>Speaking</span>
              </span>
              <span>{isSpeaking ? 'YES' : 'NO'}</span>
            </button>

            <button
              type="button"
              data-testid="inspector-blink-toggle"
              className={`atd-btn-tool ${autoBlink ? 'is-selected' : ''}`}
              onClick={() => patchActor({ autoBlink: !autoBlink })}
              style={{ justifyContent: 'space-between', padding: '0 8px', fontSize: '0.68rem' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Eye size={12} />
                <span>Blink</span>
              </span>
              <span>{autoBlink ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {isSpeaking && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '0.66rem', color: 'rgba(110, 231, 183, 0.85)', fontWeight: 700 }}>
                Lip-Sync Dialogue Style (Track 4)
              </span>
              <select
                value={speakingStyle}
                onChange={(e) => patchActor({ speakingStyle: e.target.value })}
                style={layerSelectStyle}
              >
                {SPEAKING_STYLE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id} style={{ backgroundColor: '#131516' }}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </>
      )}

      {/* Track 0: Base Body Motion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.67rem', color: 'rgba(255,255,255,0.68)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Activity size={11} color="#60a5fa" />
            Base Body (Track 0)
          </span>
          {onBrowseLayer && !isAnimal && (
            <button
              type="button"
              onClick={() => onBrowseLayer('full_body')}
              style={{ background: 'none', border: 'none', color: '#60a5fa', fontSize: '0.64rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
            >
              Browse
            </button>
          )}
        </div>
        <select
          data-testid="select-base-layer"
          value={baseKey}
          onChange={(e) => patchActor({
            animation: {
              id: e.target.value,
              name: e.target.value.replace(/_/g, ' '),
              category: 'Custom Stack',
              durationSec: 2.5
            }
          })}
          style={layerSelectStyle}
        >
          {baseOptions.map((opt) => (
            <option key={opt.id} value={opt.id} style={{ backgroundColor: '#131516' }}>
              {opt.name}
            </option>
          ))}
        </select>
      </div>

      {/* Stacked Partial Body & Facial Tracks (Humanoid Spine Rigs) */}
      {!isAnimal && [
        {
          field: 'handAnimation',
          role: 'hand_part',
          title: `Hands Control (${handOptions.length})`,
          value: handClip,
          options: handOptions,
          icon: Hand,
          color: '#34d399',
          testId: 'select-hand-layer'
        },
        {
          field: 'legAnimation',
          role: 'leg_part',
          title: `Legs Control (${legOptions.length})`,
          value: legClip,
          options: legOptions,
          icon: Footprints,
          color: '#fbbf24',
          testId: 'select-leg-layer'
        },
        {
          field: 'expressionAnimation',
          role: 'expression',
          title: `Facial & Eye Controls (${exprOptions.length})`,
          value: exprClip,
          options: exprOptions,
          icon: Smile,
          color: '#f472b6',
          testId: 'select-expression-layer'
        }
      ].map(({ field, role, title, value, options, icon: IconComp, color, testId }) => (
        <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.67rem', color: 'rgba(255,255,255,0.68)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
              <IconComp size={11} color={color} />
              {title}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {value && (
                <button
                  type="button"
                  onClick={() => patchActor({ [field]: null })}
                  style={{ background: 'none', border: 'none', color: '#fca5a5', fontSize: '0.62rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  Clear
                </button>
              )}
              {onBrowseLayer && (
                <button
                  type="button"
                  onClick={() => onBrowseLayer(role)}
                  style={{ background: 'none', border: 'none', color: '#60a5fa', fontSize: '0.64rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  Browse
                </button>
              )}
            </div>
          </div>
          <select
            data-testid={testId}
            value={value}
            onChange={(e) => patchActor({ [field]: e.target.value || null })}
            style={{
              ...layerSelectStyle,
              borderColor: value ? `${color}88` : 'rgba(255, 255, 255, 0.12)'
            }}
          >
            <option value="" style={{ backgroundColor: '#131516', color: '#9ca3af' }}>
              None (Inherit from Base)
            </option>
            {options.map((opt) => (
              <option key={opt.id} value={opt.id} style={{ backgroundColor: '#131516' }}>
                {opt.label || opt.name}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
