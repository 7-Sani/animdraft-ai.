import React from 'react';
import { Link } from 'react-router-dom';
import { Film, Sparkles, LayoutDashboard, Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div style={{
      minHeight: '80vh',
      backgroundColor: '#0d0e12',
      color: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      fontFamily: 'Inter, sans-serif'
    }}>
      <div style={{
        maxWidth: '640px',
        width: '100%',
        textAlign: 'center'
      }}>
        {/* Glowing 404 pill */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          borderRadius: '9999px',
          backgroundColor: 'rgba(99, 102, 241, 0.12)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          color: '#818cf8',
          fontSize: '13px',
          fontWeight: '600',
          marginBottom: '20px'
        }}>
          <span style={{
            display: 'inline-block',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#818cf8'
          }} />
          Error 404 • Scene Not Found
        </div>

        <h1 style={{
          fontSize: '56px',
          fontWeight: '800',
          fontFamily: 'Outfit, sans-serif',
          background: 'linear-gradient(135deg, #ffffff 0%, #94a3b8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: '0 0 16px 0',
          letterSpacing: '-0.02em',
          lineHeight: '1.1'
        }}>
          Lost in Production
        </h1>

        <p style={{
          fontSize: '16px',
          color: '#9ca3af',
          lineHeight: '1.6',
          maxWidth: '480px',
          margin: '0 auto 36px auto'
        }}>
          The scene, timeline, or asset route you are looking for doesn't exist or has moved. Return to the studio to keep creating.
        </p>

        {/* Quick studio links */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '12px',
          marginBottom: '36px'
        }}>
          <Link
            to="/cinema"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
              padding: '16px',
              backgroundColor: '#16181e',
              border: '1px solid #232733',
              borderRadius: '12px',
              color: '#ffffff',
              textDecoration: 'none',
              transition: 'border-color 0.2s ease, transform 0.2s ease'
            }}
          >
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: 'rgba(236, 72, 153, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ec4899'
            }}>
              <Film size={20} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Cinema Studio</span>
          </Link>

          <Link
            to="/character-playground"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
              padding: '16px',
              backgroundColor: '#16181e',
              border: '1px solid #232733',
              borderRadius: '12px',
              color: '#ffffff',
              textDecoration: 'none'
            }}
          >
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: 'rgba(66, 133, 244, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4285F4'
            }}>
              <Sparkles size={20} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Playground</span>
          </Link>

          <Link
            to="/dashboard"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
              padding: '16px',
              backgroundColor: '#16181e',
              border: '1px solid #232733',
              borderRadius: '12px',
              color: '#ffffff',
              textDecoration: 'none'
            }}
          >
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10b981'
            }}>
              <LayoutDashboard size={20} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Dashboard</span>
          </Link>

          <Link
            to="/"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
              padding: '16px',
              backgroundColor: '#16181e',
              border: '1px solid #232733',
              borderRadius: '12px',
              color: '#ffffff',
              textDecoration: 'none'
            }}
          >
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: 'rgba(168, 85, 247, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#a855f7'
            }}>
              <Home size={20} />
            </div>
            <span style={{ fontSize: '13px', fontWeight: '600' }}>Home</span>
          </Link>
        </div>

        <Link
          to="/dashboard"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#4285F4',
            color: '#ffffff',
            padding: '12px 24px',
            borderRadius: '10px',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: '600',
            boxShadow: '0 4px 14px rgba(66, 133, 244, 0.3)'
          }}
        >
          <ArrowLeft size={16} />
          Return to Studio Dashboard
        </Link>
      </div>
    </div>
  );
}
