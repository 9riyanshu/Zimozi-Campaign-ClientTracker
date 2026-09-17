import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  WorkStatusBadge, 
  ApprovalStatusBadge, 
  PriorityBadge, 
  DeadlineBadge 
} from '../components/StatusBadge';
import { 
  Layers, 
  Search, 
  Plus, 
  Filter, 
  X, 
  ChevronRight, 
  Clock, 
  AlertTriangle, 
  Building2, 
  Briefcase 
} from 'lucide-react';
import { WorkStatus, ApprovalStatus, Priority } from '../types';

export const DeliverablesView: React.FC = () => {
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
    getDeliverableDeadlineStatus,
    roleConfig
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [clientFilter, setClientFilter] = useState('All');
  const [campaignFilter, setCampaignFilter] = useState('All');
  const [workStatusFilter, setWorkStatusFilter] = useState<string>('All');
  const [approvalStatusFilter, setApprovalStatusFilter] = useState<string>('All');
  const [assignedFilter, setAssignedFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [deadlineFilter, setDeadlineFilter] = useState<string>('All');

  const filteredDeliverables = deliverables.filter((item) => {
    const client = getClient(item.clientId);
    const camp = getCampaign(item.campaignId);
    const assigned = getTeamMember(item.assignedToId);
    const deadlineStatus = getDeliverableDeadlineStatus(item);

    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (client?.name && client.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (camp?.name && camp.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (assigned?.name && assigned.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesClient = clientFilter === 'All' || item.clientId === clientFilter;
    const matchesCampaign = campaignFilter === 'All' || item.campaignId === campaignFilter;
    const matchesWorkStatus = workStatusFilter === 'All' || item.workStatus === workStatusFilter;
    const matchesApprovalStatus = approvalStatusFilter === 'All' || item.approvalStatus === approvalStatusFilter;
    const matchesAssigned = assignedFilter === 'All' || item.assignedToId === assignedFilter;
    const matchesPriority = priorityFilter === 'All' || item.priority === priorityFilter;

    let matchesDeadline = true;
    if (deadlineFilter === 'Overdue') {
      matchesDeadline = deadlineStatus === 'Overdue';
    } else if (deadlineFilter === 'Due Soon') {
      matchesDeadline = deadlineStatus === 'Due Today' || deadlineStatus === 'Due Soon';
    } else if (deadlineFilter === 'Completed') {
      matchesDeadline = item.workStatus === 'Completed';
    }

    return (
      matchesSearch &&
      matchesClient &&
      matchesCampaign &&
      matchesWorkStatus &&
      matchesApprovalStatus &&
      matchesAssigned &&
      matchesPriority &&
      matchesDeadline
    );
  });

  const clearFilters = () => {
    setSearchQuery('');
    setClientFilter('All');
    setCampaignFilter('All');
    setWorkStatusFilter('All');
    setApprovalStatusFilter('All');
    setAssignedFilter('All');
    setPriorityFilter('All');
    setDeadlineFilter('All');
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    clientFilter !== 'All' ||
    campaignFilter !== 'All' ||
    workStatusFilter !== 'All' ||
    approvalStatusFilter !== 'All' ||
    assignedFilter !== 'All' ||
    priorityFilter !== 'All' ||
    deadlineFilter !== 'All';

  // Available campaigns for chosen client filter
  const selectableCampaigns = clientFilter === 'All'
    ? campaigns
    : campaigns.filter((c) => c.clientId === clientFilter);

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Deliverables</h1>
          <p className="mt-1 text-xs text-slate-500">
            Track all campaign creative, content, SEO, and reporting work across client accounts.
          </p>
        </div>

        {roleConfig.canCreateDeliverables && (
          <button
            onClick={() => openModal('add-deliverable')}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#16B296] hover:bg-[#118C76] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#16B296]/20 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Deliverable</span>
          </button>
        )}
      </div>

      {/* Multi-Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-3">
        {/* Top search & quick deadline presets */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search deliverables by name, keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
              Quick Views:
            </span>
            <button
              onClick={() => setDeadlineFilter(deadlineFilter === 'Overdue' ? 'All' : 'Overdue')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                deadlineFilter === 'Overdue'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
            >
              Overdue
            </button>
            <button
              onClick={() => setApprovalStatusFilter(approvalStatusFilter === 'Pending Review' ? 'All' : 'Pending Review')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                approvalStatusFilter === 'Pending Review'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              Pending Approval
            </button>
            <button
              onClick={() => setWorkStatusFilter(workStatusFilter === 'In Progress' ? 'All' : 'In Progress')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                workStatusFilter === 'In Progress'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
              }`}
            >
              In Progress
            </button>
          </div>
        </div>

        {/* Dropdown Filters Grid */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
          {/* Client Filter */}
          <select
            value={clientFilter}
            onChange={(e) => {
              setClientFilter(e.target.value);
              setCampaignFilter('All');
            }}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none"
          >
            <option value="All">All Clients</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Campaign Filter */}
          <select
            value={campaignFilter}
            onChange={(e) => setCampaignFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none max-w-[180px] truncate"
          >
            <option value="All">All Campaigns</option>
            {selectableCampaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Work Status Filter */}
          <select
            value={workStatusFilter}
            onChange={(e) => setWorkStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none"
          >
            <option value="All">All Work Status</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Approval Status Filter */}
          <select
            value={approvalStatusFilter}
            onChange={(e) => setApprovalStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none"
          >
            <option value="All">All Approval Status</option>
            <option value="Not Required">Not Required</option>
            <option value="Pending Submission">Pending Submission</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Changes Requested">Changes Requested</option>
            <option value="Approved">Approved</option>
          </select>

          {/* Assigned To Filter */}
          <select
            value={assignedFilter}
            onChange={(e) => setAssignedFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none"
          >
            <option value="All">All Team Members</option>
            {teamMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors ml-auto"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Deliverables Global Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                <th className="py-3.5 px-5">Deliverable</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Campaign</th>
                <th className="py-3.5 px-4">Assigned To</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-4">Work Status</th>
                <th className="py-3.5 px-4">Approval</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredDeliverables.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No deliverables match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredDeliverables.map((deliv) => {
                  const client = getClient(deliv.clientId);
                  const camp = getCampaign(deliv.campaignId);
                  const assigned = getTeamMember(deliv.assignedToId);
                  const deadlineStatus = getDeliverableDeadlineStatus(deliv);

                  return (
                    <tr
                      key={deliv.id}
                      onClick={() => navigateTo('deliverable-details', { deliverableId: deliv.id })}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-5">
                        <h4 className="font-bold text-slate-900 group-hover:text-[#118C76] transition-colors">
                          {deliv.name}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {deliv.type}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-700 truncate max-w-[140px]">
                        {client?.name}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-slate-600 truncate max-w-[160px]">
                        {camp?.name}
                      </td>

                      <td className="py-3.5 px-4">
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

                      <td className="py-3.5 px-4">
                        <DeadlineBadge status={deadlineStatus} dateStr={deliv.dueDate} />
                      </td>

                      <td className="py-3.5 px-4">
                        <WorkStatusBadge status={deliv.workStatus} />
                      </td>

                      <td className="py-3.5 px-4">
                        <ApprovalStatusBadge status={deliv.approvalStatus} />
                      </td>

                      <td className="py-3.5 px-4">
                        <PriorityBadge priority={deliv.priority} />
                      </td>

                      <td className="py-3.5 px-4 text-right">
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
