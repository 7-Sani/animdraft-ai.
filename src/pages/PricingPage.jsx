import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Zap, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PricingPage({ onOpenAuth }) {
  const { user, addCredits, showToast } = useAuth();
  const [isYearly, setIsYearly] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [processing, setProcessing] = useState(false);

  const plans = [
    {
      name: "Free",
      headline: "Starter Trial",
      desc: "Try out AI backgrounds, character turnarounds, and emotional voices.",
      priceMonthly: 0,
      priceYearly: 0,
      credits: "Unlimited Free Access",
      featured: false,
      ctaText: "Active Free",
      ctaType: "checkout",
      benefits: [
        { text: "Unlimited Generation Credits", flash: true },
        { text: "AI Backgrounds & Art Styles", flash: false },
        { text: "AI Characters & Rigging", flash: false },
        { text: "AI Voiceover with Emotions", flash: false },
        { text: "1080p Standard Resolution Export", flash: false },
        { text: "Commercial YouTube Rights", flash: false }
      ]
    },
    {
      name: "Base",
      headline: "Base",
      desc: "For creators looking to produce high-performing episodic animation channels.",
      priceMonthly: 0,
      priceYearly: 0,
      credits: "Unlimited Credits / Month (100% Free)",
      featured: false,
      ctaText: "Activate Free Base",
      ctaType: "checkout",
      benefits: [
        { text: "Unlimited Credits refreshed monthly", flash: true },
        { text: "4K Ultra HD Downloads", flash: false },
        { text: "Cinema Studio Access", flash: false },
        { text: "Premium AI Characters & Props", flash: false },
        { text: "AI Voice Over (100+ Voice Presets)", flash: false },
        { text: "AI BG Effects & Chroma Key Removal", flash: false },
        { text: "AI Voice Cloning (3 Custom Voices)", flash: false },
        { text: "Full Royalty-Free Music Library", flash: false },
        { text: "AI Story & Script Generator", flash: false },
        { text: "AI YouTube SEO & Thumbnail Maker", flash: true },
        { text: "Full Copyright & Monetization Rights", flash: false }
      ]
    },
    {
      name: "Pro",
      headline: "Pro Plan",
      desc: "For fast-scaling creators & studios needing speed, custom styles, and team tools.",
      priceMonthly: 0,
      priceYearly: 0,
      credits: "Unlimited Credits (Instant 4K & LoRA)",
      featured: true,
      badge: "100% Free VIP",
      ctaText: "Claim Free Pro",
      ctaType: "checkout",
      benefits: [
        { text: "Unlimited Credits refreshed monthly", flash: true },
        { text: "Everything in Base included", flash: false },
        { text: "Priority in Generation Queue (3x faster)", flash: true },
        { text: "Unlimited Projects & Cloud Storage", flash: false },
        { text: "Consistent Style Templates Access", flash: false },
        { text: "Pre-Rigged Turnaround Vectors", flash: false },
        { text: "AI Voice Cloning (Unlimited Voices)", flash: false },
        { text: "Assigned Personal Account Manager", flash: true },
        { text: "Live Masterclass Training Sessions", flash: false },
        { text: "Monetization Protection Guarantee", flash: false }
      ]
    },
    {
      name: "Enterprise",
      headline: "Enterprise",
      desc: "Custom private AI model training on your proprietary character art & assets.",
      priceMonthly: 0,
      priceYearly: 0,
      credits: "Unlimited Enterprise LoRA Access",
      featured: false,
      ctaText: "Activate Free Enterprise",
      ctaType: "checkout",
      benefits: [
        { text: "Private Custom Model Training", flash: true },
        { text: "Proprietary Characters & Style LoRAs", flash: false },
        { text: "Dedicated Cloud GPU Pipeline", flash: false },
        { text: "Enterprise 99.9% Uptime SLA", flash: false },
        { text: "Private Models (Not in public catalog)", flash: true },
        { text: "Custom API & Batch Generation", flash: false },
        { text: "Direct WhatsApp / Slack Hotline", flash: false },
        { text: "Full Legal IP Ownership Transfer", flash: false }
      ]
    }
  ];

  return (
    <div className="pricing-container">
      {/* 100% Free Lifetime Banner */}
      <div style={{
        background: 'linear-gradient(90deg, rgba(74, 222, 128, 0.15), rgba(59, 130, 246, 0.15))',
        border: '1px solid rgba(74, 222, 128, 0.4)',
        borderRadius: '16px',
        padding: '16px 24px',
        marginBottom: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        textAlign: 'center'
      }}>
        <Sparkles size={20} color="#4ade80" />
        <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff' }}>
          🎉 All AnimDraft AI Features Are 100% Free! Unlimited Video Generations, 4K Upscaling, 2D Spine Rigging &amp; Custom Models Unlocked!
        </span>
      </div>

      {/* Header */}
      <div className="pricing-header">
        <h1 className="pricing-title">All Features 100% Free &amp; Unlocked</h1>
        <p className="pricing-subtitle">
          Enjoy lifetime unlimited generation credits across all models, tools, and platforms.
          All accounts come pre-activated with full commercial copyright and zero limitations.
        </p>

        {/* Toggle */}
        <div className="pricing-toggle-wrap">
          <button 
            type="button" 
            className={`pricing-toggle-btn ${!isYearly ? 'active' : ''}`}
            onClick={() => setIsYearly(false)}
          >
            Monthly Billing
          </button>

          <button 
            type="button" 
            className={`pricing-toggle-btn ${isYearly ? 'active' : ''}`}
            onClick={() => setIsYearly(true)}
          >
            Yearly Billing
            <span className="discount-badge" style={{ marginLeft: '8px' }}>Save 20%</span>
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="pricing-grid">
        {plans.map((plan, idx) => {
          const isNumeric = typeof plan.priceMonthly === 'number';
          const displayPrice = isNumeric 
            ? (isYearly ? plan.priceYearly : plan.priceMonthly) 
            : plan.priceMonthly;

          return (
            <div 
              key={idx} 
              className={`pricing-card ${plan.featured ? 'featured' : ''}`}
            >
              {plan.badge && (
                <div className="pricing-card-badge">
                  {plan.badge}
                </div>
              )}

              <div className="pricing-plan-name">{plan.headline}</div>
              <div className="pricing-plan-desc">{plan.desc}</div>

              <div className="pricing-price-wrap">
                {isNumeric && <span style={{ fontSize: '1.75rem', fontWeight: 600, color: '#9ca3af' }}>$</span>}
                <span className="pricing-price">{displayPrice}</span>
                {isNumeric && (
                  <span className="pricing-period">
                    / month {isYearly ? '(billed yearly)' : ''}
                  </span>
                )}
              </div>

              <div className="pricing-credits-box">
                {plan.credits}
              </div>

              <ul className="pricing-features-list">
                {plan.benefits.map((b, bIdx) => (
                  <li key={bIdx} className="pricing-feature-item">
                    {b.flash ? (
                      <Zap size={16} className="pricing-feature-flash" />
                    ) : (
                      <Check size={16} className="pricing-feature-icon" />
                    )}
                    <span>{b.text}</span>
                  </li>
                ))}
              </ul>

              {plan.ctaType === 'auth' && (
                <button 
                  className="pricing-cta-btn outline"
                  onClick={onOpenAuth}
                >
                  {plan.ctaText}
                </button>
              )}

              {plan.ctaType === 'checkout' && (
                <button 
                  className="pricing-cta-btn primary"
                  onClick={() => setSelectedPlan(plan)}
                >
                  {plan.ctaText}
                </button>
              )}

              {plan.ctaType === 'contact' && (
                <Link 
                  to="/contact-us"
                  className="pricing-cta-btn outline"
                  style={{ textDecoration: 'none' }}
                >
                  {plan.ctaText}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {/* Credit Utilisation Breakdown Box */}
      <div style={{
        marginTop: '60px',
        background: 'rgba(20, 21, 26, 0.7)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        padding: '36px',
        backdropFilter: 'blur(10px)'
      }}>
        <h3 style={{ color: '#fff', fontSize: '1.35rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles color="#3b82f6" size={20} />
          Feature-wise Credit Utilisation Guide
        </h3>
        <p style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '24px' }}>
          Credits give you total freedom to mix and match any animation feature:
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px'
        }}>
          {[
            { action: "Text to Image", cost: "FREE (Unlimited)" },
            { action: "Image to Image", cost: "FREE (Unlimited)" },
            { action: "AI Edit & Inpainting", cost: "FREE (Unlimited)" },
            { action: "AI Painting", cost: "FREE (Unlimited)" },
            { action: "Remove Background", cost: "FREE (Unlimited)" },
            { action: "AI Eraser", cost: "FREE (Unlimited)" },
            { action: "4K Upscaling", cost: "FREE (Unlimited)" },
            { action: "Save AI Character", cost: "FREE (Unlimited)" },
            { action: "Text to Speech (Voice)", cost: "FREE (Unlimited)" },
            { action: "Speech to Speech", cost: "FREE (Unlimited)" }
          ].map((item, i) => (
            <div key={i} style={{
              background: 'rgba(255, 255, 255, 0.03)',
              padding: '12px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ color: '#e5e7eb', fontSize: '0.85rem' }}>{item.action}</span>
              <span style={{ color: '#60a5fa', fontSize: '0.813rem', fontWeight: 600 }}>{item.cost}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Simulated Checkout Modal */}
      {selectedPlan && (
        <div className="atd-modal-backdrop" onClick={() => setSelectedPlan(null)}>
          <div className="atd-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ color: '#fff', fontSize: '1.4rem', margin: '0 0 8px 0' }}>
              Subscribe to {selectedPlan.headline}
            </h3>
            <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginBottom: '20px' }}>
              {isYearly ? 'Billed annually with 20% discount' : 'Billed monthly, cancel anytime'}
            </p>

            <div style={{
              background: 'rgba(74, 222, 128, 0.1)',
              border: '1px solid rgba(74, 222, 128, 0.3)',
              padding: '16px',
              borderRadius: '12px',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#e5e7eb', fontWeight: 600 }}>Total Amount:</span>
                <span style={{ color: '#4ade80', fontWeight: 700, fontSize: '1.1rem' }}>
                  $0 (100% Free Lifetime)
                </span>
              </div>
              <div style={{ color: '#9ca3af', fontSize: '0.813rem' }}>
                Includes {selectedPlan.credits}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button 
                className="pricing-cta-btn primary"
                disabled={processing}
                onClick={() => {
                  setProcessing(true);
                  setTimeout(() => {
                    addCredits(999999, `${selectedPlan.headline} Plan`);
                    setProcessing(false);
                    setSelectedPlan(null);
                  }, 400);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  backgroundColor: '#16a34a',
                  color: '#fff'
                }}
              >
                <Sparkles size={16} />
                {processing ? 'Activating Free Plan...' : 'Activate Free Plan (Unlimited Credits)'}
              </button>
              <button 
                className="pricing-cta-btn outline"
                disabled={processing}
                onClick={() => setSelectedPlan(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
