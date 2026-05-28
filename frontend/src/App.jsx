import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import CreateMeeting from './pages/CreateMeeting';
import HistoryRecords from './pages/HistoryRecords';
import InsightsDashboard from './pages/InsightsDashboard';
import SettingsPage from './pages/SettingsPage';
import AIChatbot from './components/AIChatbot';

export default function App() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('landing');
  const [initialSearch, setInitialSearch] = useState('');
  const [viewSummaryId, setViewSummaryId] = useState(null);

  const navigateTo = (pageId, params = {}) => {
    if (params.search) setInitialSearch(params.search);
    if (params.viewSummaryId) setViewSummaryId(params.viewSummaryId);
    setCurrentPage(pageId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-550 to-accent-500 flex items-center justify-center font-bold text-white text-lg animate-bounce">
          P
        </div>
        <div className="w-40 h-1 bg-slate-800 rounded-full overflow-hidden relative">
          <div className="absolute top-0 left-0 h-full bg-brand-550 w-1/2 rounded-full animate-infinite-loading" />
        </div>
      </div>
    );
  }

  // --- Auth Guards / Redirects ---
  const isAuthPage = currentPage === 'login' || currentPage === 'signup';
  const isLanding = currentPage === 'landing';
  
  if (!user && !isLanding && !isAuthPage) {
    // Redirect unauthenticated users to Landing Page
    setCurrentPage('landing');
    return <LandingPage onNavigate={navigateTo} />;
  }

  if (user && (isLanding || isAuthPage)) {
    // Redirect authenticated users to Dashboard
    setCurrentPage('dashboard');
  }

  // Render Authentication pages
  if (currentPage === 'login') {
    return <AuthPage defaultMode="login" onNavigate={navigateTo} />;
  }
  if (currentPage === 'signup') {
    return <AuthPage defaultMode="signup" onNavigate={navigateTo} />;
  }

  // Render Landing Page
  if (currentPage === 'landing') {
    return <LandingPage onNavigate={navigateTo} />;
  }

  // --- Dashboard Authenticated Layout Wrapper ---
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 dark:text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <Sidebar currentPage={currentPage} onNavigate={navigateTo} />

      {/* Main Content Area Panel */}
      <main className="flex-1 md:pl-64 min-h-screen pb-16">
        {currentPage === 'dashboard' && (
          <Dashboard 
            onNavigate={navigateTo} 
            onViewSummaryId={(id) => navigateTo('history', { viewSummaryId: id })} 
          />
        )}
        {currentPage === 'create' && (
          <CreateMeeting onNavigate={navigateTo} />
        )}
        {currentPage === 'history' && (
          <HistoryRecords 
            initialSearch={initialSearch} 
            viewSummaryId={viewSummaryId} 
            onViewSummaryId={setViewSummaryId} 
          />
        )}
        {currentPage === 'insights' && (
          <InsightsDashboard 
            onNavigate={navigateTo} 
            onViewSummaryId={(id) => navigateTo('history', { viewSummaryId: id })} 
          />
        )}
        {currentPage === 'settings' && (
          <SettingsPage />
        )}
      </main>

      {/* Floating Teacher AI Chatbot Widget */}
      <AIChatbot />
    </div>
  );
}
