import React from 'react';

export default function PrivacyPolicyPage() {
  return (
    <main className="atd-landing atd-privacy-policy-page" style={{ padding: '60px 24px 100px', maxWidth: '860px', margin: '0 auto' }}>
      <header className="atd-privacy-policy-header" style={{ marginBottom: '30px' }}>
        <h1 className="atd-privacy-policy-title" style={{ fontSize: '2.5rem', fontWeight: 700, color: '#fff', margin: '0 0 10px 0' }}>
          Privacy Policy
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '0.9rem', margin: 0 }}>
          Last updated: September 2nd, 2026
        </p>
      </header>

      <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', marginBottom: '32px' }}></div>

      <article className="atd-privacy-policy-content" style={{ color: '#d1d5db', lineHeight: '1.8', fontSize: '0.95rem' }}>
        <p>
          <em>AnimDraft.ai ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy is designed to help you understand how we collect, use, disclose, and safeguard your personal information. By using the AnimDraft.ai website and services, you consent to the practices described in this Privacy Policy.</em>
        </p>

        <h3 style={{ color: '#fff', fontSize: '1.25rem', marginTop: '28px', marginBottom: '12px' }}>
          1. Information We Collect
        </h3>
        <p>
          <strong>Personal Information:</strong> We may collect personal information such as your name, email address, and contact details when you create an account or use our services. We also collect transaction records if you purchase a paid subscription.
        </p>
        <p>
          <strong>Usage Information:</strong> We collect diagnostic metrics regarding how you interact with our platform, such as prompts submitted, generated assets, resolution settings, browser user-agent, and system telemetry to maintain service reliability.
        </p>

        <h3 style={{ color: '#fff', fontSize: '1.25rem', marginTop: '28px', marginBottom: '12px' }}>
          2. How We Use Your Information
        </h3>
        <p>
          We use collected data solely to deliver, enhance, and personalize your creative workflows, prevent abuse, process payments, and provide direct technical support through dedicated managers.
        </p>

        <h3 style={{ color: '#fff', fontSize: '1.25rem', marginTop: '28px', marginBottom: '12px' }}>
          3. Your Content &amp; Intellectual Property
        </h3>
        <p>
          Whatever assets, backgrounds, character designs, turnarounds, or voiceovers you generate using AnimDraft AI belong fully to you. You retain 100% commercial ownership and copyright for broadcast and monetization.
        </p>

        <h3 style={{ color: '#fff', fontSize: '1.25rem', marginTop: '28px', marginBottom: '12px' }}>
          4. Contact Us
        </h3>
        <p>
          If you have any questions or concerns regarding our privacy practices, please contact us directly at <a href="mailto:team@animdraft.ai" style={{ color: '#3b82f6' }}>team@animdraft.ai</a>.
        </p>
      </article>
    </main>
  );
}
