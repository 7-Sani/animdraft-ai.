import React, { useEffect, useState, useCallback } from 'react';
import { Maximize2, RotateCw, Smartphone } from 'lucide-react';

/**
 * Returns true only for mobile phones and tablets (never desktop/laptop PCs).
 */
export function isMobileOrTabletDevice() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isExplicitMobileOrTabletUA =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Kindle|Silk|PlayBook|Mobile|Tablet/i.test(ua);
  const isIpadDesktopMode =
    (/Macintosh/i.test(ua) || navigator.platform === 'MacIntel') && (navigator.maxTouchPoints || 0) > 1;
  const isUaDataMobile = Boolean(navigator.userAgentData?.mobile);
  const isCoarseTouchOnly =
    Boolean(window.matchMedia?.('(pointer: coarse) and (hover: none)')?.matches) &&
    (navigator.maxTouchPoints || 0) > 0 &&
    !/Windows NT/i.test(ua);

  return isExplicitMobileOrTabletUA || isIpadDesktopMode || isUaDataMobile || isCoarseTouchOnly;
}

/**
 * Returns true when the viewport is currently taller than wide (portrait).
 */
export function isPortraitOrientation() {
  if (typeof window === 'undefined') return false;
  if (window.innerWidth > 0 && window.innerHeight > 0 && window.innerWidth !== window.innerHeight) {
    return window.innerHeight > window.innerWidth;
  }
  const type = window.screen?.orientation?.type || '';
  if (type.startsWith('portrait')) return true;
  if (type.startsWith('landscape')) return false;
  return Boolean(window.matchMedia?.('(orientation: portrait)')?.matches);
}

export default function LandscapeGuard() {
  const [shouldBlockPortrait, setShouldBlockPortrait] = useState(
    () => isMobileOrTabletDevice() && isPortraitOrientation()
  );
  const [isAttemptingLock, setIsAttemptingLock] = useState(false);
  const [lockHint, setLockHint] = useState('');

  const syncOrientationState = useCallback(() => {
    const mobileOrTablet = isMobileOrTabletDevice();
    const portrait = isPortraitOrientation();
    const active = mobileOrTablet && portrait;
    setShouldBlockPortrait(active);
    if (!active) {
      setLockHint('');
    }
  }, []);

  useEffect(() => {
    syncOrientationState();

    // Best-effort landscape lock for installed PWAs / WebViews that permit locking on load
    if (isMobileOrTabletDevice() && typeof window.screen?.orientation?.lock === 'function') {
      window.screen.orientation.lock('landscape').catch(() => {});
    }

    const orientation = window.screen?.orientation;
    const vv = window.visualViewport;
    window.addEventListener('resize', syncOrientationState);
    window.addEventListener('orientationchange', syncOrientationState);
    orientation?.addEventListener?.('change', syncOrientationState);
    vv?.addEventListener?.('resize', syncOrientationState);

    return () => {
      window.removeEventListener('resize', syncOrientationState);
      window.removeEventListener('orientationchange', syncOrientationState);
      orientation?.removeEventListener?.('change', syncOrientationState);
      vv?.removeEventListener?.('resize', syncOrientationState);
    };
  }, [syncOrientationState]);

  const handleEnterLandscape = async () => {
    setLockHint('');
    setIsAttemptingLock(true);
    try {
      const rootEl = document.documentElement;
      const reqFs =
        rootEl.requestFullscreen ||
        rootEl.webkitRequestFullscreen ||
        rootEl.mozRequestFullScreen ||
        rootEl.msRequestFullscreen;

      if (reqFs && !document.fullscreenElement) {
        try {
          await reqFs.call(rootEl);
        } catch {
          // Continue and still try screen orientation lock when supported
        }
      }

      if (window.screen?.orientation?.lock) {
        try {
          await window.screen.orientation.lock('landscape');
        } catch {
          await window.screen.orientation.lock('landscape-primary');
        }
      } else {
        throw new Error('Orientation lock unsupported');
      }
    } catch {
      setLockHint(
        'Auto-rotation is blocked by your browser (for example iOS Safari or System Rotation Lock). Unlock Auto-Rotate and turn your device horizontally to continue.'
      );
    } finally {
      setIsAttemptingLock(false);
      syncOrientationState();
    }
  };

  if (!shouldBlockPortrait) return null;

  return (
    <div
      data-testid="landscape-guard-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="atd-landscape-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'radial-gradient(circle at 50% 25%, rgba(66, 133, 244, 0.22) 0%, #0d0e12 65%)',
        backgroundColor: '#0d0e12',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        textAlign: 'center',
        boxSizing: 'border-box'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          backgroundColor: 'rgba(17, 19, 24, 0.92)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '20px',
          padding: '28px 22px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
          boxSizing: 'border-box'
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '72px',
            height: '72px',
            borderRadius: '18px',
            backgroundColor: 'rgba(66, 133, 244, 0.14)',
            border: '1px solid rgba(96, 165, 250, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div className="atd-rotate-phone-anim" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Smartphone size={34} color="#60a5fa" />
          </div>
          <div
            style={{
              position: 'absolute',
              right: '-6px',
              bottom: '-6px',
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              backgroundColor: '#4285F4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(66, 133, 244, 0.5)'
            }}
          >
            <RotateCw size={13} color="#fff" />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#93c5fd'
            }}
          >
            AnimDraft AI Studio
          </span>
          <h2
            id="atd-landscape-title"
            style={{
              margin: 0,
              fontSize: '1.25rem',
              fontWeight: 800,
              color: '#ffffff',
              lineHeight: 1.25
            }}
          >
            Rotate to Landscape Mode
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: '0.86rem',
              color: 'rgba(255, 255, 255, 0.72)',
              lineHeight: 1.5
            }}
          >
            For the best view on mobile and tablet, AnimDraft AI opens in horizontal landscape mode. Turn your device sideways or tap below to switch.
          </p>
        </div>

        <button
          type="button"
          data-testid="enter-landscape-btn"
          onClick={handleEnterLandscape}
          disabled={isAttemptingLock}
          style={{
            width: '100%',
            padding: '12px 18px',
            borderRadius: '12px',
            border: 'none',
            background: 'linear-gradient(135deg, #4285F4 0%, #6366f1 100%)',
            color: '#ffffff',
            fontSize: '0.92rem',
            fontWeight: 700,
            cursor: isAttemptingLock ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 8px 24px rgba(66, 133, 244, 0.4)'
          }}
        >
          <Maximize2 size={16} />
          <span>{isAttemptingLock ? 'Switching to Landscape...' : 'Open in Landscape Mode'}</span>
        </button>

        {lockHint && (
          <p
            data-testid="landscape-lock-hint"
            style={{
              margin: 0,
              padding: '10px 12px',
              borderRadius: '10px',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              color: '#fde68a',
              fontSize: '0.76rem',
              lineHeight: 1.45
            }}
          >
            {lockHint}
          </p>
        )}
      </div>
    </div>
  );
}
