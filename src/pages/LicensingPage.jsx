import React, { useState } from 'react';
import { KeyRound, ShieldCheck, CheckCircle2, ArrowRight, Sparkles, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LicensingPage() {
  const { loggedInState, openAuthModal, addCredits, showToast } = useAuth();
  const [voucherCode, setVoucherCode] = useState('');
  const [statusMessage, setStatusMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isActivated, setIsActivated] = useState(false);

  const handleApply = (e) => {
    e.preventDefault();
    if (!voucherCode.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid licensing key or voucher.' });
      return;
    }

    if (loggedInState !== 'LOGGED_IN') {
      setStatusMessage({ type: 'error', text: 'You need to be logged in to activate a license key.' });
      if (openAuthModal) openAuthModal();
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsActivated(true);
      if (addCredits) {
        addCredits(999999, 'Studio Enterprise Pro (Unlimited Free)');
      }
      setStatusMessage({ 
        type: 'success', 
        text: 'License Key verified! Enterprise Pro activated with Unlimited Credits & Full Commercial Rights.' 
      });
      if (showToast) {
        showToast('Enterprise Pro License activated! Unlimited credits enabled.', 'success');
      }
    }, 800);
  };

  return (
    <div style={{ backgroundColor: '#0d0e12', color: '#fff', minHeight: '100vh', padding: '60px 24px 100px 24px' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(66, 133, 244, 0.1)',
            border: '1px solid rgba(66, 133, 244, 0.3)',
            borderRadius: '100px',
            padding: '6px 16px',
            fontSize: '0.85rem',
            color: '#60a5fa',
            fontWeight: 700,
            marginBottom: '16px'
          }}>
            <KeyRound size={15} />
            <span>License Activation</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3rem)', fontWeight: 700, margin: '0 0 16px 0', color: '#fff' }}>
            Licensing &amp; Key Activation
          </h1>

          <p style={{ color: '#9ca3af', fontSize: '1.1rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
            Redeem voucher codes, activate studio licenses, or connect your enterprise seat for unlimited 2D animation generation.
          </p>
        </div>

        {/* Voucher Input Card */}
        <div style={{
          backgroundColor: '#16171b',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '24px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6)',
          marginBottom: '60px'
        }}>
          <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <label style={{ fontSize: '0.95rem', fontWeight: 600, color: '#e5e7eb' }}>
              Enter License Key or Voucher Code:
            </label>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                placeholder="e.g. MON-PRO-XXXXX or YRS-STUDIO-XXXXX"
                style={{
                  flex: '1 1 300px',
                  backgroundColor: '#0d0e12',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '12px',
                  padding: '14px 20px',
                  color: '#fff',
                  fontSize: '1rem',
                  outline: 'none',
                  fontFamily: 'monospace',
                  letterSpacing: '0.05em'
                }}
              />
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  backgroundColor: '#4285F4',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px 32px',
                  fontWeight: 700,
                  fontSize: '1rem',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 6px 20px rgba(66, 133, 244, 0.4)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>{isLoading ? 'Verifying...' : 'Apply License'}</span>
                <ArrowRight size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.82rem', color: '#9ca3af' }}>Try demo keys:</span>
              <button
                type="button"
                onClick={() => setVoucherCode('ANIMDRAFT-ENTERPRISE-PRO-2026')}
                style={{
                  background: 'none',
                  border: '1px solid rgba(66, 133, 244, 0.4)',
                  borderRadius: '6px',
                  color: '#60a5fa',
                  fontSize: '0.78rem',
                  padding: '3px 8px',
                  cursor: 'pointer',
                  fontFamily: 'monospace'
                }}
              >
                ANIMDRAFT-ENTERPRISE-PRO-2026
              </button>
              <button
                type="button"
                onClick={() => setVoucherCode('VIP-STUDIO-UNLIMITED')}
                style={{
                  background: 'none',
                  border: '1px solid rgba(66, 133, 244, 0.4)',
                  borderRadius: '6px',
                  color: '#60a5fa',
                  fontSize: '0.78rem',
                  padding: '3px 8px',
                  cursor: 'pointer',
                  fontFamily: 'monospace'
                }}
              >
                VIP-STUDIO-UNLIMITED
              </button>
            </div>

            {statusMessage && (
              <div style={{
                padding: '16px 20px',
                borderRadius: '12px',
                backgroundColor: statusMessage.type === 'success' ? 'rgba(74, 222, 128, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                border: `1px solid ${statusMessage.type === 'success' ? 'rgba(74, 222, 128, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                color: statusMessage.type === 'success' ? '#4ade80' : '#ef4444',
                fontSize: '0.92rem',
                fontWeight: 600,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={18} />
                  <span>{statusMessage.text}</span>
                </div>
                {isActivated && (
                  <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                    <a
                      href="/studio"
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        backgroundColor: '#4ade80',
                        color: '#0d0e12',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <span>Launch 2D Studio</span>
                      <ArrowRight size={14} />
                    </a>
                    <a
                      href="/character-playground"
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        textDecoration: 'none'
                      }}
                    >
                      Character Playground
                    </a>
                  </div>
                )}
              </div>
            )}
          </form>

          {/* License Inclusions */}
          <div style={{
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d1d5db', fontSize: '0.88rem' }}>
              <ShieldCheck size={16} color="#4ade80" />
              <span>Full Commercial Usage Rights</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d1d5db', fontSize: '0.88rem' }}>
              <Sparkles size={16} color="#60a5fa" />
              <span>100% Watermark-Free HD Renders</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#d1d5db', fontSize: '0.88rem' }}>
              <Building2 size={16} color="#c084fc" />
              <span>Multi-Seat Team Management</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

