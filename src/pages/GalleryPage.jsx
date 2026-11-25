import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Copy, Check, Filter, Wand2 } from 'lucide-react';

export default function GalleryPage() {
  const [copiedId, setCopiedId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const galleryItems = [
    {
      id: 1,
      title: 'Neon Cyberpunk Detective',
      prompt: 'gritty neo-tokyo cyberpunk detective walking under neon rain, cinematic lighting, 8k render, octane render, detailed trenchcoat',
      category: 'Sci-Fi',
      image: 'https://assets.autodraft.kr/templates/aesthetic_anime.webp',
      author: 'StudioKitsune',
      aspectRatio: '16/9'
    },
    {
      id: 2,
      title: 'Cozy Ghibli Teahouse',
      prompt: 'charming Japanese teahouse surrounded by cherry blossoms, soft afternoon light, watercolor anime aesthetic, studio ghibli inspired',
      category: 'Anime',
      image: 'https://assets.autodraft.kr/templates/painting_anime.webp',
      author: 'AnimaCraft',
      aspectRatio: '4/3'
    },
    {
      id: 3,
      title: 'Saturday Morning Cartoon Hero',
      prompt: 'energetic cartoon boy hero with red cape striking heroic pose on rooftop, bold outlines, expressive eyes, vibrant retro colors',
      category: 'Cartoons',
      image: 'https://assets.autodraft.kr/templates/kids_animation.webp',
      author: 'PixelVibe',
      aspectRatio: '1/1'
    },
    {
      id: 4,
      title: 'Haunted Victorian Manor',
      prompt: 'gloomy gothic Victorian mansion atop foggy hill, moonlight breaking through dark clouds, bats flying, comic horror style',
      category: 'Comics',
      image: 'https://assets.autodraft.kr/templates/thriller_and_horror.webp',
      author: 'DarkTales',
      aspectRatio: '16/9'
    },
    {
      id: 5,
      title: 'Cute Forest Creatures',
      prompt: 'adorable woodland creatures gathering around glowing mushroom campfire, magical fantasy forest, soft 3D stylized cartoon',
      category: 'Kids',
      image: 'https://assets.autodraft.kr/templates/cartoon_backgrounds.webp',
      author: 'StoryTimeKids',
      aspectRatio: '4/3'
    },
    {
      id: 6,
      title: 'Webtoon Action Stunt',
      prompt: 'martial arts protagonist executing mid-air high kick with motion streaks, Korean webtoon manhwa action panel style, dynamic angle',
      category: 'Webtoon',
      image: 'https://assets.autodraft.kr/templates/webtoon_3d.webp',
      author: 'ManhwaArt',
      aspectRatio: '16/9'
    },
    {
      id: 7,
      title: 'Ancient Village Market',
      prompt: 'bustling medieval village marketplace with wooden stalls, cobblestone paths, warm sunset lighting, detailed concept art',
      category: 'Fantasy',
      image: 'https://assets.autodraft.kr/templates/village_backgrounds.webp',
      author: 'WorldBuilder',
      aspectRatio: '16/9'
    },
    {
      id: 8,
      title: 'Western Animation Detective',
      prompt: 'humorous detective with oversized magnifying glass searching for clues in classic 90s western cartoon animation style',
      category: 'Cartoons',
      image: 'https://assets.autodraft.kr/templates/western_animation.webp',
      author: 'CartoonWorks',
      aspectRatio: '4/3'
    }
  ];

  const categories = ['All', 'Anime', 'Cartoons', 'Comics', 'Webtoon', 'Sci-Fi', 'Kids'];

  const filteredItems = selectedCategory === 'All' 
    ? galleryItems 
    : galleryItems.filter(item => item.category === selectedCategory);

  const handleCopyPrompt = (id, prompt) => {
    navigator.clipboard.writeText(prompt);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div style={{ backgroundColor: '#0d0e12', color: '#fff', minHeight: '100vh', padding: '60px 24px 100px 24px' }}>
      <div style={{ maxWidth: '1340px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#1E2024',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '100px',
            padding: '6px 16px',
            fontSize: '0.85rem',
            color: '#f59e0b',
            fontWeight: 700,
            marginBottom: '16px'
          }}>
            <Flame size={16} color="#f59e0b" />
            <span>Top Generations</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.4rem, 4vw, 3.2rem)', fontWeight: 700, margin: '0 0 12px 0', color: '#fff' }}>
            AnimDraft Community Gallery
          </h1>

          <p style={{ color: '#9ca3af', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
            Discover prompts, examine art styles, and click to copy prompts directly into your own animation storyboard.
          </p>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '40px' }}>
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '8px 18px',
                borderRadius: '100px',
                backgroundColor: selectedCategory === cat ? '#4285F4' : '#1A1B1E',
                border: '1px solid',
                borderColor: selectedCategory === cat ? '#4285F4' : 'rgba(255, 255, 255, 0.12)',
                color: '#fff',
                fontSize: '0.88rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry / Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
          gap: '24px'
        }}>
          {filteredItems.map(item => (
            <div
              key={item.id}
              style={{
                position: 'relative',
                borderRadius: '18px',
                overflow: 'hidden',
                backgroundColor: '#16171b',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '16/10', overflow: 'hidden' }}>
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block'
                  }}
                />

                <span style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(0,0,0,0.7)',
                  backdropFilter: 'blur(6px)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#60a5fa'
                }}>
                  {item.category}
                </span>
              </div>

              {/* Bottom Card Content */}
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 6px 0', color: '#fff' }}>
                    {item.title}
                  </h3>
                  <p style={{
                    color: '#9ca3af',
                    fontSize: '0.85rem',
                    lineHeight: 1.5,
                    margin: 0,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    "{item.prompt}"
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ fontSize: '0.78rem', color: '#6b7280' }}>
                    By @{item.author}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(item.id, item.prompt)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        backgroundColor: copiedId === item.id ? '#16a34a' : 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid',
                        borderColor: copiedId === item.id ? '#16a34a' : 'rgba(255, 255, 255, 0.15)',
                        color: '#fff',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedId === item.id ? 'Copied!' : 'Copy'}</span>
                    </button>

                    <Link
                      to={`/studio?mode=cineprompt&prompt=${encodeURIComponent(item.prompt)}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        backgroundColor: '#3b82f6',
                        color: '#fff',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        boxShadow: '0 2px 10px rgba(59, 130, 246, 0.3)'
                      }}
                    >
                      <Wand2 size={13} />
                      <span>Use in Studio</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
