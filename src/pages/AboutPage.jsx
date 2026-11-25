import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles, Send } from 'lucide-react';

export default function AboutPage() {
  const [carouselIdx, setCarouselIdx] = useState(0);
  const videoRef = useRef(null);

  const carouselImages = [
    'https://assets.autodraft.kr/images/about/carousel-1.webp',
    'https://assets.autodraft.kr/images/about/carousel-2.webp',
    'https://assets.autodraft.kr/images/about/carousel-3.webp'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCarouselIdx(prev => (prev + 1) % carouselImages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [carouselImages.length]);

  const team = [
    { name: 'Sachin', src: 'https://assets.autodraft.kr/images/about/profile.webp', designation: 'Founder', desc: 'AI & Generative Systems' },
    { name: 'Jay', src: 'https://assets.autodraft.kr/images/about/jay.webp', designation: 'Founder', desc: 'Animation Infrastructure & 2D Rigging' },
    { name: 'Kaustubh', src: 'https://assets.autodraft.kr/images/about/kaustubh.webp', designation: 'Engineer', desc: 'Full Stack & Canvas Graphics' },
    { name: 'Nimit', src: 'https://assets.autodraft.kr/images/about/profile.webp', designation: 'Engineer', desc: 'Machine Learning & LoRA Training' },
    { name: 'Yash', src: 'https://assets.autodraft.kr/images/about/profile.webp', designation: 'Engineer', desc: 'Video Pipeline & Audio Synthesis' }
  ];

  const values = [
    {
      heading: "Do your life's work with people you’ll love working with",
      text: "We care strongly about our craft and want every person at AnimDraft to feel like they're growing every day. We believe in the idea that working with people you both enjoy and have respect for makes everything better. We hire thoughtfully and only work with people we admire deeply."
    },
    {
      heading: 'Global in nature',
      text: "We're working with studios in Indonesia, South Korea, and Japan, and you’ll have the opportunity to talk and meet the users in each of these regions regularly as well as travel."
    },
    {
      heading: 'Join a fantastic, tight-knit team at the right time',
      text: "We are a small team and you can become an integral part of the company's journey to success."
    }
  ];

  return (
    <div style={{ backgroundColor: '#0d0e12', color: '#fff', minHeight: '100vh', overflowX: 'hidden' }}>
      
      {/* 1. TOP HERO & CAROUSEL */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '80px 24px 60px 24px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '48px',
        flexWrap: 'wrap'
      }}>
        {/* Left Mission Intro */}
        <div style={{ flex: '1 1 480px', maxWidth: '580px' }}>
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
            <Sparkles size={14} />
            <span>About AnimDraft AI</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', fontWeight: 700, lineHeight: 1.2, margin: '0 0 20px 0', color: '#fff' }}>
            Empowering the Next Generation of Animation Studios
          </h1>

          <p style={{ color: '#d1d5db', fontSize: '1.1rem', lineHeight: 1.7, margin: 0 }}>
            AnimDraft is a cutting-edge platform that leverages custom-trained AI models to streamline various aspects of animation production such as Characters, Objects, and Art style consistencies. By incorporating AnimDraft into your workflow, you can significantly reduce costs, enhance delivery times, and relieve the manual efforts of your team members, allowing you to produce much more content faster and cheaper.
          </p>
        </div>

        {/* Right Carousel */}
        <div style={{ flex: '1 1 420px', maxWidth: '520px', position: 'relative' }}>
          <div style={{
            position: 'relative',
            borderRadius: '20px',
            overflow: 'hidden',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8)',
            aspectRatio: '16/10',
            backgroundColor: '#16171b'
          }}>
            {carouselImages.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={`AnimDraft About Carousel ${i + 1}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: i === carouselIdx ? 1 : 0,
                  transition: 'opacity 0.6s ease-in-out'
                }}
              />
            ))}

            {/* Carousel Arrow Controls */}
            <button
              type="button"
              onClick={() => setCarouselIdx((carouselIdx - 1 + carouselImages.length) % carouselImages.length)}
              style={{
                position: 'absolute',
                top: '50%',
                left: '12px',
                transform: 'translateY(-50%)',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(6px)'
              }}
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={() => setCarouselIdx((carouselIdx + 1) % carouselImages.length)}
              style={{
                position: 'absolute',
                top: '50%',
                right: '12px',
                transform: 'translateY(-50%)',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(6px)'
              }}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* 2. OBJECTIVE MISSION VIDEO & QUOTE */}
      <section style={{
        maxWidth: '1280px',
        margin: '40px auto 80px auto',
        padding: '0 24px',
        position: 'relative'
      }}>
        <div style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16/9',
          borderRadius: '24px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.9)'
        }}>
          <video
            ref={videoRef}
            src="https://assets.autodraft.kr/images/about/objective.webm"
            poster="https://assets.autodraft.kr/images/about/objective.webp"
            loop
            muted
            autoPlay
            playsInline
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />

          {/* Floating Mission Quote */}
          <div style={{
            position: 'absolute',
            bottom: '30px',
            left: '30px',
            maxWidth: '440px',
            backgroundColor: 'rgba(15, 17, 23, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '20px',
            padding: '24px 28px',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 16px 40px rgba(0,0,0,0.6)'
          }}>
            <p style={{
              fontSize: '1rem',
              lineHeight: 1.6,
              color: '#f3f4f6',
              margin: 0,
              fontStyle: 'italic'
            }}>
              "We are on a mission to revolutionise the animation industry with our cutting-edge generative AI tools. Our goal is to empower animation studios with innovative technologies that streamline the process, enhance creativity, and accelerate production timelines. We aim to be a go-to destination for the Global Animation Industry to achieve their creative vision with efficiency and excellence."
            </p>
          </div>
        </div>
      </section>

      {/* 3. MEET OUR TEAM */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '60px 24px',
        textAlign: 'center'
      }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Leadership &amp; Creators
        </span>
        <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.6rem)', fontWeight: 700, margin: '10px 0 50px 0', color: '#fff' }}>
          Meet Our Team
        </h2>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '40px'
        }}>
          {team.map((m, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '180px'
              }}
            >
              <div style={{
                position: 'relative',
                width: '130px',
                height: '130px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid rgba(66, 133, 244, 0.4)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
                marginBottom: '16px',
                transition: 'transform 0.2s ease'
              }}
              onMouseOver={(e) => { e.currentTarget.style.transform = 'scale(1.05)'; }}
              onMouseOut={(e) => { e.currentTarget.style.transform = 'none'; }}
              >
                <img
                  src={m.src}
                  alt={m.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff', margin: '0 0 4px 0' }}>
                {m.name}
              </h4>
              <span style={{ fontSize: '0.85rem', color: '#60a5fa', fontWeight: 600 }}>
                {m.designation}
              </span>
              <span style={{ fontSize: '0.78rem', color: '#9ca3af', marginTop: '4px' }}>
                {m.desc}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 4. WORK WITH US */}
      <section style={{
        maxWidth: '1280px',
        margin: '40px auto 100px auto',
        padding: '60px 24px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.6rem)', fontWeight: 700, margin: '0 0 12px 0', color: '#fff' }}>
            Work With Us
          </h2>
          <p style={{ color: '#9ca3af', fontSize: '1.05rem', margin: 0 }}>
            Build the future of animated entertainment with an exceptional team.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
          marginBottom: '40px'
        }}>
          {values.map((v, i) => (
            <div
              key={i}
              style={{
                backgroundColor: 'rgba(26, 27, 30, 0.7)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '20px',
                padding: '32px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}
            >
              <h4 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', margin: 0, lineHeight: 1.3 }}>
                {v.heading}
              </h4>
              <p style={{ color: '#d1d5db', fontSize: '0.94rem', lineHeight: 1.65, margin: 0 }}>
                {v.text}
              </p>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center' }}>
          <Link
            to="/contact-us"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#4285F4',
              color: '#fff',
              padding: '14px 32px',
              borderRadius: '100px',
              fontWeight: 700,
              fontSize: '1rem',
              textDecoration: 'none',
              boxShadow: '0 8px 24px rgba(66, 133, 244, 0.35)'
            }}
          >
            <span>Apply Now &amp; Get in Touch</span>
            <Send size={16} />
          </Link>
        </div>
      </section>

    </div>
  );
}

