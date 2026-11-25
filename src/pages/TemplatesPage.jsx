import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { templatesData } from '../data/templatesData';
import { Sparkles, Eye, ArrowRight, X } from 'lucide-react';

export default function TemplatesPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeModalTemplate, setActiveModalTemplate] = useState(null);

  const categories = ['All', 'Anime & Manga', 'Kids & Nursery', '3D & CGI', 'Indian Rural / Cultural', 'Thriller & Mystery', 'Classic Cartoon', 'Webtoon & Comics'];

  const filteredTemplates = selectedCategory === 'All'
    ? templatesData
    : templatesData.filter(t => t.category.toLowerCase().includes(selectedCategory.toLowerCase()));

  return (
    <div className="templates-page">
      <main className="atd-landing templates-main" style={{ padding: '40px 24px 80px' }}>
        <div className="templates-shell" style={{ maxWidth: '1240px', margin: '0 auto' }}>
          {/* Header */}
          <header className="templates-header" style={{ marginBottom: '40px' }}>
            <div className="templates-header-inner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
              <div className="templates-header-copy">
                <h1 className="templates-title" style={{ fontSize: '2.75rem', fontWeight: 700, margin: '0 0 12px 0' }}>
                  Templates
                </h1>
                <p className="templates-subtitle" style={{ color: '#9ca3af', maxWidth: '650px', margin: 0, fontSize: '1.05rem', lineHeight: '1.6' }}>
                  Generate consistent backgrounds and character turnarounds for your Animations using our well-crafted in-house styles.
                </p>
              </div>
              <Link to="/contact-us" className="templates-custom-cta" style={{
                background: 'rgba(59, 130, 246, 0.15)',
                border: '1px solid rgba(59, 130, 246, 0.4)',
                color: '#60a5fa',
                padding: '12px 24px',
                borderRadius: '12px',
                fontWeight: 600,
                textDecoration: 'none',
                transition: 'all 0.2s'
              }}>
                Get your own custom template
              </Link>
            </div>
          </header>

          {/* Featured Generation Pipeline Callout Banner */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.12) 0%, rgba(139, 92, 246, 0.15) 100%)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '16px',
            padding: '20px 24px',
            marginBottom: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(59, 130, 246, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(59, 130, 246, 0.3)'
              }}>
                <Sparkles size={24} color="#60a5fa" />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.05rem' }}>
                    Featured Generation Output #20466082
                  </span>
                  <span style={{
                    background: '#10b981',
                    color: '#fff',
                    fontSize: '0.688rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '12px'
                  }}>
                    Interactive 4K Canvas
                  </span>
                </div>
                <p style={{ color: '#9ca3af', margin: '4px 0 0 0', fontSize: '0.875rem' }}>
                  Explore the full generation pipeline for Village Style: 4K Creative Upscale, multi-shot variations, PoseMaker, and AI Background Cutout.
                </p>
              </div>
            </div>

            <Link
              to="/generation/20466082"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#3b82f6',
                color: '#fff',
                padding: '10px 20px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.875rem',
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)',
                whiteSpace: 'nowrap'
              }}
            >
              Inspect Generation #20466082
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Categories filter */}
          <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '16px', marginBottom: '32px' }}>
            {categories.map((cat, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  background: selectedCategory === cat ? '#3b82f6' : 'rgba(255, 255, 255, 0.05)',
                  color: selectedCategory === cat ? '#ffffff' : '#9ca3af',
                  border: '1px solid ' + (selectedCategory === cat ? '#3b82f6' : 'rgba(255, 255, 255, 0.08)'),
                  padding: '8px 18px',
                  borderRadius: '24px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Templates Grid */}
          <section className="templates-grid-section">
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '28px'
            }}>
              {filteredTemplates.map((template) => (
                <div 
                  key={template.id}
                  style={{
                    background: '#14151a',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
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
                  {/* Thumbnail */}
                  <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
                    <img 
                      src={template.thumbnail} 
                      alt={template.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      loading="lazy"
                    />
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'rgba(0, 0, 0, 0.7)',
                      backdropFilter: 'blur(8px)',
                      color: '#60a5fa',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '8px',
                      border: '1px solid rgba(59, 130, 246, 0.3)'
                    }}>
                      {template.badge}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700, color: '#fff' }}>
                        {template.title}
                      </h3>
                      <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{template.category}</span>
                    </div>

                    <p style={{
                      color: '#9ca3af',
                      fontSize: '0.875rem',
                      lineHeight: '1.5',
                      margin: '0 0 20px 0',
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {template.description}
                    </p>

                    {/* Action buttons */}
                    <div style={{ marginTop: 'auto', display: 'flex', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => setActiveModalTemplate(template)}
                        style={{
                          flex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          background: 'rgba(255, 255, 255, 0.06)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#e5e7eb',
                          borderRadius: '10px',
                          padding: '10px',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        <Eye size={16} />
                        View Outputs
                      </button>

                      <Link
                        to={`/studio?template=${encodeURIComponent(template.title)}`}
                        style={{
                          flex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          background: '#3b82f6',
                          color: '#ffffff',
                          borderRadius: '10px',
                          padding: '10px',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          textDecoration: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <Sparkles size={16} />
                        Generate
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Modal for Sample Outputs */}
      {activeModalTemplate && (
        <div className="atd-modal-backdrop" onClick={() => setActiveModalTemplate(null)}>
          <div 
            className="atd-modal-card" 
            style={{ maxWidth: '800px', width: '90%' }} 
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              className="atd-modal-close" 
              onClick={() => setActiveModalTemplate(null)}
            >
              <X size={20} />
            </button>

            <div style={{ marginBottom: '20px' }}>
              <span style={{ fontSize: '0.813rem', color: '#60a5fa', fontWeight: 600 }}>{activeModalTemplate.category}</span>
              <h2 style={{ color: '#fff', margin: '4px 0 8px 0', fontSize: '1.75rem' }}>{activeModalTemplate.title}</h2>
              <p style={{ color: '#9ca3af', fontSize: '0.9rem', margin: 0 }}>{activeModalTemplate.description}</p>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '14px',
              marginBottom: '24px',
              maxHeight: '480px',
              overflowY: 'auto',
              paddingRight: '6px'
            }}>
              {activeModalTemplate.samples.map((src, idx) => (
                <div key={idx} style={{ borderRadius: '12px', overflow: 'hidden', height: '160px', border: '1px solid rgba(255,255,255,0.08)', position: 'relative' }}>
                  <img src={src} alt={`Sample ${idx + 1}`} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span style={{
                    position: 'absolute',
                    bottom: '6px',
                    left: '6px',
                    fontSize: '0.62rem',
                    color: '#fff',
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}>
                    Plate #{idx + 1}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
              <button 
                type="button" 
                className="pricing-cta-btn outline" 
                style={{ width: 'auto', padding: '10px 20px' }}
                onClick={() => setActiveModalTemplate(null)}
              >
                Close
              </button>
              <Link 
                to="/generation/20466082"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(139, 92, 246, 0.2)',
                  border: '1px solid rgba(139, 92, 246, 0.4)',
                  color: '#c4b5fd',
                  padding: '10px 18px',
                  borderRadius: '10px',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  textDecoration: 'none'
                }}
              >
                <Sparkles size={16} />
                View Generation Pipeline #20466082
              </Link>
              <Link 
                to={`/studio?template=${encodeURIComponent(activeModalTemplate.title)}`}
                className="pricing-cta-btn primary" 
                style={{ width: 'auto', padding: '10px 24px', textDecoration: 'none' }}
              >
                Generate with {activeModalTemplate.title}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
