import React, { useState } from 'react';
import { Send, CheckCircle2, MessageSquare, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ContactUsPage() {
  const { showToast } = useAuth();
  const [issueType, setIssueType] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!contact.trim()) {
      if (showToast) {
        showToast('Please enter your contact details (Email or Phone)', 'error');
      }
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      if (showToast) {
        showToast('Message sent! Our support team will contact you shortly.', 'success');
      }
    }, 700);
  };

  return (
    <main className="atd-landing atd-contact-page" style={{ padding: '40px 24px 80px' }}>
      <section className="atd-contact-shell" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Contact Copy */}
        <div className="atd-contact-copy" style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'inline-block', marginBottom: '16px' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="90" height="80" fill="none" viewBox="0 0 130 114" aria-hidden="true">
              <path fill="#fff" d="M127.623 1.93 34.576 49.234l24.056 15.52 2.994 22.007L81.1 76.975l14.965 7.29L127.623 1.93Z"></path>
              <path fill="#474341" d="M61.626 88.017a1.258 1.258 0 0 1-1.245-1.085l-2.916-21.434-23.57-15.207a1.258 1.258 0 0 1 .112-2.177L127.053.81a1.264 1.264 0 0 1 .881-.775 1.257 1.257 0 0 1 1.321 1.952 1.257 1.257 0 0 1-.457.395l-31.56 82.332a1.255 1.255 0 0 1-1.724.681L81.11 78.376 62.19 87.883a1.26 1.26 0 0 1-.565.134Z"></path>
              <path fill="#C6C6C6" d="m70.662 70.86-6.06 13.006 15.52-6.8v-1.182l-8.87-5.173-.59.148Z"></path>
              <path fill="#C4C4C4" d="M58.837 63.764 121.36 8.778l-50.55 60.75-8.721 17.145-3.252-22.91Z"></path>
            </svg>
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 700, margin: '0 0 12px 0', color: '#fff' }}>
            Talk to our team
          </h1>
          <p style={{ color: '#9ca3af', fontSize: '1.05rem', margin: 0, maxWidth: '500px', marginInline: 'auto' }}>
            Have any questions about AnimDraft AI?<br/>
            Reach out to us and we will be in touch with you shortly.
          </p>
        </div>

        {/* Contact Form Card */}
        <div className="atd-contact-form-wrap" style={{ maxWidth: '640px', margin: '0 auto' }}>
          {submitted ? (
            <div style={{
              background: '#14151a',
              border: '1px solid rgba(59, 130, 246, 0.4)',
              borderRadius: '20px',
              padding: '48px 32px',
              textAlign: 'center',
              boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
            }}>
              <CheckCircle2 color="#10b981" size={56} style={{ margin: '0 auto 16px' }} />
              <h2 style={{ color: '#fff', fontSize: '1.75rem', marginBottom: '8px' }}>Thank you!</h2>
              <p style={{ color: '#9ca3af', fontSize: '1rem', marginBottom: '24px' }}>
                Your message has been received. A dedicated support manager from AnimDraft AI will get in touch with you at <strong style={{ color: '#fff' }}>{contact}</strong> shortly.
              </p>
              <button 
                type="button" 
                className="pricing-cta-btn primary"
                style={{ width: 'auto', padding: '12px 28px' }}
                onClick={() => { setSubmitted(false); setMessage(''); setContact(''); }}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form className="atd-contact-form-card" onSubmit={handleSubmit} style={{
              background: '#14151a',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '20px',
              padding: '36px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
            }}>
              <div className="atd-contact-form-head" style={{ marginBottom: '16px' }}>
                <span style={{ color: '#60a5fa', fontWeight: 600, fontSize: '0.875rem' }}>
                  Please enter your details
                </span>
              </div>
              <div className="atd-contact-form-divider" style={{ height: '1px', background: 'rgba(255,255,255,0.08)', marginBottom: '24px' }}></div>

              <div className="atd-contact-form-intro" style={{ display: 'flex', gap: '14px', marginBottom: '24px' }}>
                <div className="atd-contact-success-icon" aria-hidden="true" style={{ marginTop: '2px' }}>
                  <MessageSquare size={22} color="#3b82f6" />
                </div>
                <div className="atd-contact-form-intro-copy">
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#fff', margin: '0 0 4px 0' }}>Submit a Report</h2>
                  <p style={{ color: '#9ca3af', fontSize: '0.875rem', margin: 0 }}>
                    Please describe the issue so our team can investigate. The more details you share, the faster we can help.
                  </p>
                </div>
              </div>

              {/* Grid inputs */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <label className="atd-contact-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.813rem', color: '#d1d5db' }}>
                    <span>Type of issue</span>
                    <span style={{ color: '#6b7280' }}>Optional</span>
                  </div>
                  <div className="atd-contact-select-shell">
                    <select 
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      style={{
                        width: '100%',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '10px',
                        padding: '12px',
                        color: '#fff',
                        outline: 'none'
                      }}
                    >
                      <option value="" style={{ background: '#14151a' }}>Select issue</option>
                      <option value="Prop related" style={{ background: '#14151a' }}>Prop related</option>
                      <option value="Character Editor" style={{ background: '#14151a' }}>Character Editor</option>
                      <option value="AI Character" style={{ background: '#14151a' }}>AI Character</option>
                      <option value="Downloading" style={{ background: '#14151a' }}>Downloading</option>
                      <option value="Timeline" style={{ background: '#14151a' }}>Timeline</option>
                      <option value="AI Image" style={{ background: '#14151a' }}>AI Image</option>
                      <option value="AI Audio" style={{ background: '#14151a' }}>AI Audio</option>
                      <option value="Others" style={{ background: '#14151a' }}>Others</option>
                    </select>
                  </div>
                </label>

                <label className="atd-contact-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.813rem', color: '#d1d5db' }}>
                    <span>Your Contact</span>
                    <span style={{ color: '#ef4444' }}>Required</span>
                  </div>
                  <div style={{ display: 'flex', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                    <span style={{ padding: '12px 14px', background: 'rgba(255, 255, 255, 0.05)', color: '#9ca3af', fontSize: '0.9rem', borderRight: '1px solid rgba(255, 255, 255, 0.1)' }}>
                      +91
                    </span>
                    <input 
                      type="text"
                      required
                      placeholder="9876543210"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      style={{
                        flex: 1,
                        background: 'transparent',
                        border: 'none',
                        padding: '12px 14px',
                        color: '#fff',
                        fontSize: '0.9rem',
                        outline: 'none'
                      }}
                    />
                  </div>
                </label>
              </div>

              {/* Message */}
              <label className="atd-contact-field" style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '24px' }}>
                <span style={{ fontSize: '0.813rem', color: '#d1d5db' }}>Your Message</span>
                <textarea 
                  rows={4}
                  required
                  placeholder="Describe your issue or query here in short..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    padding: '14px',
                    color: '#fff',
                    fontSize: '0.9rem',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                ></textarea>
              </label>

              <button 
                type="submit" 
                disabled={loading}
                className="atd-contact-submit" 
                style={{
                  width: '100%',
                  background: '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px',
                  fontSize: '1rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
              >
                {loading ? 'Submitting Report...' : 'Report Issue'}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
