import React from 'react';

export default function PageLoadingSpinner() {
  return (
    <div style={{
      minHeight: '60vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      color: '#ffffff',
      fontFamily: 'Inter, sans-serif'
    }}>
      <div style={{
        position: 'relative',
        width: '48px',
        height: '48px'
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '3px solid rgba(66, 133, 244, 0.15)',
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '3px solid transparent',
          borderTopColor: '#4285F4',
          borderRightColor: '#6366F1',
          animation: 'spin 0.8s linear infinite'
        }} />
      </div>
      <span style={{
        fontSize: '13px',
        fontWeight: '500',
        color: '#9ca3af',
        letterSpacing: '0.02em',
        fontFamily: 'Outfit, sans-serif'
      }}>
        Loading AnimDraft AI...
      </span>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
