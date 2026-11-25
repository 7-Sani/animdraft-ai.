import React, { useState } from 'react';
import { Calendar, CheckCircle2, ArrowRight } from 'lucide-react';

export default function ScheduleDemoPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    teamSize: '1-10',
    useCase: '2D Animation & Characters',
    date: '',
    time: '14:00',
    notes: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div style={{ backgroundColor: '#0d0e12', color: '#fff', minHeight: '100vh', padding: '60px 24px 100px 24px' }}>
      <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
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
            marginBottom: '16px'
          }}>
            <Calendar size={15} />
            <span>Studio Demos &amp; Partnerships</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.4rem, 4vw, 3.4rem)', fontWeight: 700, margin: '0 0 16px 0', color: '#fff' }}>
            Talk to Our Team
          </h1>

          <p style={{ color: '#9ca3af', fontSize: '1.1rem', maxWidth: '640px', margin: '0 auto', lineHeight: 1.6 }}>
            Have questions about AnimDraft, custom enterprise model training, or API integrations? Schedule a live 1-on-1 walkthrough with our animation tech specialists.
          </p>
        </div>

        {/* Content Box */}
        <div style={{
          backgroundColor: '#16171b',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '24px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7)'
        }}>
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'rgba(74, 222, 128, 0.15)',
                border: '1px solid #4ade80',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px auto'
              }}>
                <CheckCircle2 size={32} color="#4ade80" />
              </div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff', margin: '0 0 10px 0' }}>
                Demo Request Confirmed!
              </h2>
              <p style={{ color: '#9ca3af', fontSize: '1rem', maxWidth: '500px', margin: '0 auto 24px auto', lineHeight: 1.6 }}>
                Thank you, <strong>{formData.name}</strong>. A calendar invite and Google Meet link have been sent to <strong>{formData.email}</strong>. Our team will see you on {formData.date || 'the scheduled date'}.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                style={{
                  backgroundColor: '#4285F4',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '12px 24px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Schedule Another Session
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                
                {/* Full Name */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#d1d5db' }}>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Alex Rivers"
                    style={{
                      backgroundColor: '#0d0e12',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 16px',
                      color: '#fff',
                      fontSize: '0.95rem',
                      outline: 'none'
                    }}
                  />
                </div>

                {/* Work Email */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#d1d5db' }}>Work Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="alex@studio.com"
                    style={{
                      backgroundColor: '#0d0e12',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 16px',
                      color: '#fff',
                      fontSize: '0.95rem',
                      outline: 'none'
                    }}
                  />
                </div>

                {/* Company / Studio */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#d1d5db' }}>Company / Studio Name</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. DreamFrame Studios"
                    style={{
                      backgroundColor: '#0d0e12',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 16px',
                      color: '#fff',
                      fontSize: '0.95rem',
                      outline: 'none'
                    }}
                  />
                </div>

                {/* Team Size */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#d1d5db' }}>Team Size</label>
                  <select
                    value={formData.teamSize}
                    onChange={(e) => setFormData({ ...formData, teamSize: e.target.value })}
                    style={{
                      backgroundColor: '#0d0e12',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 16px',
                      color: '#fff',
                      fontSize: '0.95rem',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="1-5">1-5 members (Indie)</option>
                    <option value="5-20">5-20 members (Boutique Studio)</option>
                    <option value="20-50">20-50 members (Mid-size)</option>
                    <option value="50+">50+ members (Enterprise)</option>
                  </select>
                </div>

                {/* Preferred Date */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#d1d5db' }}>Preferred Demo Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    style={{
                      backgroundColor: '#0d0e12',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 16px',
                      color: '#fff',
                      fontSize: '0.95rem',
                      outline: 'none'
                    }}
                  />
                </div>

                {/* Preferred Time */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#d1d5db' }}>Preferred Time Slot (UTC)</label>
                  <select
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    style={{
                      backgroundColor: '#0d0e12',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 16px',
                      color: '#fff',
                      fontSize: '0.95rem',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="10:00">10:00 AM UTC (APAC / India friendly)</option>
                    <option value="14:00">02:00 PM UTC (Europe / ME friendly)</option>
                    <option value="18:00">06:00 PM UTC (Americas friendly)</option>
                  </select>
                </div>
              </div>

              {/* Message */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#d1d5db' }}>What are your goals or questions?</label>
                <textarea
                  rows={4}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Tell us about your animation series, turnaround requirements, or custom LoRA style needs..."
                  style={{
                    backgroundColor: '#0d0e12',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '10px',
                    padding: '12px 16px',
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  backgroundColor: '#4285F4',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '16px 32px',
                  fontWeight: 700,
                  fontSize: '1rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 24px rgba(66, 133, 244, 0.4)',
                  alignSelf: 'flex-start'
                }}
              >
                <span>Confirm Demo Booking</span>
                <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}

