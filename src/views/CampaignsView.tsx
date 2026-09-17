import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProgressBar } from '../components/ProgressBar';
import { CampaignStatusBadge } from '../components/StatusBadge';
import { 
  Briefcase, 
  Search, 
  Plus, 
  Filter, 
  ChevronRight, 
  Building2,
  Calendar,
  Layers,
  X
} from 'lucide-react';
import { CampaignStatus, CampaignType } from '../types';

export const CampaignsView: React.FC = () => {
  const { 
    campaigns, 
    clients, 
    teamMembers, 
    navigateTo, 
    getClient, 
    getTeamMember, 
    calculateCampaignProgress,
    openModal,
    roleConfig
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [clientFilter, setClientFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [ownerFilter, setOwnerFilter] = useState<string>('All');

  const filteredCampaigns = campaigns.filter((camp) => {
    const client = getClient(camp.clientId);
    const owner = getTeamMember(camp.ownerId);

    const matchesSearch = 
      camp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (client?.name && client.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (owner?.name && owner.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesClient = clientFilter === 'All' || camp.clientId === clientFilter;
    const matchesStatus = statusFilter === 'All' || camp.status === statusFilter;
    const matchesType = typeFilter === 'All' || camp.type === typeFilter;
    const matchesOwner = ownerFilter === 'All' || camp.ownerId === ownerFilter;

    return matchesSearch && matchesClient && matchesStatus && matchesType && matchesOwner;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setClientFilter('All');
    setStatusFilter('All');
    setTypeFilter('All');
    setOwnerFilter('All');
  };

  const hasActiveFilters = 
    searchQuery !== '' || clientFilter !== 'All' || statusFilter !== 'All' || typeFilter !== 'All' || ownerFilter !== 'All';

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Campaigns</h1>
          <p className="mt-1 text-xs text-slate-500">
            Track campaign progress, deliverable completion, and timelines across all clients.
          </p>
        </div>

        {roleConfig.canManageCampaigns && (
          <button
            onClick={() => openModal('add-campaign')}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#16B296] hover:bg-[#118C76] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#16B296]/20 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Campaign</span>
          </button>
        )}
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search campaigns by name, client, owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            {/* Filter by Client */}
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30"
            >
              <option value="All">All Clients</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Filter by Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
              <option value="Not Started">Not Started</option>
            </select>

            {/* Filter by Campaign Type */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30"
            >
              <option value="All">All Types</option>
              <option value="Social Media">Social Media</option>
              <option value="SEO">SEO</option>
              <option value="Content">Content</option>
              <option value="Paid Ads">Paid Ads</option>
              <option value="Brand Campaign">Brand Campaign</option>
              <option value="Website Conversion">Website Conversion</option>
              <option value="Product Launch">Product Launch</option>
            </select>

            {/* Filter by Owner */}
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30"
            >
              <option value="All">All Owners</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                <th className="py-3.5 px-5">Campaign</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Owner</th>
                <th className="py-3.5 px-4 min-w-[160px]">Progress</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Start Date</th>
                <th className="py-3.5 px-4">End Date</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No campaigns found matching your current filter selections.
                  </td>
                </tr>
              ) : (
                filteredCampaigns.map((camp) => {
                  const client = getClient(camp.clientId);
                  const owner = getTeamMember(camp.ownerId);
                  const progress = calculateCampaignProgress(camp.id);

                  return (
                    <tr
                      key={camp.id}
                      onClick={() => navigateTo('campaign-details', { campaignId: camp.id })}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="py-4 px-5">
                        <h4 className="font-bold text-slate-900 group-hover:text-[#118C76] transition-colors">
                          {camp.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {camp.description || 'Campaign operations'}
                        </p>
                      </td>

                      <td className="py-4 px-4 font-semibold text-slate-700">
                        {client?.name}
                      </td>

                      <td className="py-4 px-4 font-medium text-slate-600">
                        {camp.type}
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5 font-medium text-slate-700">
                          {owner?.avatar && (
                            <img
                              src={owner.avatar}
                              alt={owner.name}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                          )}
                          <span>{owner?.name.split(' ')[0]}</span>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <ProgressBar progress={progress.percentage} size="sm" />
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {progress.completed} of {progress.total} deliverables done
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <CampaignStatusBadge status={camp.status} />
                      </td>

                      <td className="py-4 px-4 text-slate-600 font-medium">
                        {camp.startDate}
                      </td>

                      <td className="py-4 px-4 text-slate-600 font-medium">
                        {camp.endDate}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#118C76] group-hover:underline">
                          <span>Details</span>
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
