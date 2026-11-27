import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import ErrorBoundary from './components/ErrorBoundary';
import PageLoadingSpinner from './components/PageLoadingSpinner';
import LandscapeGuard from './components/LandscapeGuard';

// Auto-recover once if a stale lazy chunk fails to load after a deploy/rebuild
function lazyWithRetry(importer) {
  return lazy(() =>
    importer().catch((err) => {
      const key = 'animdraft_chunk_retry_once';
      if (typeof window !== 'undefined' && !window.sessionStorage.getItem(key)) {
        window.sessionStorage.setItem(key, '1');
        window.location.reload();
        return new Promise(() => {});
      }
      throw err;
    })
  );
}

// Route-level code splitting for production performance
const HomePage = lazyWithRetry(() => import('./pages/HomePage'));
const PricingPage = lazyWithRetry(() => import('./pages/PricingPage'));
const TemplatesPage = lazyWithRetry(() => import('./pages/TemplatesPage'));
const ContactUsPage = lazyWithRetry(() => import('./pages/ContactUsPage'));
const AffiliatePage = lazyWithRetry(() => import('./pages/AffiliatePage'));
const StudioPage = lazyWithRetry(() => import('./pages/StudioPage'));
const FeatureDetailPage = lazyWithRetry(() => import('./pages/FeatureDetailPage'));
const VideoTutorialsPage = lazyWithRetry(() => import('./pages/VideoTutorialsPage'));
const BlogPage = lazyWithRetry(() => import('./pages/BlogPage'));
const PrivacyPolicyPage = lazyWithRetry(() => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage = lazyWithRetry(() => import('./pages/TermsOfServicePage'));
const GenerationPage = lazyWithRetry(() => import('./pages/GenerationPage'));
const CharactersPage = lazyWithRetry(() => import('./pages/CharactersPage'));
const DashboardPage = lazyWithRetry(() => import('./pages/DashboardPage'));
const CharacterPlaygroundPage = lazyWithRetry(() => import('./pages/CharacterPlaygroundPage'));
const CharacterAnimationToolkitPage = lazyWithRetry(() => import('./pages/CharacterAnimationToolkitPage'));
const AboutPage = lazyWithRetry(() => import('./pages/AboutPage'));
const LicensingPage = lazyWithRetry(() => import('./pages/LicensingPage'));
const GalleryPage = lazyWithRetry(() => import('./pages/GalleryPage'));
const ScheduleDemoPage = lazyWithRetry(() => import('./pages/ScheduleDemoPage'));
const CustomModelTrainingPage = lazyWithRetry(() => import('./pages/CustomModelTrainingPage'));
const LocalDownloadPage = lazyWithRetry(() => import('./pages/LocalDownloadPage'));
const NotFoundPage = lazyWithRetry(() => import('./pages/NotFoundPage'));

// Scroll to top on navigation
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function MainLayout() {
  const { authModalOpen, openAuthModal, closeAuthModal } = useAuth();
  const location = useLocation();
  const isWorkspace = 
    location.pathname.startsWith('/studio') || 
    location.pathname.startsWith('/generation') || 
    location.pathname.startsWith('/editor') || 
    location.pathname.startsWith('/storyboard') || 
    location.pathname.startsWith('/storyBoard') || 
    location.pathname.startsWith('/character-playground') || 
    location.pathname.startsWith('/animation-canvas') || 
    location.pathname.startsWith('/playground') || 
    location.pathname.startsWith('/ad-studio') || 
    location.pathname.startsWith('/whiteboard') || 
    location.pathname.startsWith('/channel-guru') || 
    location.pathname.startsWith('/cinema') || 
    location.pathname === '/home' || 
    location.pathname === '/dashboard';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#0d0e12' }}>
      {!isWorkspace && <Navbar onOpenAuth={openAuthModal} />}

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Suspense fallback={<PageLoadingSpinner />}>
          <Routes>
            <Route path="/" element={<HomePage onOpenAuth={openAuthModal} />} />
            <Route path="/pricing" element={<PricingPage onOpenAuth={openAuthModal} />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/characters" element={<CharactersPage />} />
            <Route path="/library" element={<CharactersPage />} />
            <Route path="/assets" element={<CharactersPage />} />
            <Route path="/asset-library" element={<CharactersPage />} />
            <Route path="/character-library" element={<CharactersPage />} />
            <Route path="/animations-library" element={<CharactersPage />} />
            <Route path="/backgrounds" element={<CharactersPage />} />
            <Route path="/props" element={<CharactersPage />} />
            <Route path="/character-playground" element={<CharacterPlaygroundPage />} />
            <Route path="/animation-canvas" element={<CharacterPlaygroundPage />} />
            <Route path="/playground" element={<CharacterPlaygroundPage />} />
            <Route path="/character-animation-toolkit" element={<CharacterAnimationToolkitPage onOpenAuth={openAuthModal} />} />
            <Route path="/2d-animation" element={<CharacterAnimationToolkitPage onOpenAuth={openAuthModal} />} />
            <Route path="/animation" element={<CharacterAnimationToolkitPage onOpenAuth={openAuthModal} />} />
            <Route path="/2d-character-animation" element={<CharacterAnimationToolkitPage onOpenAuth={openAuthModal} />} />
            <Route path="/contact-us" element={<ContactUsPage />} />
            <Route path="/help-and-support" element={<ContactUsPage />} />
            <Route path="/affiliate" element={<AffiliatePage />} />
            
            {/* Workspace & Studio Routes */}
            <Route path="/home" element={<DashboardPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/ad-studio" element={<DashboardPage />} />
            <Route path="/whiteboard" element={<DashboardPage />} />
            <Route path="/channel-guru" element={<DashboardPage />} />
            <Route path="/cinema" element={<DashboardPage />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/studio/:id" element={<StudioPage />} />
            <Route path="/editor" element={<StudioPage />} />
            <Route path="/editor/:id" element={<StudioPage />} />
            
            {/* Authentic AnimDraft Cinema Studio / Storyboard Routes */}
            <Route path="/storyboard" element={<StudioPage />} />
            <Route path="/storyboard/:id" element={<StudioPage />} />
            <Route path="/storyboard/prompt" element={<StudioPage />} />
            <Route path="/storyboard/script-review" element={<StudioPage />} />
            <Route path="/storyboard/characters" element={<StudioPage />} />
            <Route path="/storyboard/board" element={<StudioPage />} />
            <Route path="/storyboard/video" element={<StudioPage />} />
            <Route path="/storyboard/video-preview" element={<StudioPage />} />
            <Route path="/storyBoard" element={<StudioPage />} />
            <Route path="/storyBoard/prompt" element={<StudioPage />} />
            <Route path="/storyBoard/script-review" element={<StudioPage />} />
            <Route path="/storyBoard/characters" element={<StudioPage />} />
            <Route path="/storyBoard/board" element={<StudioPage />} />
            <Route path="/storyBoard/video" element={<StudioPage />} />
            <Route path="/storyBoard/video-preview" element={<StudioPage />} />
            <Route path="/generation/:id" element={<GenerationPage />} />
            <Route path="/generation/20466082" element={<GenerationPage />} />

            {/* Feature Routes */}
            <Route path="/features/:featureSlug" element={<FeatureDetailPage />} />
            <Route path="/features/text-to-image" element={<FeatureDetailPage featureSlug="text-to-image" />} />
            <Route path="/features/storyboard-to-image" element={<FeatureDetailPage featureSlug="storyboard-to-image" />} />
            <Route path="/features/image-stylization" element={<FeatureDetailPage featureSlug="image-stylization" />} />
            <Route path="/features/flat-color-to-image" element={<FeatureDetailPage featureSlug="flat-color-to-image" />} />
            <Route path="/features/sketch-to-image" element={<FeatureDetailPage featureSlug="sketch-to-image" />} />
            <Route path="/features/studio_animation" element={<FeatureDetailPage featureSlug="studio_animation" />} />

            {/* Resources Routes */}
            <Route path="/video-tutorials" element={<VideoTutorialsPage />} />
            <Route path="/blog" element={<BlogPage />} />

            {/* Additional Official AnimDraft Pages */}
            <Route path="/about" element={<AboutPage />} />
            <Route path="/licensing" element={<LicensingPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/showcase" element={<GalleryPage />} />
            <Route path="/schedule-demo" element={<ScheduleDemoPage />} />
            <Route path="/custom-model/train" element={<CustomModelTrainingPage />} />
            <Route path="/custom-model/:id" element={<CustomModelTrainingPage />} />
            <Route path="/local-download" element={<LocalDownloadPage />} />

            {/* Legal Routes */}
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />

            {/* 404 fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </div>

      {!isWorkspace && <Footer />}

      <AuthModal 
        isOpen={authModalOpen} 
        onClose={closeAuthModal}
      />
    </div>
  );
}

export default function App() {
  useEffect(() => {
    try {
      window.sessionStorage.removeItem('animdraft_chunk_retry_once');
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <ScrollToTop />
          <LandscapeGuard />
          <MainLayout />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}
