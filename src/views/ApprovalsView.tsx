import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ApprovalStatusBadge, PriorityBadge } from '../components/StatusBadge';
import { 
  Stamp, 
  Hourglass, 
  AlertCircle, 
  CheckCircle2, 
  Search, 
  Filter, 
  ChevronRight, 
  Check, 
  RotateCcw,
  Building2,
  Briefcase,
  Clock
} from 'lucide-react';
import { ApprovalStatus } from '../types';

export const ApprovalsView: React.FC = () => {
  const { 
    deliverables, 
    clients, 
    campaigns, 
    teamMembers, 
    navigateTo, 
    getClient, 
    getCampaign, 
    getTeamMember, 
    openModal,
    updateDeliverableApprovalStatus,
    roleConfig
  } = useApp();

  const [activeTab, setActiveTab] = useState<'pending' | 'changes' | 'approved' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [clientFilter, setClientFilter] = useState('All');

  // Approvals subsets
  const pendingApprovals = deliverables.filter((d) => d.approvalStatus === 'Pending Review');
  const changesRequested = deliverables.filter((d) => d.approvalStatus === 'Changes Requested');
  const approvedItems = deliverables.filter((d) => d.approvalStatus === 'Approved');

  // Filtered deliverables according to tab & search
  const getTabFilteredItems = () => {
    switch (activeTab) {
      case 'pending':
        return pendingApprovals;
      case 'changes':
        return changesRequested;
      case 'approved':
        return approvedItems;
      case 'all':
      default:
        return deliverables.filter((d) => d.approvalStatus !== 'Not Required');
    }
  };

  const filteredItems = getTabFilteredItems().filter((item) => {
    const client = getClient(item.clientId);
    const camp = getCampaign(item.campaignId);
    const assigned = getTeamMember(item.assignedToId);

    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (client?.name && client.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (camp?.name && camp.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (assigned?.name && assigned.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesClient = clientFilter === 'All' || item.clientId === clientFilter;

    return matchesSearch && matchesClient;
  });

  // Calculate days waiting helper
  const calculateDaysWaiting = (submittedDate?: string) => {
    if (!submittedDate) return 1;
    const submitted = new Date(submittedDate).getTime();
    const today = new Date('2026-09-16').getTime();
    const days = Math.max(1, Math.ceil((today - submitted) / (1000 * 60 * 60 * 24)));
    return days;
  };

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Client Approvals</h1>
          <p className="mt-1 text-xs text-slate-500">
            Track deliverables currently submitted and waiting for client feedback or sign-off.
          </p>
        </div>
      </div>

      {/* Summary KPI Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div 
          onClick={() => setActiveTab('pending')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            activeTab === 'pending'
              ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/50 shadow-sm'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Pending Review
              </p>
              <p className="text-3xl font-extrabold text-amber-950 mt-1">
                {pendingApprovals.length}
              </p>
              <p className="text-[11px] text-amber-700 mt-1">
                Awaiting client sign-off
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-100 text-amber-700">
              <Hourglass className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('changes')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            activeTab === 'changes'
              ? 'bg-rose-50/80 border-rose-300 ring-2 ring-rose-400/50 shadow-sm'
              : 'bg-white border-slate-200 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-800">
                Changes Requested
              </p>
              <p className="text-3xl font-extrabold text-rose-950 mt-1">
                {changesRequested.length}
              </p>
              <p className="text-[11px] text-rose-700 mt-1">
                Revisions in progress
              </p>
            </div>
            <div className="p-3 rounded-xl bg-rose-100 text-rose-700">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('approved')}
          className={`p-5 rounded-2xl border transition-all cursor-pointer ${
            activeTab === 'approved'
              ? 'bg-[#16B296]/10 border-[#16B296] ring-2 ring-[#16B296]/30 shadow-sm'
              : 'bg-white border-slate-200 hover:border-[#16B296]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#118C76]">
                Approved This Month
              </p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">
                {approvedItems.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Ready for campaign launch
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#16B296]/10 text-[#16B296]">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'pending'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Pending Review ({pendingApprovals.length})
          </button>

          <button
            onClick={() => setActiveTab('changes')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'changes'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Changes Requested ({changesRequested.length})
          </button>

          <button
            onClick={() => setActiveTab('approved')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'approved'
                ? 'bg-[#16B296] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Approved ({approvedItems.length})
          </button>

          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Submissions
          </button>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative w-full md:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search approval items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30"
            />
          </div>

          <select
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none shrink-0"
          >
            <option value="All">All Clients</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Approvals Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                <th className="py-3.5 px-5">Deliverable</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Campaign</th>
                <th className="py-3.5 px-4">Submitted</th>
                <th className="py-3.5 px-4">Assigned To</th>
                <th className="py-3.5 px-4">Approval Status</th>
                <th className="py-3.5 px-4">Waiting</th>
                <th className="py-3.5 px-4 text-right">Quick Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No approval items matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const client = getClient(item.clientId);
                  const camp = getCampaign(item.campaignId);
                  const assigned = getTeamMember(item.assignedToId);
                  const daysWaiting = calculateDaysWaiting(item.submittedDate);

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      <td 
                        onClick={() => navigateTo('deliverable-details', { deliverableId: item.id })}
                        className="py-4 px-5 cursor-pointer font-bold text-slate-900 group-hover:text-[#118C76]"
                      >
                        <div>{item.name}</div>
                        {item.clientFeedback && (
                          <p className="text-[10px] text-rose-600 mt-0.5 italic line-clamp-1">
                            Feedback: "{item.clientFeedback}"
                          </p>
                        )}
                      </td>

                      <td 
                        onClick={() => navigateTo('client-details', { clientId: item.clientId })}
                        className="py-4 px-4 cursor-pointer font-semibold text-slate-700 hover:text-[#118C76]"
                      >
                        {client?.name}
                      </td>

                      <td 
                        onClick={() => navigateTo('campaign-details', { campaignId: item.campaignId })}
                        className="py-4 px-4 cursor-pointer font-medium text-slate-600 hover:text-[#118C76]"
                      >
                        {camp?.name}
                      </td>

                      <td className="py-4 px-4 text-slate-500 font-medium">
                        {item.submittedDate ? item.submittedDate.substring(5) : '14 Sep'}
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5 font-medium text-slate-700">
                          {assigned?.avatar && (
                            <img
                              src={assigned.avatar}
                              alt={assigned.name}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                          )}
                          <span>{assigned?.name.split(' ')[0]}</span>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <ApprovalStatusBadge status={item.approvalStatus} daysWaiting={daysWaiting} />
                      </td>

                      <td className="py-4 px-4 font-semibold text-slate-600">
                        {daysWaiting} {daysWaiting === 1 ? 'day' : 'days'}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {roleConfig.canClientSignOff && item.approvalStatus !== 'Approved' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openModal('change-approval', {
                                  deliverableId: item.id,
                                  targetStatus: 'Approved',
                                });
                              }}
                              title="Approve deliverable"
                              className="p-1.5 rounded-lg bg-[#16B296]/10 text-[#118C76] hover:bg-[#16B296] hover:text-white transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {roleConfig.canClientSignOff && item.approvalStatus !== 'Changes Requested' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openModal('change-approval', {
                                  deliverableId: item.id,
                                  targetStatus: 'Changes Requested',
                                });
                              }}
                              title="Request changes"
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => navigateTo('deliverable-details', { deliverableId: item.id })}
                            className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            Details
                          </button>
                        </div>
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
