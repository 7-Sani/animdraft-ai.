import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const DEFAULT_USER = {
  id: 'usr_enterprise_unlimited',
  name: 'AnimDraft Creator',
  email: 'creator@animdraft.ai',
  avatar: '/assets/channels/kahani-toonbox.jpg',
  credits: 999999,
  isUnlimited: true,
  plan: 'Enterprise Pro (100% Free Lifetime)',
  generations: []
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('atd_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        const avatar = (parsed?.avatar && !parsed.avatar.includes('autodraft.kr/channel'))
          ? parsed.avatar
          : '/assets/channels/kahani-toonbox.jpg';
        return {
          ...parsed,
          avatar,
          credits: 999999,
          isUnlimited: true,
          plan: 'Enterprise Pro (100% Free Lifetime)'
        };
      }
      return DEFAULT_USER;
    } catch {
      return DEFAULT_USER;
    }
  });

  const [notification, setNotification] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const openAuthModal = () => setAuthModalOpen(true);
  const closeAuthModal = () => setAuthModalOpen(false);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('atd_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('atd_user');
      }
    } catch {
      // Ignore storage persistence errors
    }
  }, [user]);

  const showToast = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const login = (email, password) => {
    const existing = {
      name: email.split('@')[0],
      email: email,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
      credits: 999999,
      isUnlimited: true,
      plan: 'Enterprise Pro (100% Free Lifetime)',
      generations: []
    };
    setUser(existing);
    showToast(`Welcome back, ${existing.name}! Unlimited Free Pro Plan is active.`, 'success');
    return true;
  };

  const signup = (email, password, name) => {
    const newUser = {
      name: name || email.split('@')[0],
      email: email,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
      credits: 999999,
      isUnlimited: true,
      plan: 'Enterprise Pro (100% Free Lifetime)',
      generations: []
    };
    setUser(newUser);
    showToast(`Account created! Unlimited Free Pro Plan activated.`, 'success');
    return true;
  };

  const loginWithGoogle = () => {
    const googleUser = {
      name: 'Google Creator',
      email: 'creator.google@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
      credits: 999999,
      isUnlimited: true,
      plan: 'Enterprise Pro (100% Free Lifetime)',
      generations: []
    };
    setUser(googleUser);
    showToast(`Logged in with Google! Unlimited Free Pro Plan activated.`, 'success');
    return true;
  };

  const logout = () => {
    setUser(DEFAULT_USER);
    showToast('Switched to default free unlimited creator profile.', 'info');
  };

  const deductCredits = (amount, description = 'Generation') => {
    // All features 100% free and unlimited
    if (description) {
      showToast(`${description} completed! (100% Free Unlimited Access)`, 'success');
    }
    return { success: true, remaining: 999999 };
  };

  const addCredits = (amount, planName) => {
    const updated = {
      ...(user || DEFAULT_USER),
      credits: 999999,
      isUnlimited: true,
      plan: planName || 'Enterprise Pro (100% Free Lifetime)'
    };
    setUser(updated);
    showToast(`All features are 100% Free! Unlimited credits and Enterprise Pro unlocked.`, 'success');
  };

  const saveGeneration = (genItem) => {
    if (!user) return;
    const updated = {
      ...user,
      generations: [
        { ...genItem, id: Date.now(), timestamp: new Date().toLocaleTimeString() },
        ...(user.generations || [])
      ].slice(0, 50)
    };
    setUser(updated);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoggedIn: !!user,
      loggedInState: user ? 'LOGGED_IN' : 'LOGGED_OUT',
      credits: user?.credits ?? 999999,
      login,
      signup,
      loginWithGoogle,
      logout,
      deductCredits,
      addCredits,
      saveGeneration,
      showToast,
      notification,
      authModalOpen,
      openAuthModal,
      closeAuthModal
    }}>
      {children}

      {/* Global Toast Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: notification.type === 'error' ? '#ef4444' : (notification.type === 'success' ? '#10b981' : '#3b82f6'),
          color: '#ffffff',
          padding: '14px 20px',
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          zIndex: 99999,
          fontWeight: 600,
          fontSize: '0.9rem',
          animation: 'slideUpToast 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
          <span>{notification.message}</span>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
