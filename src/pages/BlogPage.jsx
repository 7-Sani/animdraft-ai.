import React, { useState } from 'react';
import { blogData } from '../data/blogData';
import { Search } from 'lucide-react';

export default function BlogPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const featured = blogData.filter(b => b.featured);
  const filtered = blogData.filter(b => 
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="atd-landing atd-resources-page" style={{ padding: '40px 24px 80px' }}>
      <section className="atd-resources-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{
          fontSize: '3rem',
          fontWeight: 800,
          background: 'linear-gradient(90deg, #A2E3FA 0%, #BFBAFE 18.47%, #D7CFC9 38.94%, #BBD0DC 57.46%, #B7E5D3 72.64%, #83DBF9 86.56%, #72E0FF 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: '0 0 12px 0'
        }}>
          Resources &amp; Articles
        </h1>
        <h2 style={{ color: '#e5e7eb', fontSize: '1.25rem', fontWeight: 500, margin: '0 0 8px 0' }}>
          Writings to help you navigate AnimDraft better.
        </h2>
        <p style={{ color: '#9ca3af', fontSize: '0.95rem', margin: 0 }}>
          Do write to us at <a href="mailto:team@animdraft.ai" style={{ color: '#60a5fa' }}>team@animdraft.ai</a> if you still have any questions.
        </p>

        {/* Search bar */}
        <div style={{ maxWidth: '480px', margin: '30px auto 0', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '16px', top: '14px', color: '#9ca3af' }} />
          <input
            type="text"
            placeholder="Search guides, tutorials, prompts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              background: '#14151a',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '30px',
              padding: '12px 20px 12px 46px',
              color: '#fff',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
        </div>
      </section>

      {/* Featured Articles */}
      {!searchQuery && (
        <section className="atd-resources-featured" style={{ maxWidth: '1140px', margin: '0 auto 60px' }}>
          <h3 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700, marginBottom: '20px' }}>
            Featured Articles
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {featured.map((article) => (
              <article
                key={article.id}
                style={{
                  background: '#14151a',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div style={{ height: '200px', overflow: 'hidden' }}>
                  <img src={article.thumbnail} alt={article.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <span style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>
                    {article.category}
                  </span>
                  <h4 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, margin: '0 0 10px 0', lineHeight: '1.4' }}>
                    {article.title}
                  </h4>
                  <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: '1.6', margin: '0 0 20px 0', flexGrow: 1 }}>
                    {article.excerpt}
                  </p>
                  <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>{article.date}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* All Blogs Catalogue */}
      <section className="atd-resources-list" style={{ maxWidth: '1140px', margin: '0 auto' }}>
        <h3 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700, marginBottom: '20px' }}>
          {searchQuery ? `Search Results for "${searchQuery}"` : 'All Articles & Guides'}
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px'
        }}>
          {filtered.map((article) => (
            <article
              key={article.id}
              style={{
                background: '#14151a',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '16px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div style={{ height: '180px', overflow: 'hidden' }}>
                <img src={article.thumbnail} alt={article.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <span style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                  {article.category}
                </span>
                <h4 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 600, margin: '0 0 8px 0', lineHeight: '1.4' }}>
                  {article.title}
                </h4>
                <p style={{ color: '#9ca3af', fontSize: '0.85rem', lineHeight: '1.5', margin: '0 0 16px 0', flexGrow: 1 }}>
                  {article.excerpt}
                </p>
                <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>{article.date}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
