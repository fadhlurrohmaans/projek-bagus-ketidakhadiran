import React, { useState, useEffect } from 'react';
import { db } from './services/db';
import { ViewState, User } from './types';
import { SetupView } from './components/views/SetupView';
import { LoginView } from './components/views/LoginView';
import { DashboardView } from './components/views/DashboardView';

const App: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>('loading');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Check initialization state on mount
    const checkInit = async () => {
      // Small delay to prevent flash
      setTimeout(() => {
        const hasAdmin = db.hasAdmin();
        if (!hasAdmin) {
          setViewState('setup');
        } else {
          setViewState('login');
        }
      }, 500);
    };
    checkInit();
  }, []);

  const handleSetupSuccess = () => {
    setViewState('login');
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setViewState('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setViewState('login');
  };

  if (viewState === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Memuat Aplikasi...</p>
        </div>
      </div>
    );
  }

  if (viewState === 'setup') {
    return <SetupView onSuccess={handleSetupSuccess} />;
  }

  if (viewState === 'login') {
    return <LoginView onLogin={handleLogin} />;
  }

  if (viewState === 'dashboard' && currentUser) {
    return <DashboardView currentUser={currentUser} onLogout={handleLogout} />;
  }

  return null;
};

export default App;