import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ToastContainer } from './components/ToastContainer';
import { ClientModal } from './components/ClientModal';
import { CampaignModal } from './components/CampaignModal';
import { DeliverableModal } from './components/DeliverableModal';
import { ApprovalActionModal } from './components/ApprovalActionModal';
import { LoadingScreen } from './components/LoadingScreen';

// Views
import { LoginView } from './views/LoginView';
import { SignupView } from './views/SignupView';
import { ForgotPasswordView } from './views/ForgotPasswordView';
import { VerifyEmailView } from './views/VerifyEmailView';
import { DashboardView } from './views/DashboardView';
import { ClientsView } from './views/ClientsView';
import { ClientDetailsView } from './views/ClientDetailsView';
import { CampaignsView } from './views/CampaignsView';
import { CampaignDetailsView } from './views/CampaignDetailsView';
import { DeliverablesView } from './views/DeliverablesView';
import { DeliverableDetailsView } from './views/DeliverableDetailsView';
import { ApprovalsView } from './views/ApprovalsView';
import { TeamView } from './views/TeamView';
import { ProfileSettingsView } from './views/ProfileSettingsView';

const AppContent: React.FC = () => {
  const { isAuthenticated, needsEmailVerification, authView, currentView, authLoading, isDataLoading } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  if (authLoading) {
    return <LoadingScreen label="Checking your session..." />;
  }

  if (needsEmailVerification) {
    return (
      <>
        <VerifyEmailView />
        <ToastContainer />
      </>
    );
  }

  if (!isAuthenticated) {
    const renderAuthScreen = () => {
      switch (authView) {
        case 'signup':
          return <SignupView />;
        case 'forgot-password':
          return <ForgotPasswordView />;
        case 'login':
        default:
          return <LoginView />;
      }
    };

    return (
      <>
        {renderAuthScreen()}
        <ToastContainer />
      </>
    );
  }

  if (isDataLoading) {
    return <LoadingScreen label="Loading your clients, campaigns, and deliverables..." />;
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'clients':
        return <ClientsView />;
      case 'client-details':
        return <ClientDetailsView />;
      case 'campaigns':
        return <CampaignsView />;
      case 'campaign-details':
        return <CampaignDetailsView />;
      case 'deliverables':
        return <DeliverablesView />;
      case 'deliverable-details':
        return <DeliverableDetailsView />;
      case 'approvals':
        return <ApprovalsView />;
      case 'team':
        return <TeamView />;
      case 'profile-settings':
        return <ProfileSettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-800 font-['Montserrat'] overflow-hidden">
      {/* 1. Left Sidebar Navigation */}
      <Sidebar 
        mobileOpen={mobileMenuOpen} 
        onCloseMobile={() => setMobileMenuOpen(false)} 
      />

      {/* 2. Main Work Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top App Bar */}
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        {/* Scrollable View Container */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
          <div className="max-w-7xl mx-auto">
            {renderCurrentView()}
          </div>
        </main>
      </div>

      {/* Modals */}
      <ClientModal />
      <CampaignModal />
      <DeliverableModal />
      <ApprovalActionModal />

      {/* Toast Feedback System */}
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
