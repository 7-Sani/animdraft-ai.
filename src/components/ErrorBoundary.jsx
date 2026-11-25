import React from 'react';
import { RefreshCw, LayoutDashboard, Home, AlertTriangle } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[AnimDraft AI ErrorBoundary] Uncaught runtime error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoDashboard = () => {
    window.location.href = '/dashboard';
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          backgroundColor: '#0d0e12',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          fontFamily: 'Inter, sans-serif'
        }}>
          <div style={{
            maxWidth: '560px',
            width: '100%',
            backgroundColor: '#16181e',
            borderRadius: '16px',
            border: '1px solid #232733',
            padding: '36px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto',
              color: '#ef4444'
            }}>
              <AlertTriangle size={32} />
            </div>

            <h1 style={{
              fontSize: '24px',
              fontWeight: '700',
              fontFamily: 'Outfit, sans-serif',
              marginBottom: '10px',
              color: '#ffffff'
            }}>
              Something went wrong
            </h1>

            <p style={{
              fontSize: '14px',
              color: '#9ca3af',
              lineHeight: '1.6',
              marginBottom: '28px'
            }}>
              An unexpected error occurred in AnimDraft AI. Your local creative projects and timeline data remain safely saved.
            </p>

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              justifyContent: 'center',
              marginBottom: '24px'
            }}>
              <button
                onClick={this.handleReload}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#4285F4',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 18px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease'
                }}
              >
                <RefreshCw size={16} />
                Reload Studio
              </button>

              <button
                onClick={this.handleGoDashboard}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#232733',
                  color: '#ffffff',
                  border: '1px solid #323748',
                  borderRadius: '8px',
                  padding: '10px 18px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </button>

              <button
                onClick={this.handleGoHome}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: 'transparent',
                  color: '#9ca3af',
                  border: '1px solid #232733',
                  borderRadius: '8px',
                  padding: '10px 18px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                <Home size={16} />
                Home
              </button>
            </div>

            {this.state.error && (
              <details style={{
                textAlign: 'left',
                backgroundColor: '#0d0e12',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '12px',
                color: '#6b7280',
                border: '1px solid #1f232e',
                overflow: 'hidden'
              }}>
                <summary style={{ cursor: 'pointer', color: '#9ca3af', fontWeight: '500' }}>
                  Technical diagnostics
                </summary>
                <pre style={{
                  marginTop: '10px',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-all',
                  color: '#ef4444',
                  fontFamily: 'monospace'
                }}>
                  {this.state.error.toString()}
                  {this.state.error?.stack ? `\n\n${this.state.error.stack}` : ''}
                  {this.state.errorInfo?.componentStack ? `\n${this.state.errorInfo.componentStack}` : ''}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
