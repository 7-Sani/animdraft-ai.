import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';

export default function FeatureDetailPage({ featureSlug }) {
  const params = useParams();
  const slug = featureSlug || params.featureSlug || 'text-to-image';

  const [openFaq, setOpenFaq] = useState(0);

  const featureConfigs = {
    'text-to-image': {
      title: 'Text to Image',
      subtitle: 'Generate consistent high quality animation backgrounds with simple text prompts',
      videoId: 'OqVtjKBNRAw',
      benefits: [
        { title: 'Saves time', desc: 'Generate background images in seconds and reduce production time significantly.' },
        { title: 'Easy to use', desc: 'Type what you want using simple prompt guidance without complex prompting.' },
        { title: 'Consistent quality', desc: 'Produce high quality backgrounds in 100+ consistent art styles.' },
        { title: 'Saves cost', desc: 'Create backgrounds more affordably than traditional multi-artist workflows.' }
      ],
      steps: [
        'Open AnimDraft Creator Studio',
        'Login or create your free account',
        'Choose a style template (Village, Anime, 3D, Horror, etc.)',
        'Enter your scene prompt and click Generate'
      ]
    },
    'storyboard-to-image': {
      title: 'Storyboard to Image',
      subtitle: 'Turn rough storyboards into finished, camera-ready background animations',
      videoId: 'EJqHB-i-ddo',
      benefits: [
        { title: 'Saves time', desc: 'Convert entire episode storyboard decks into finished scenes in minutes.' },
        { title: 'Easy to use', desc: 'Upload your sequence sketches and maintain composition exactness.' },
        { title: 'Consistent quality', desc: 'Lighting and character perspective match across consecutive shots.' },
        { title: 'More control', desc: 'Control shot angles, horizon line, and cinematic lens depths.' }
      ],
      steps: [
        'Upload your storyboard frame or thumbnail sketch',
        'Select the target template style',
        'Add color or lighting directives',
        'Render full cinematic frame'
      ]
    },
    'image-stylization': {
      title: 'Image Stylization',
      subtitle: 'Convert real-world photos or references into stylized cartoon backgrounds',
      videoId: 'OqVtjKBNRAw',
      benefits: [
        { title: 'Saves time', desc: 'Take photos with your phone and stylize them instantly for your cartoon.' },
        { title: 'Easy to use', desc: 'Slider controls for style strength, edge weight, and palette shift.' },
        { title: 'Consistent quality', desc: 'Colors align with your channel brand palette perfectly.' },
        { title: 'More control', desc: 'Maintain building geometry, street layouts, and interiors.' }
      ],
      steps: [
        'Upload reference photo or location still',
        'Pick cartoon or anime style preset',
        'Adjust stylization strength',
        'Export high-resolution output'
      ]
    },
    'flat-color-to-image': {
      title: 'Flat Color to Image',
      subtitle: 'Convert rough blocked color drawings into full shaded, rendered cartoon artwork',
      videoId: 'If7EsTD5LWk',
      benefits: [
        { title: 'Saves time', desc: 'Speed up digital painting by letting AI handle intricate shading.' },
        { title: 'Easy to use', desc: 'Draw rough color blocks and let AnimDraft render textures and lights.' },
        { title: 'Consistent quality', desc: 'Maintain clean separation of elements for easy animation layers.' },
        { title: 'More control', desc: 'You choose exact character and background colors.' }
      ],
      steps: [
        'Upload flat color blocking',
        'Select illumination and shadow direction',
        'Apply artistic textures',
        'Download layered PNG'
      ]
    },
    'sketch-to-image': {
      title: 'Sketch to Image',
      subtitle: 'Transform pencil sketches and line doodles into polished cartoon illustrations',
      videoId: 'If7EsTD5LWk',
      benefits: [
        { title: 'Saves time', desc: 'Skip hours of manual inking and coloring in Photoshop.' },
        { title: 'Easy to use', desc: 'Works with both paper sketch photos and digital stylus drawings.' },
        { title: 'Consistent quality', desc: 'Clean vector lines and studio-grade fills.' },
        { title: 'More control', desc: 'Guide exact mood and atmosphere through text tags.' }
      ],
      steps: [
        'Upload your pencil sketch or line art',
        'Specify colors and mood tags',
        'Generate 4 distinct variations',
        'Refine and export in 4K'
      ]
    },
    'studio_animation': {
      title: 'Studio Animation',
      subtitle: 'All-in-one AI animation studio with multi-track timeline, lip-sync, and props',
      videoId: 'OqVtjKBNRAw',
      benefits: [
        { title: 'Saves time', desc: 'Produce complete cartoon episodes without switching between 5 different tools.' },
        { title: 'Easy to use', desc: 'Drag and drop characters, click poses, and automatic audio lip-sync.' },
        { title: 'Consistent quality', desc: 'Characters stay on-model across all angles and scenes.' },
        { title: 'Saves cost', desc: 'Everything from backgrounds to voiceovers included in one workflow.' }
      ],
      steps: [
        'Set up your scene background and atmosphere',
        'Add and position your AI animated characters',
        'Type or record voiceover with automated lip-syncing',
        'Export completed video for YouTube'
      ]
    }
  };

  const current = featureConfigs[slug] || featureConfigs['text-to-image'];

  const faqs = [
    {
      q: "How many consistent style templates do you have?",
      a: "AnimDraft offers 100+ style templates and continues to expand the library with new styles every month."
    },
    {
      q: "Can I use any template for commercial YouTube monetized channels?",
      a: "Yes! All styles and assets created on AnimDraft come with full commercial rights for YouTube, social media, and client projects."
    },
    {
      q: "How can I train my own proprietary studio style?",
      a: "Organizations and creators on our Enterprise plan can submit character and background image datasets to have custom, private models trained exclusively for their brand."
    }
  ];

  return (
    <main className="atd-landing atd-feature-studio-page" style={{ padding: '40px 24px 80px' }}>
      <div className="atd-feature-studio-shell" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Breadcrumb Nav */}
        <div className="atd-feature-studio-nav" style={{ display: 'flex', gap: '8px', color: '#9ca3af', fontSize: '0.875rem', marginBottom: '24px' }}>
          <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none' }}>Home</Link>
          <span>&gt;</span>
          <span>Features</span>
          <span>&gt;</span>
          <span style={{ color: '#fff' }}>{current.title}</span>
        </div>

        <div className="atd-feature-studio-stack" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Header */}
          <header className="atd-feature-studio-header" style={{ textAlign: 'center' }}>
            <h1 style={{
              fontSize: '3rem',
              fontWeight: 800,
              background: 'linear-gradient(90deg, #A2E3FA 0%, #BFBAFE 18.47%, #D7CFC9 38.94%, #BBD0DC 57.46%, #B7E5D3 72.64%, #83DBF9 86.56%, #72E0FF 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: '0 0 12px 0'
            }}>
              {current.title}
            </h1>
            <p style={{ color: '#9ca3af', fontSize: '1.15rem', maxWidth: '600px', margin: '0 auto' }}>
              {current.subtitle}
            </p>
          </header>

          {/* Video Walkthrough */}
          <section className="atd-feature-studio-video" style={{
            borderRadius: '16px',
            overflow: 'hidden',
            aspectRatio: '16/9',
            background: '#000',
            boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <iframe 
              src={`https://www.youtube.com/embed/${current.videoId}`} 
              title={current.title} 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
              style={{ width: '100%', height: '100%', border: 'none' }}
            ></iframe>
          </section>

          {/* Benefits Card */}
          <section className="atd-feature-studio-card" style={{
            background: '#14151a',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '36px'
          }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#fff', marginBottom: '24px' }}>
              Benefits of {current.title}
            </h2>
            <div className="atd-feature-studio-copy" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '24px'
            }}>
              {current.benefits.map((b, i) => (
                <article key={i} style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <h3 style={{ color: '#60a5fa', fontSize: '1.1rem', margin: '0 0 8px 0' }}>{b.title}</h3>
                  <p style={{ color: '#9ca3af', fontSize: '0.875rem', margin: 0, lineHeight: '1.5' }}>{b.desc}</p>
                </article>
              ))}
            </div>
          </section>

          {/* How to use */}
          <section className="atd-feature-studio-card atd-feature-studio-how" style={{
            background: '#14151a',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '36px'
          }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div className="atd-feature-studio-icon" style={{ fontSize: '1.75rem', background: 'rgba(59,130,246,0.15)', padding: '12px', borderRadius: '12px' }}>
                ⚙️
              </div>
              <div className="atd-feature-studio-how-copy">
                <h2 style={{ color: '#fff', fontSize: '1.75rem', margin: '0 0 16px 0' }}>How To Use</h2>
                <div className="atd-feature-studio-points" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {current.steps.map((st, i) => (
                    <p key={i} style={{ color: '#d1d5db', margin: 0, fontSize: '0.95rem' }}>
                      • {st}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* FAQs */}
          <section className="atd-feature-studio-card atd-feature-studio-faq" style={{
            background: '#14151a',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '36px'
          }}>
            <h2 style={{ color: '#fff', fontSize: '1.75rem', marginBottom: '20px' }}>Frequently Asked Questions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {faqs.map((f, i) => (
                <div key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '14px' }}>
                  <button 
                    type="button" 
                    onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      color: '#fff',
                      fontSize: '1rem',
                      fontWeight: 600,
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                  >
                    <span>{f.q}</span>
                    <span style={{ color: '#60a5fa' }}>{openFaq === i ? '−' : '+'}</span>
                  </button>
                  {openFaq === i && (
                    <p style={{ color: '#9ca3af', fontSize: '0.875rem', margin: '10px 0 0 0', lineHeight: '1.6' }}>
                      {f.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Instant Support */}
          <section className="atd-feature-studio-card atd-feature-studio-support" style={{
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.9) 100%)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '20px',
            padding: '36px',
            textAlign: 'center'
          }}>
            <h2 style={{ color: '#fff', fontSize: '1.75rem', marginBottom: '16px' }}>Get Instant Support by our Team</h2>
            <a 
              className="atd-btn atd-btn-primary" 
              href="https://discord.gg/9NNzswGBH7" 
              target="_blank" 
              rel="noreferrer"
              style={{ display: 'inline-block', textDecoration: 'none' }}
            >
              Join our community
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}
