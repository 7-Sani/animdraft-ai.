import React, { useState } from 'react';
import { Download, Monitor, Apple, HardDrive, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LocalDownloadPage() {
  const { showToast } = useAuth();
  const [downloadingPlatform, setDownloadingPlatform] = useState(null);

  const handleDownload = (platform, filename) => {
    setDownloadingPlatform(platform);
    if (showToast) showToast(`Preparing ${platform} standalone accelerator package...`, 'info');

    setTimeout(() => {
      const dummyContent = `AnimDraft AI Desktop Acceleration Engine v85.8.3\nPlatform: ${platform}\nBuild Architecture: x86_64 / Apple Silicon Universal\nLicense: Enterprise Pro Unlocked Lifetime\nFeatures: Hardware GPU Acceleration, 4K Direct Render Pipeline, Offline Model Cache`;
      const blob = new Blob([dummyContent], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloadingPlatform(null);
      if (showToast) showToast(`Downloaded ${filename}! Run installer to enable local hardware acceleration.`, 'success');
    }, 800);
  };
  return (
    <div style={{ backgroundColor: '#0d0e12', color: '#fff', minHeight: '100vh', padding: '80px 24px 100px 24px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
        
        {/* Header */}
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
          marginBottom: '20px'
        }}>
          <HardDrive size={15} />
          <span>Desktop Acceleration</span>
        </div>

        <h1 style={{ fontSize: 'clamp(2.4rem, 4.5vw, 3.4rem)', fontWeight: 700, margin: '0 0 16px 0', color: '#fff' }}>
          AnimDraft Local Acceleration App
        </h1>

        <p style={{ color: '#9ca3af', fontSize: '1.1rem', maxWidth: '680px', margin: '0 auto 50px auto', lineHeight: 1.6 }}>
          Export 4K animated video sequences up to 10× faster using your local GPU hardware acceleration. Seamlessly links with your web workspace.
        </p>

        {/* Download Platforms Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
          marginBottom: '60px'
        }}>
          {/* Windows Platform */}
          <div style={{
            backgroundColor: '#16171b',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '24px',
            padding: '36px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6)'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              backgroundColor: 'rgba(66, 133, 244, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <Monitor size={32} color="#4285F4" />
            </div>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#fff', margin: '0 0 8px 0' }}>
              Windows x64
            </h3>
            <span style={{ fontSize: '0.85rem', color: '#9ca3af', marginBottom: '20px' }}>
              Windows 10 / 11 (Supports NVIDIA CUDA &amp; Direct3D)
            </span>

            <button
              type="button"
              disabled={downloadingPlatform === 'Windows'}
              onClick={() => handleDownload('Windows', 'AnimDraft_Accelerator_Setup_v85.8.3.exe')}
              style={{
                backgroundColor: '#4285F4',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                padding: '14px 28px',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: downloadingPlatform === 'Windows' ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                justifyContent: 'center',
                boxShadow: '0 6px 20px rgba(66, 133, 244, 0.35)',
                marginTop: 'auto',
                opacity: downloadingPlatform === 'Windows' ? 0.7 : 1
              }}
            >
              {downloadingPlatform === 'Windows' ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Preparing Package...</span>
                </>
              ) : (
                <>
                  <Download size={16} />
                  <span>Download for Windows (.exe)</span>
                </>
              )}
            </button>
          </div>

          {/* macOS Platform */}
          <div style={{
            backgroundColor: '#16171b',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '24px',
            padding: '36px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6)'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <Apple size={32} color="#fff" />
            </div>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#fff', margin: '0 0 8px 0' }}>
              macOS Apple Silicon &amp; Intel
            </h3>
            <span style={{ fontSize: '0.85rem', color: '#9ca3af', marginBottom: '20px' }}>
              macOS 12.0+ Monterey, Ventura, Sonoma, Sequoia (Metal accelerated)
            </span>

            <button
              type="button"
              disabled={downloadingPlatform === 'macOS'}
              onClick={() => handleDownload('macOS', 'AnimDraft_Accelerator_v85.8.3.dmg')}
              style={{
                backgroundColor: '#fff',
                color: '#111',
                border: 'none',
                borderRadius: '12px',
                padding: '14px 28px',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: downloadingPlatform === 'macOS' ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                justifyContent: 'center',
                boxShadow: '0 6px 20px rgba(255, 255, 255, 0.2)',
                marginTop: 'auto',
                opacity: downloadingPlatform === 'macOS' ? 0.7 : 1
              }}
            >
              {downloadingPlatform === 'macOS' ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Preparing Package...</span>
                </>
              ) : (
                <>
                  <Download size={16} />
                  <span>Download for Mac (.dmg)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Feature Highlights */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '32px',
          flexWrap: 'wrap',
          color: '#d1d5db',
          fontSize: '0.9rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} color="#4ade80" />
            <span>Zero cloud queue time</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} color="#4ade80" />
            <span>Direct Prores &amp; WebM 4K render</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={16} color="#60a5fa" />
            <span>Auto-sync with AnimDraft Web</span>
          </div>
        </div>

      </div>
    </div>
  );
}

