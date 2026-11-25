import React, { useState } from 'react';
import { ArrowRight, CheckCircle, Copy, Check } from 'lucide-react';

export default function AffiliatePage() {
  const [usersCount, setUsersCount] = useState(250);
  const [faqOpen, setFaqOpen] = useState(null);
  const [affiliateLink, setAffiliateLink] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const earnings = Math.round(usersCount * 4);

  const affiliateFaqs = [
    {
      q: "What is an affiliate program?",
      a: "An affiliate program allows you to earn recurring commissions by referring new subscribers to AnimDraft AI using your unique tracking link."
    },
    {
      q: "What kind of content do I have to create?",
      a: "You can make YouTube tutorials, Shorts, TikToks, animated stories, case studies, or comparison reviews showcasing how you create cartoons and assets using AnimDraft AI."
    },
    {
      q: "How can I get an affiliate link?",
      a: "Once you submit the application form below, our partnership team will review your channel and provide you with your dedicated dashboard and links within 24 hours."
    },
    {
      q: "How do I track my earnings?",
      a: "You receive access to a real-time partner dashboard showing clicks, conversions, churn rate, and pending payouts."
    },
    {
      q: "How do I get paid?",
      a: "Payouts are disbursed monthly via Direct Bank Transfer (India/UPI/NEFT) or PayPal/Wise for international creators upon reaching the $50 minimum threshold."
    }
  ];

  return (
    <div className="landing-page" style={{ paddingBottom: '80px' }}>
      {/* Hero Section */}
      <section className="hero" style={{ padding: '80px 24px', textAlign: 'center', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(59, 130, 246, 0.15)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          padding: '6px 16px',
          borderRadius: '30px',
          color: '#60a5fa',
          fontWeight: 600,
          fontSize: '0.875rem',
          marginBottom: '20px'
        }}>
          Join Our Partner Program
        </div>

        <h1 style={{
          fontSize: '3.5rem',
          fontWeight: 800,
          background: 'linear-gradient(90deg, #A2E3FA 0%, #BFBAFE 18.47%, #D7CFC9 38.94%, #BBD0DC 57.46%, #B7E5D3 72.64%, #83DBF9 86.56%, #72E0FF 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: '0 0 20px 0'
        }}>
          Earn More as Our Affiliate
        </h1>

        <p style={{ color: '#9ca3af', fontSize: '1.2rem', maxWidth: '680px', margin: '0 auto 36px', lineHeight: '1.6' }}>
          If you are a YouTube Creator and want to earn thousands of Dollars apart from your YouTube revenue then you have come to the right place!
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '50px' }}>
          <a 
            href="#apply"
            style={{
              background: '#3b82f6',
              color: '#fff',
              padding: '14px 32px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '1rem',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            Start Earning Today
            <ArrowRight size={18} />
          </a>
          <a 
            href="#how-it-works"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#fff',
              padding: '14px 28px',
              borderRadius: '12px',
              fontWeight: 600,
              textDecoration: 'none'
            }}
          >
            Learn More
          </a>
        </div>

        {/* Stats Row */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '40px',
          background: 'rgba(20, 21, 26, 0.6)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '24px',
          maxWidth: '500px',
          margin: '0 auto'
        }}>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#3b82f6' }}>40%</div>
            <div style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Commission Rate</div>
          </div>
          <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#10b981' }}>$50</div>
            <div style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Minimum Payout</div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" style={{ maxWidth: '1000px', margin: '0 auto 80px', padding: '0 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 700, color: '#fff', margin: '0 0 10px 0' }}>How it works</h2>
          <p style={{ color: '#9ca3af', margin: 0, fontSize: '1.1rem' }}>Apply. Create. Earn.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
          {[
            {
              title: "Apply to the program",
              text: "Apply through the link given and our team will get in touch with you if you meet the creator criteria.",
              img: "https://assets.autodraft.kr/userAssets/a8edadd9-c603-46f8-a1c5-db8c222410d8.png",
              reverse: false
            },
            {
              title: "Our team will get in touch",
              text: "Our dedicated partnership managers will connect with you and guide you on the entire workflow and promotion assets.",
              img: "https://assets.autodraft.kr/userAssets/5c19174d-0dff-4b35-95e1-a32e10885c4f.png",
              reverse: true
            },
            {
              title: "Make a Video with AnimDraft AI",
              text: "Our experts will help you plan, optimize, and produce high-performing animated content on AnimDraft AI tools.",
              img: "https://assets.autodraft.kr/userAssets/971bce75-64aa-4f1f-9f33-52696fdd5e96.png",
              reverse: false
            }
          ].map((step, idx) => (
            <div 
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                flexDirection: step.reverse ? 'row-reverse' : 'row',
                gap: '40px',
                background: '#14151a',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '20px',
                padding: '36px',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ flex: '1 1 300px' }}>
                <span style={{ color: '#3b82f6', fontWeight: 700, fontSize: '0.85rem' }}>STEP 0{idx + 1}</span>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#fff', margin: '8px 0 12px 0' }}>
                  {step.title}
                </h3>
                <p style={{ color: '#9ca3af', fontSize: '1rem', lineHeight: '1.6', margin: 0 }}>
                  {step.text}
                </p>
              </div>
              <div style={{ flex: '1 1 300px', height: '220px', borderRadius: '14px', overflow: 'hidden' }}>
                <img src={step.img} alt={step.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Earning Potential Calculator */}
      <section style={{
        maxWidth: '1000px',
        margin: '0 auto 80px',
        padding: '0 24px'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.8) 100%)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: '24px',
          padding: '48px 36px',
          textAlign: 'center'
        }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 700, color: '#fff', margin: '0 0 10px 0' }}>
            Your Earning Potential*
          </h2>
          <p style={{ color: '#9ca3af', marginBottom: '40px' }}>
            Slide to estimate your passive monthly income based on paying referrals
          </p>

          <div style={{ maxWidth: '600px', margin: '0 auto 36px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#fff', fontWeight: 600, marginBottom: '12px' }}>
              <span>Referrals: <strong style={{ color: '#60a5fa' }}>{usersCount} paying creators</strong></span>
              <span>Rate: $4 / user / month</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="2000" 
              step="10"
              value={usersCount} 
              onChange={(e) => setUsersCount(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#3b82f6', height: '8px', cursor: 'pointer' }}
            />
          </div>

          <div style={{
            background: 'rgba(0, 0, 0, 0.4)',
            padding: '24px 36px',
            borderRadius: '16px',
            display: 'inline-block',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <div style={{ fontSize: '0.9rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Estimated Monthly Income
            </div>
            <div style={{ fontSize: '3.5rem', fontWeight: 800, color: '#10b981', margin: '8px 0' }}>
              ${earnings.toLocaleString()} <span style={{ fontSize: '1.25rem', color: '#9ca3af', fontWeight: 400 }}>/ month</span>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#60a5fa' }}>
              That’s ${(earnings * 12).toLocaleString()} per year in recurring passive income!
            </div>
          </div>
        </div>
      </section>

      {/* Application Form Section */}
      <section id="apply" style={{ maxWidth: '800px', margin: '0 auto 80px', padding: '0 24px' }}>
        <div style={{
          background: '#14151a',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: '24px',
          padding: '40px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <span style={{ color: '#60a5fa', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase' }}>
              Instant Partner Onboarding
            </span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 700, color: '#fff', margin: '8px 0' }}>
              Apply for 40% Recurring Commission
            </h2>
            <p style={{ color: '#9ca3af', fontSize: '0.95rem', margin: 0 }}>
              Fill in your creator details to generate your official AnimDraft affiliate link
            </p>
          </div>

          {affiliateLink ? (
            <div style={{
              backgroundColor: 'rgba(59, 130, 246, 0.08)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '20px',
              padding: '32px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'rgba(74, 222, 128, 0.15)',
                color: '#4ade80',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto'
              }}>
                <CheckCircle size={32} />
              </div>

              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', margin: '0 0 8px 0' }}>
                  🎉 Partner Account Approved!
                </h3>
                <p style={{ color: '#9ca3af', fontSize: '0.95rem', margin: 0 }}>
                  You have been registered for our 40% recurring monthly commission tier. Share this official referral link in your YouTube descriptions, community tabs, and comments:
                </p>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#111215',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                padding: '8px 12px'
              }}>
                <input
                  type="text"
                  readOnly
                  value={affiliateLink}
                  style={{
                    flex: 1,
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#60a5fa',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(affiliateLink);
                    setLinkCopied(true);
                    setTimeout(() => setLinkCopied(false), 2500);
                  }}
                  style={{
                    backgroundColor: linkCopied ? '#16a34a' : '#3b82f6',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {linkCopied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{linkCopied ? 'Copied Link!' : 'Copy Link'}</span>
                </button>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '12px',
                paddingTop: '16px',
                borderTop: '1px solid rgba(255,255,255,0.08)'
              }}>
                <div style={{ backgroundColor: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Commission Rate</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#4ade80' }}>40% Recurring</div>
                </div>
                <div style={{ backgroundColor: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Cookie Duration</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#60a5fa' }}>60 Days</div>
                </div>
                <div style={{ backgroundColor: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Payout Threshold</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fbbf24' }}>$50 USD / UPI</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAffiliateLink(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255,255,255,0.6)',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                Register another channel
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => {
              e.preventDefault();
              const channel = e.target.channelName.value || 'creator';
              const slug = channel.toLowerCase().replace(/[^a-z0-9]/g, '');
              const generatedLink = `https://animdraft.ai/?ref=${slug || 'creator'}`;
              navigator.clipboard?.writeText(generatedLink);
              setAffiliateLink(generatedLink);
            }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '0.813rem', fontWeight: 600, marginBottom: '6px' }}>
                  Channel / Creator Name
                </label>
                <input 
                  type="text" 
                  name="channelName"
                  required 
                  placeholder="e.g. AnimToon Hindi"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    color: '#fff',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '0.813rem', fontWeight: 600, marginBottom: '6px' }}>
                  YouTube Channel URL
                </label>
                <input 
                  type="url" 
                  required 
                  placeholder="https://youtube.com/@channel"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    color: '#fff',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '0.813rem', fontWeight: 600, marginBottom: '6px' }}>
                  Subscriber Base
                </label>
                <select 
                  style={{
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    color: '#fff',
                    outline: 'none'
                  }}
                >
                  <option value="1k-10k" style={{ background: '#14151a' }}>1,000 - 10,000 Subscribers</option>
                  <option value="10k-50k" style={{ background: '#14151a' }}>10,000 - 50,000 Subscribers</option>
                  <option value="50k-200k" style={{ background: '#14151a' }}>50,000 - 200,000 Subscribers</option>
                  <option value="200k+" style={{ background: '#14151a' }}>200,000+ Subscribers</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', color: '#d1d5db', fontSize: '0.813rem', fontWeight: 600, marginBottom: '6px' }}>
                  Payout Method
                </label>
                <select 
                  style={{
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    color: '#fff',
                    outline: 'none'
                  }}
                >
                  <option value="upi" style={{ background: '#14151a' }}>UPI / Direct Bank Transfer (India)</option>
                  <option value="paypal" style={{ background: '#14151a' }}>PayPal (International)</option>
                  <option value="wise" style={{ background: '#14151a' }}>Wise (Wire Transfer)</option>
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              style={{
                marginTop: '12px',
                background: '#3b82f6',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                padding: '14px',
                fontSize: '1rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 20px rgba(59, 130, 246, 0.4)'
              }}
            >
              Submit Application &amp; Get Referral Link
              <ArrowRight size={18} />
            </button>
          </form>
          )}
        </div>
      </section>

      {/* FAQs */}
      <section style={{ maxWidth: '900px', margin: '0 auto', padding: '0 24px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.25rem', fontWeight: 700, color: '#fff', marginBottom: '36px' }}>
          Affiliate FAQs
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {affiliateFaqs.map((faq, idx) => (
            <div 
              key={idx}
              style={{
                background: '#14151a',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '14px',
                padding: '20px',
                cursor: 'pointer'
              }}
              onClick={() => setFaqOpen(faqOpen === idx ? null : idx)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#fff', fontWeight: 600, fontSize: '1.05rem' }}>{faq.q}</span>
                <span style={{ color: '#60a5fa' }}>{faqOpen === idx ? '−' : '+'}</span>
              </div>
              {faqOpen === idx && (
                <p style={{ color: '#9ca3af', fontSize: '0.9rem', marginTop: '12px', lineHeight: '1.6', margin: '12px 0 0 0' }}>
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
