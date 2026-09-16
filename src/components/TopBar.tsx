import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Menu, 
  Search, 
  Plus, 
  ChevronRight, 
  Calendar, 
  Bell, 
  AlertCircle,
  Briefcase,
  Layers,
  Building2,
  X,
  Sparkles
} from 'lucide-react';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const { 
    currentView, 
    currentUser,
    roleConfig,
    selectedClientId, 
    selectedCampaignId, 
    selectedDeliverableId,
    getClient, 
    getCampaign, 
    getDeliverable, 
    navigateTo,
    clients,
    campaigns,
    deliverables,
    dashboardMetrics,
    openModal
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close search/notif when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter items matching search query
  const filteredClients = searchQuery.trim() 
    ? clients.filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 3) 
    : [];

  const filteredCampaigns = searchQuery.trim() 
    ? campaigns.filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 4) 
    : [];

  const filteredDeliverables = searchQuery.trim() 
    ? deliverables.filter((d) => d.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5) 
    : [];

  const hasSearchResults = 
    filteredClients.length > 0 || filteredCampaigns.length > 0 || filteredDeliverables.length > 0;

  // Breadcrumbs generator
  const currentClient = selectedClientId ? getClient(selectedClientId) : undefined;
  const currentCampaign = selectedCampaignId ? getCampaign(selectedCampaignId) : undefined;
  const currentDeliverable = selectedDeliverableId ? getDeliverable(selectedDeliverableId) : undefined;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg lg:hidden focus:outline-none"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Dynamic Breadcrumb Hierarchy */}
        <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-500 truncate font-['Montserrat']">
          <button
            onClick={() => navigateTo('dashboard')}
            className="hover:text-slate-900 transition-colors shrink-0"
          >
            Dashboard
          </button>

          {currentView === 'clients' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate">Clients</span>
            </>
          )}

          {currentView === 'client-details' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <button
                onClick={() => navigateTo('clients')}
                className="hover:text-slate-900 transition-colors shrink-0"
              >
                Clients
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate">
                {currentClient?.name || 'Client Details'}
              </span>
            </>
          )}

          {currentView === 'campaigns' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate">Campaigns</span>
            </>
          )}

          {currentView === 'campaign-details' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <button
                onClick={() => navigateTo('campaigns')}
                className="hover:text-slate-900 transition-colors shrink-0"
              >
                Campaigns
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate">
                {currentCampaign?.name || 'Campaign Details'}
              </span>
            </>
          )}

          {currentView === 'deliverables' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate">Deliverables</span>
            </>
          )}

          {currentView === 'deliverable-details' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <button
                onClick={() => navigateTo('deliverables')}
                className="hover:text-slate-900 transition-colors shrink-0"
              >
                Deliverables
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate">
                {currentDeliverable?.name || 'Deliverable Details'}
              </span>
            </>
          )}

          {currentView === 'approvals' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate">Client Approvals</span>
            </>
          )}

          {currentView === 'team' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate">Agency Team</span>
            </>
          )}

          {currentView === 'profile-settings' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate">Profile Settings</span>
            </>
          )}
        </nav>

        {/* Role Portal Badge */}
        <div className="hidden lg:flex items-center gap-1.5 ml-2">
          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${roleConfig.badgeBg} ${roleConfig.badgeColor} ${roleConfig.badgeBorder}`}>
            <Sparkles className="w-3 h-3" />
            {roleConfig.portalName}
          </span>
        </div>
      </div>

      {/* Right: Search, Date, Notifications, Quick Actions */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Search Bar with Quick Jump */}
        <div ref={searchRef} className="relative hidden md:block w-56 lg:w-72">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search clients, campaigns, deliverables..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              className="w-full pl-9 pr-8 py-1.5 bg-slate-100/80 hover:bg-slate-100 focus:bg-white text-xs text-slate-800 placeholder-slate-400 rounded-lg border border-transparent focus:border-[#16B296] focus:outline-none transition-all font-['Montserrat']"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Dropdown Results */}
          {isSearchOpen && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 py-2 max-h-96 overflow-y-auto font-['Montserrat']">
              {!hasSearchResults ? (
                <div className="px-4 py-3 text-xs text-slate-500 text-center">
                  No matching clients, campaigns, or deliverables found.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredClients.length > 0 && (
                    <div className="p-2">
                      <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Clients
                      </div>
                      {filteredClients.map((client) => (
                        <button
                          key={client.id}
                          onClick={() => {
                            navigateTo('client-details', { clientId: client.id });
                            setIsSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-[#16B296]/10 text-slate-800 transition-colors"
                        >
                          <Building2 className="w-3.5 h-3.5 text-[#16B296]" />
                          <span className="font-medium truncate">{client.name}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {filteredCampaigns.length > 0 && (
                    <div className="p-2">
                      <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Campaigns
                      </div>
                      {filteredCampaigns.map((camp) => (
                        <button
                          key={camp.id}
                          onClick={() => {
                            navigateTo('campaign-details', { campaignId: camp.id });
                            setIsSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-[#16B296]/10 text-slate-800 transition-colors"
                        >
                          <Briefcase className="w-3.5 h-3.5 text-[#16B296]" />
                          <span className="font-medium truncate">{camp.name}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {filteredDeliverables.length > 0 && (
                    <div className="p-2">
                      <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Deliverables
                      </div>
                      {filteredDeliverables.map((deliv) => (
                        <button
                          key={deliv.id}
                          onClick={() => {
                            navigateTo('deliverable-details', { deliverableId: deliv.id });
                            setIsSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-[#16B296]/10 text-slate-800 transition-colors"
                        >
                          <Layers className="w-3.5 h-3.5 text-[#16B296]" />
                          <div className="min-w-0 flex-1">
                            <span className="font-medium truncate block">{deliv.name}</span>
                            <span className="text-[10px] text-slate-400">{deliv.dueDate}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Date Indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100/70 rounded-lg text-xs font-medium text-slate-600 font-['Montserrat']">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <span>Wed, 16 Sep 2026</span>
        </div>

        {/* Profile Avatar Shortcut */}
        <button
          onClick={() => navigateTo('profile-settings')}
          className="relative p-0.5 rounded-full hover:ring-2 hover:ring-[#16B296]/50 transition-all cursor-pointer"
          title="Profile Settings"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200"
          />
        </button>
      </div>
    </header>
  );
};
