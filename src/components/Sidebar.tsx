import React from 'react';
import { useApp } from '../context/AppContext';
import { ZimoziLogo } from './ZimoziLogo';
import { 
  LayoutDashboard, 
  Building2, 
  Briefcase, 
  Layers, 
  Stamp, 
  Users, 
  PlusCircle, 
  LogOut, 
  Sparkles,
  ChevronRight,
  Settings
} from 'lucide-react';
import { ActiveView } from '../types';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { 
    currentView, 
    navigateTo, 
    currentUser, 
    roleConfig,
    logout, 
    dashboardMetrics, 
    openModal
  } = useApp();

  const allNavItems: {
    id: ActiveView;
    label: string;
    icon: React.ElementType;
    badge?: number;
    badgeColor?: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'clients',
      label: 'Clients',
      icon: Building2,
    },
    {
      id: 'campaigns',
      label: 'Campaigns',
      icon: Briefcase,
    },
    {
      id: 'deliverables',
      label: 'Deliverables',
      icon: Layers,
      badge: dashboardMetrics.overdueCount > 0 ? dashboardMetrics.overdueCount : undefined,
      badgeColor: 'bg-rose-500 text-white',
    },
    {
      id: 'approvals',
      label: 'Approvals',
      icon: Stamp,
      badge: dashboardMetrics.pendingApprovalsCount > 0 ? dashboardMetrics.pendingApprovalsCount : undefined,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'team',
      label: 'Team',
      icon: Users,
    },
    {
      id: 'profile-settings',
      label: 'Profile Settings',
      icon: Settings,
    },
  ];

  // Filter navigation items strictly by role permissions
  const visibleNavItems = allNavItems.filter((item) => 
    roleConfig.allowedViews.includes(item.id)
  );

  const handleNavClick = (viewId: ActiveView) => {
    navigateTo(viewId);
    if (onCloseMobile) onCloseMobile();
  };

  const isNavActive = (id: ActiveView) => {
    if (currentView === id) return true;
    if (id === 'clients' && currentView === 'client-details') return true;
    if (id === 'campaigns' && currentView === 'campaign-details') return true;
    if (id === 'deliverables' && currentView === 'deliverable-details') return true;
    return false;
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200/90 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:static lg:inset-auto lg:translate-x-0 lg:shrink-0 lg:h-full ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Top Header & Brand */}
        <div className="flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <button
              onClick={() => handleNavClick('dashboard')}
              className="text-left focus:outline-none cursor-pointer"
            >
              <ZimoziLogo variant="full" size="md" />
            </button>
            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
                title="Close menu"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
            )}
          </div>

          {/* Quick Create CTA (Adapts by role permission) */}
          <div className="px-4 pt-4 pb-2">
            {roleConfig.canCreateDeliverables ? (
              <button
                onClick={() => {
                  openModal('add-deliverable');
                  if (onCloseMobile) onCloseMobile();
                }}
                className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 bg-[#16B296] hover:bg-[#118C76] text-white rounded-lg text-xs font-semibold shadow-sm shadow-[#16B296]/20 transition-all font-['Montserrat'] cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Deliverable</span>
              </button>
            ) : roleConfig.canManageClients ? (
              <button
                onClick={() => {
                  openModal('add-client');
                  if (onCloseMobile) onCloseMobile();
                }}
                className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 bg-[#16B296] hover:bg-[#118C76] text-white rounded-lg text-xs font-semibold shadow-sm shadow-[#16B296]/20 transition-all font-['Montserrat'] cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Client</span>
              </button>
            ) : (
              <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/60 text-[11px] text-slate-500 text-center font-medium">
                {roleConfig.portalName}
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="px-3 py-2 space-y-1">
            <div className="flex items-center justify-between px-3 pt-2 pb-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-['Montserrat']">
                {roleConfig.title} Menu
              </p>
              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${roleConfig.badgeBg} ${roleConfig.badgeColor} ${roleConfig.badgeBorder}`}>
                {roleConfig.allowedViews.length} Views
              </span>
            </div>

            {visibleNavItems.map((item) => {
              const active = isNavActive(item.id);
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group font-['Montserrat'] cursor-pointer ${
                    active
                      ? 'bg-[#16B296]/10 text-[#118C76] font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        active
                          ? 'text-[#16B296]'
                          : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                          item.badgeColor || 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {active && <ChevronRight className="w-3.5 h-3.5 text-[#16B296]" />}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Operations summary & User Profile */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/50">
          {/* User Profile Card */}
          <div className="p-2.5 rounded-xl bg-white border border-slate-200/70 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={() => handleNavClick('profile-settings')}
                className="flex items-center gap-2 min-w-0 text-left hover:opacity-80 transition-opacity cursor-pointer group"
                title="View & edit profile settings"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-[#16B296]/30 group-hover:ring-[#16B296] shrink-0 transition-all"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 group-hover:text-[#16B296] truncate font-['Montserrat'] transition-colors">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {currentUser.email}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-0.5">
                <button
                  onClick={() => handleNavClick('profile-settings')}
                  title="Profile Settings"
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={logout}
                  title="Sign Out"
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Assigned Role Static Badge */}
            <div
              className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border ${roleConfig.badgeBg} ${roleConfig.badgeColor} ${roleConfig.badgeBorder}`}
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate">{currentUser.role}</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
