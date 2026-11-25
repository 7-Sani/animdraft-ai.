import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="atd-footer">
      <div className="atd-footer-inner">
        {/* Brand Block */}
        <div className="atd-footer-brand-block">
          <div className="atd-footer-brand" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>anim</span>
            <span className="atd-footer-brand-accent">draft</span>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 800,
              padding: '2px 6px',
              marginLeft: '4px',
              background: 'linear-gradient(135deg, #3b82f6, #9333ea)',
              borderRadius: '6px',
              color: '#fff',
              letterSpacing: '0.04em'
            }}>
              AI
            </span>
          </div>
          <div className="atd-footer-subtitle">Next-Gen AI 2D Animation &amp; Cinema Studio</div>

          {/* Social Icons */}
          <div className="atd-footer-socials">
            <a 
              href="https://www.youtube.com/@animdraftai" 
              target="_blank" 
              rel="noreferrer" 
              aria-label="YouTube"
            >
              <svg viewBox="0 0 28.57 20" preserveAspectRatio="xMidYMid meet" aria-hidden="true" width="22" height="16">
                <path d="M27.9727 3.12324C27.6435 1.89323 26.6768 0.926623 25.4468 0.597366C23.2197 2.24288e-07 14.285 0 14.285 0C14.285 0 5.35042 2.24288e-07 3.12323 0.597366C1.89323 0.926623 0.926623 1.89323 0.597366 3.12324C2.24288e-07 5.35042 0 10 0 10C0 10 2.24288e-07 14.6496 0.597366 16.8768C0.926623 18.1068 1.89323 19.0734 3.12323 19.4026C5.35042 20 14.285 20 14.285 20C14.285 20 23.2197 20 25.4468 19.4026C26.6768 19.0734 27.6435 18.1068 27.9727 16.8768C28.5701 14.6496 28.5701 10 28.5701 10C28.5701 10 28.5677 5.35042 27.9727 3.12324Z" fill="#FF0000"></path>
                <path d="M11.4253 14.2854L18.8477 10.0004L11.4253 5.71533V14.2854Z" fill="white"></path>
              </svg>
            </a>

            <a href="https://t.me/animdraftai" target="_blank" rel="noreferrer" aria-label="Telegram">
              <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
                <path d="M21 4L3 11.2l5.8 2.2L18 7.6l-7.1 7 0 5.2 3.2-3.1 4.6 3.3L21 4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"></path>
              </svg>
            </a>

            <a href="https://www.linkedin.com/company/animdraftai/" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
                <rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8"></rect>
                <circle cx="8" cy="9" r="1.2" fill="currentColor"></circle>
                <path d="M7 11.5v5M11.5 11.5v5M11.5 13.7c0-1.3.9-2.2 2.2-2.2 1.3 0 2.3.9 2.3 2.8v2.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"></path>
              </svg>
            </a>

            <a href="https://www.instagram.com/animdraftai/" target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
                <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8"></rect>
                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8"></circle>
                <circle cx="17.2" cy="6.8" r="1" fill="currentColor"></circle>
              </svg>
            </a>

            <a href="https://twitter.com/animdraftai" target="_blank" rel="noreferrer" aria-label="Twitter">
              <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
                <path d="M21 6.5c-.6.3-1.2.5-1.8.6.7-.4 1.2-1 1.4-1.8-.6.4-1.4.7-2.1.9A3.2 3.2 0 0013 8.8c0 .2 0 .5.1.7-2.7-.1-5.2-1.5-6.8-3.5-.3.5-.4 1-.4 1.7 0 1.1.6 2.1 1.5 2.7-.5 0-1-.2-1.4-.4 0 1.6 1.1 2.9 2.6 3.2-.3.1-.6.1-.9.1h-.6c.4 1.3 1.6 2.2 3 2.2A6.5 6.5 0 015 18.1 9.2 9.2 0 0010 19.6c6 0 9.3-5 9.3-9.3v-.4c.6-.5 1.2-1 1.7-1.7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round"></path>
              </svg>
            </a>
          </div>

          <div className="atd-footer-divider"></div>

          {/* Email Block */}
          <div className="atd-footer-email-block">
            <div className="atd-footer-email-label">Email</div>
            <a href="mailto:team@animdraft.ai" style={{ color: '#9ca3af', textDecoration: 'none' }}>
              team@animdraft.ai
            </a>
          </div>
        </div>

        {/* Footer Navigation Columns */}
        <div className="atd-footer-columns">
          <section className="atd-footer-column">
            <header>Platforms</header>
            <ul>
              <li>
                <Link to="/home">Studio Animation</Link>
                <span className="atd-footer-badge">New</span>
              </li>
              <li>
                <Link to="/character-animation-toolkit">2D Animation Toolkit</Link>
                <span className="atd-footer-badge" style={{ backgroundColor: '#9333ea', color: '#fff' }}>Hot</span>
              </li>
              <li>
                <Link to="/character-playground">Animation Canvas</Link>
                <span className="atd-footer-badge" style={{ backgroundColor: '#0284c7', color: '#fff' }}>Spine</span>
              </li>
              <li><Link to="/features/text-to-image">Text to Image</Link></li>
              <li><Link to="/features/storyboard-to-image">Storyboard to Image</Link></li>
              <li><Link to="/features/image-stylization">Image Stylization</Link></li>
              <li><Link to="/features/flat-color-to-image">Flat Color to Image</Link></li>
              <li><Link to="/features/sketch-to-image">Sketch to Image</Link></li>
              <li><Link to="/custom-model/train">Custom Model Training</Link></li>
              <li><Link to="/local-download">Desktop Acceleration</Link></li>
            </ul>
          </section>

          <section className="atd-footer-column">
            <header>Resources</header>
            <ul>
              <li><Link to="/contact-us">Help &amp; Support</Link></li>
              <li><Link to="/video-tutorials">Video Tutorials</Link></li>
              <li><Link to="/blog">Blogs &amp; Guides</Link></li>
              <li><Link to="/gallery">Community Gallery</Link></li>
              <li><Link to="/schedule-demo">Schedule Live Demo</Link></li>
            </ul>
          </section>

          <section className="atd-footer-column">
            <header>About Us</header>
            <ul>
              <li><Link to="/about">About AnimDraft</Link></li>
              <li><Link to="/contact-us">Contact Us</Link></li>
              <li><Link to="/contact-us">Support</Link></li>
              <li><Link to="/affiliate">Affiliate Program</Link></li>
              <li><Link to="/licensing">Licensing &amp; Vouchers</Link></li>
            </ul>
          </section>

          <section className="atd-footer-column">
            <header>Legal</header>
            <ul>
              <li><Link to="/terms-of-service">Terms of Service</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            </ul>
          </section>
        </div>
      </div>

      <div className="atd-footer-copy">
        © 2026 AnimDraft AI Inc. All rights reserved.
      </div>
    </footer>
  );
}
