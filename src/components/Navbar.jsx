import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  Layers, 
  Palette, 
  Brush, 
  Pencil, 
  Film, 
  HelpCircle, 
  PlayCircle, 
  BookOpen, 
  Menu, 
  X, 
  ChevronDown,
  User,
  LogOut,
  CreditCard,
  Zap,
  Users,
  Play,
  Wand2,
  Flame
} from 'lucide-react';

export default function Navbar({ onOpenAuth }) {
  const { user, logout } = useAuth();
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const featuresRef = useRef(null);
  const resourcesRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    // Close dropdowns on route change
    setFeaturesOpen(false);
    setResourcesOpen(false);
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (featuresRef.current && !featuresRef.current.contains(e.target)) {
        setFeaturesOpen(false);
      }
      if (resourcesRef.current && !resourcesRef.current.contains(e.target)) {
        setResourcesOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const featureItems = [
    { name: 'Creator Dashboard', path: '/home?tab=dashboard', icon: Flame, badge: 'Mod VIP' },
    { name: 'Studio Animation', path: '/studio', icon: Film, badge: 'New' },
    { name: '2D Animation Toolkit', path: '/character-animation-toolkit', icon: Wand2, badge: 'Popular' },
    { name: 'Animation Canvas', path: '/character-playground', icon: Play, badge: 'Official' },
    { name: 'Asset Library', path: '/library', icon: Layers, badge: '1,897+' },
    { name: 'Character Library', path: '/characters', icon: Users, badge: '134+' },
    { name: 'Text to Image', path: '/features/text-to-image', icon: Sparkles },
    { name: 'Storyboard to Image', path: '/features/storyboard-to-image', icon: Layers },
    { name: 'Image Stylization', path: '/features/image-stylization', icon: Palette },
    { name: 'Flat Color to Image', path: '/features/flat-color-to-image', icon: Brush },
    { name: 'Sketch to Image', path: '/features/sketch-to-image', icon: Pencil },
    { name: 'Custom Model LoRA', path: '/custom-model/train', icon: Sparkles }
  ];

  const resourceItems = [
    { name: 'Community Gallery', path: '/gallery', icon: Palette, badge: 'Showcase' },
    { name: 'Schedule Live Demo', path: '/schedule-demo', icon: HelpCircle },
    { name: 'About AnimDraft', path: '/about', icon: Users },
    { name: 'Licensing & Keys', path: '/licensing', icon: CreditCard },
    { name: 'Desktop Acceleration', path: '/local-download', icon: Zap },
    { name: 'Video Tutorials', path: '/video-tutorials', icon: PlayCircle },
    { name: 'Blogs & Guides', path: '/blog', icon: BookOpen },
    { name: 'Help & Support', path: '/contact-us', icon: HelpCircle }
  ];

  return (
    <nav 
      className="atd-nav" 
      style={{ 
        position: 'sticky', 
        top: '0.75rem', 
        left: 'auto',
        transform: 'none',
        zIndex: 100, 
        width: 'min(1240px, calc(100% - 2rem))',
        margin: '0.75rem auto',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        background: 'rgba(18, 18, 24, 0.88)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '100px',
        padding: '0.75rem 1.5rem',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)'
      }}
    >
      {/* Official AnimDraft AI Vector Logo */}
      <Link to="/" className="atd-nav-logo" aria-label="AnimDraft AI Home" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none', flexShrink: 0 }}>
        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)',
          flexShrink: 0
        }}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
            <path d="M4 19L11.2 4.4C11.5 3.8 12.5 3.8 12.8 4.4L20 19" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M7 14.5H17" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="12" cy="10" r="1.5" fill="#67e8f9" />
          </svg>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', lineHeight: 1, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
            Anim<span style={{ color: '#60a5fa' }}>Draft</span>
          </span>
          <span style={{
            fontSize: '0.688rem',
            fontWeight: 800,
            padding: '2px 6px',
            marginLeft: '6px',
            background: 'linear-gradient(135deg, #3b82f6, #9333ea)',
            borderRadius: '6px',
            color: '#fff',
            letterSpacing: '0.04em'
          }}>
            AI
          </span>
        </div>
      </Link>

      {/* Desktop Navigation Links */}
      <div className="atd-nav-links">
        <Link to="/home?tab=dashboard">Dashboard</Link>

        {/* Features Dropdown */}
        <div className="atd-nav-feature-menu" ref={featuresRef}>
          <button 
            type="button" 
            className="atd-nav-feature-trigger" 
            aria-haspopup="menu" 
            aria-expanded={featuresOpen}
            onClick={() => setFeaturesOpen(!featuresOpen)}
            style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            Features
            <ChevronDown size={14} style={{ transform: featuresOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>

          {featuresOpen && (
            <div className="atd-dropdown-panel" role="menu">
              {featureItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Link 
                    key={item.path} 
                    to={item.path} 
                    className="atd-dropdown-item"
                    onClick={() => setFeaturesOpen(false)}
                  >
                    <IconComponent size={16} color="#3b82f6" />
                    <span>{item.name}</span>
                    {item.badge && <span className="atd-dropdown-item-badge">{item.badge}</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Resources Dropdown */}
        <div className="atd-nav-feature-menu" ref={resourcesRef}>
          <button 
            type="button" 
            className="atd-nav-feature-trigger" 
            aria-haspopup="menu" 
            aria-expanded={resourcesOpen}
            onClick={() => setResourcesOpen(!resourcesOpen)}
            style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            Resources
            <ChevronDown size={14} style={{ transform: resourcesOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>

          {resourcesOpen && (
            <div className="atd-dropdown-panel" role="menu">
              {resourceItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Link 
                    key={item.path} 
                    to={item.path} 
                    className="atd-dropdown-item"
                    onClick={() => setResourcesOpen(false)}
                  >
                    <IconComponent size={16} color="#3b82f6" />
                    <span>{item.name}</span>
                    {item.badge && <span className="atd-dropdown-item-badge">{item.badge}</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <Link to="/library">Library</Link>
        <Link to="/pricing">Pricing</Link>
        <Link to="/templates">Templates</Link>
        <a href="/#faq_section">FAQs</a>
        <Link to="/contact-us" className="atd-nav-link-nowrap">Contact Us</Link>
        <Link to="/affiliate">Affiliate</Link>
      </div>

      {/* Right Side Actions / User Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {user ? (
          <>
            {/* Credits Badge - 100% Free Lifetime */}
            <Link 
              to="/pricing" 
              className="atd-hide-mobile"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(74, 222, 128, 0.15)',
                border: '1px solid rgba(74, 222, 128, 0.3)',
                padding: '6px 14px',
                borderRadius: '20px',
                color: '#4ade80',
                fontWeight: 700,
                fontSize: '0.813rem',
                textDecoration: 'none',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
              title="All features are 100% free and unlimited"
            >
              <Zap size={14} fill="#4ade80" />
              <span>∞ Unlimited Free</span>
            </Link>

            {/* User Profile Avatar with dropdown */}
            <div style={{ position: 'relative' }} ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '24px',
                  padding: '4px 10px 4px 4px',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#3b82f6' }} 
                />
                <span className="atd-hide-mobile" style={{ fontSize: '0.813rem', fontWeight: 600, maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name}
                </span>
                <ChevronDown size={12} color="#9ca3af" />
              </button>

              {userMenuOpen && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  background: '#14151a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '14px',
                  padding: '12px',
                  minWidth: '220px',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.7)',
                  zIndex: 1000
                }}>
                  <div style={{ paddingBottom: '10px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '8px' }}>
                    <div style={{ color: '#fff', fontWeight: 600, fontSize: '0.875rem' }}>{user.name}</div>
                    <div style={{ color: '#9ca3af', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
                    <span style={{
                      display: 'inline-block',
                      marginTop: '6px',
                      background: 'rgba(59, 130, 246, 0.2)',
                      color: '#93c5fd',
                      fontSize: '0.688rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '6px'
                    }}>
                      {user.plan || 'Free Lifetime Plan'}
                    </span>
                  </div>

                  <Link 
                    to="/home?tab=dashboard" 
                    className="atd-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Flame size={16} color="#f59e0b" />
                    <span>Creator Dashboard</span>
                  </Link>

                  <Link 
                    to="/studio" 
                    className="atd-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Film size={16} color="#3b82f6" />
                    <span>Open 2D Studio</span>
                  </Link>

                  <Link 
                    to="/character-playground" 
                    className="atd-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Play size={16} color="#38bdf8" />
                    <span>Animation Canvas</span>
                  </Link>

                  <Link 
                    to="/character-animation-toolkit" 
                    className="atd-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Wand2 size={16} color="#c084fc" />
                    <span>2D Animation Toolkit</span>
                  </Link>

                  <Link 
                    to="/generation/20466082" 
                    className="atd-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Sparkles size={16} color="#8b5cf6" />
                    <span>Recent Generation (#20466082)</span>
                  </Link>

                  <Link 
                    to="/pricing" 
                    className="atd-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <CreditCard size={16} color="#10b981" />
                    <span>Free Lifetime Plan Active</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => { logout(); setUserMenuOpen(false); }}
                    className="atd-dropdown-item"
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      color: '#f87171',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <LogOut size={16} color="#f87171" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <button className="atd-nav-cta" onClick={onOpenAuth}>
            Sign Up
          </button>
        )}

        {/* Mobile menu toggle */}
        <button 
          type="button" 
          aria-label="Toggle navigation"
          className="atd-mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#fff',
            cursor: 'pointer',
            padding: '4px'
          }}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div style={{
          position: 'fixed',
          top: '72px',
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(13, 14, 18, 0.98)',
          backdropFilter: 'blur(16px)',
          padding: '24px',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          overflowY: 'auto'
        }}>
          <Link to="/home?tab=dashboard" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Creator Dashboard</span>
          </Link>
          <Link to="/home?tab=cinema" onClick={() => setMobileMenuOpen(false)} style={{ color: '#60a5fa', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>Cinema Studio</span>
          </Link>
          <Link to="/studio" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            2D Animation Studio
          </Link>
          <Link to="/character-playground" onClick={() => setMobileMenuOpen(false)} style={{ color: '#38bdf8', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            Animation Canvas
          </Link>
          <Link to="/character-animation-toolkit" onClick={() => setMobileMenuOpen(false)} style={{ color: '#c084fc', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            2D Animation Toolkit
          </Link>
          <Link to="/library" onClick={() => setMobileMenuOpen(false)} style={{ color: '#60a5fa', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            Asset Library
          </Link>
          <Link to="/pricing" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            Pricing
          </Link>
          <Link to="/templates" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            Templates
          </Link>
          <Link to="/characters" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            Characters &amp; Models
          </Link>
          <Link to="/contact-us" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            Contact Us
          </Link>
          <Link to="/affiliate" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            Affiliate Program
          </Link>
          <Link to="/video-tutorials" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            Video Tutorials
          </Link>
          <Link to="/blog" onClick={() => setMobileMenuOpen(false)} style={{ color: '#fff', fontSize: '1.2rem', textDecoration: 'none', fontWeight: 600 }}>
            Blogs &amp; Guides
          </Link>

          <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            {!user ? (
              <button 
                className="pricing-cta-btn primary"
                onClick={() => { setMobileMenuOpen(false); onOpenAuth(); }}
              >
                Sign Up / Login (Free Lifetime Unlimited)
              </button>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#fff', fontWeight: 600 }}>{user.name} (∞ Unlimited Free)</span>
                <button 
                  type="button" 
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontWeight: 600 }}
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
