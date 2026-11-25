import React, { useState } from 'react';
import { tutorialsData } from '../data/blogData';
import { Play, X } from 'lucide-react';

export default function VideoTutorialsPage() {
  const [selectedLang, setSelectedLang] = useState('English');
  const [activeVideo, setActiveVideo] = useState(null);

  const filtered = selectedLang === 'All'
    ? tutorialsData
    : tutorialsData.filter(t => t.language === selectedLang || selectedLang === 'English');

  return (
    <main className="atd-landing atd-resources-page" style={{ padding: '40px 24px 80px' }}>
      <section className="atd-resources-header" style={{ textAlign: 'center', marginBottom: '36px' }}>
        <h1 style={{
          fontSize: '3rem',
          fontWeight: 800,
          background: 'linear-gradient(90deg, #A2E3FA 0%, #BFBAFE 18.47%, #D7CFC9 38.94%, #BBD0DC 57.46%, #B7E5D3 72.64%, #83DBF9 86.56%, #72E0FF 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: '0 0 12px 0'
        }}>
          Video Tutorials
        </h1>
        <h2 style={{ color: '#e5e7eb', fontSize: '1.25rem', fontWeight: 500, margin: '0 0 8px 0' }}>
          Video tutorials to help you navigate AnimDraft AI better.
        </h2>
        <p style={{ color: '#9ca3af', fontSize: '0.95rem', margin: 0 }}>
          Do write to us at <a href="mailto:team@animdraft.ai" style={{ color: '#60a5fa' }}>team@animdraft.ai</a> if you still have any questions.
        </p>
      </section>

      {/* Language Switch */}
      <section className="atd-vt-switch" style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '40px' }}>
        {['English', 'Hindi', 'Bengali'].map((lang) => (
          <button
            key={lang}
            type="button"
            className={selectedLang === lang ? 'active' : ''}
            onClick={() => setSelectedLang(lang)}
            style={{
              background: selectedLang === lang ? '#3b82f6' : 'rgba(255,255,255,0.05)',
              color: selectedLang === lang ? '#fff' : '#9ca3af',
              border: '1px solid ' + (selectedLang === lang ? '#3b82f6' : 'rgba(255,255,255,0.1)'),
              padding: '8px 24px',
              borderRadius: '24px',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {lang}
          </button>
        ))}
      </section>

      {/* Video Cards Grid */}
      <section className="atd-vt-grid" style={{
        maxWidth: '1100px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px'
      }}>
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => setActiveVideo(item)}
            style={{
              background: '#14151a',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              overflow: 'hidden',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-6px)';
              e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
            }}
          >
            <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
              <img 
                src={item.thumbnail} 
                alt={item.title} 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                loading="lazy" 
              />
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(0,0,0,0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <div style={{
                  background: '#ef4444',
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  boxShadow: '0 4px 15px rgba(239, 68, 68, 0.5)'
                }}>
                  <Play size={20} style={{ marginLeft: '3px' }} />
                </div>
              </div>
              <span style={{
                position: 'absolute',
                bottom: '8px',
                right: '8px',
                background: 'rgba(0,0,0,0.8)',
                color: '#fff',
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '2px 6px',
                borderRadius: '4px'
              }}>
                {item.duration}
              </span>
            </div>

            <div style={{ padding: '16px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#fff', margin: '0 0 6px 0', lineHeight: '1.4' }}>
                {item.title}
              </h3>
              <p style={{ color: '#9ca3af', fontSize: '0.813rem', margin: 0 }}>
                {item.author} • {item.language}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Video Modal Player */}
      {activeVideo && (
        <div className="atd-modal-backdrop" onClick={() => setActiveVideo(null)}>
          <div 
            className="atd-modal-card" 
            style={{ maxWidth: '850px', width: '90%', padding: '24px' }} 
            onClick={(e) => e.stopPropagation()}
          >
            <button className="atd-modal-close" onClick={() => setActiveVideo(null)}>
              <X size={20} />
            </button>
            <h3 style={{ color: '#fff', fontSize: '1.25rem', margin: '0 0 16px 0' }}>
              {activeVideo.title}
            </h3>
            <div style={{ aspectRatio: '16/9', width: '100%', borderRadius: '12px', overflow: 'hidden', background: '#000' }}>
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.videoId}?autoplay=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: '100%', height: '100%', border: 'none' }}
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
