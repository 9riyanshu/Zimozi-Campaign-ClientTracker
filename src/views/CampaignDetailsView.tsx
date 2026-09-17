import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProgressBar } from '../components/ProgressBar';
import { 
  WorkStatusBadge, 
  ApprovalStatusBadge, 
  CampaignStatusBadge, 
  PriorityBadge,
  DeadlineBadge 
} from '../components/StatusBadge';
import { 
  Briefcase, 
  Building2, 
  Calendar, 
  User, 
  Plus, 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Hourglass,
  Layers,
  History,
  ChevronRight,
  Filter
} from 'lucide-react';
import { WorkStatus, ApprovalStatus } from '../types';

export const CampaignDetailsView: React.FC = () => {
  const { 
    selectedCampaignId, 
    getCampaign, 
    getClient, 
    getTeamMember, 
    getCampaignDeliverables, 
    calculateCampaignProgress, 
    activities, 
    navigateTo, 
    goBack, 
    openModal,
    getDeliverableDeadlineStatus,
    roleConfig
  } = useApp();

  const [workStatusFilter, setWorkStatusFilter] = useState<string>('All');
  const [approvalStatusFilter, setApprovalStatusFilter] = useState<string>('All');

  const campaign = getCampaign(selectedCampaignId);

  if (!campaign) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 font-['Montserrat']">
        <p className="text-sm font-semibold text-slate-700">Campaign not found.</p>
        <button
          onClick={() => navigateTo('campaigns')}
          className="mt-3 text-xs font-bold text-[#118C76] hover:underline"
        >
          Return to Campaigns Directory
        </button>
      </div>
    );
  }

  const client = getClient(campaign.clientId);
  const owner = getTeamMember(campaign.ownerId);
  const progress = calculateCampaignProgress(campaign.id);
  const deliverables = getCampaignDeliverables(campaign.id);

  // Filter deliverables
  const filteredDeliverables = deliverables.filter((d) => {
    const matchesWork = workStatusFilter === 'All' || d.workStatus === workStatusFilter;
    const matchesApproval = approvalStatusFilter === 'All' || d.approvalStatus === approvalStatusFilter;
    return matchesWork && matchesApproval;
  });

  // Filter activities for this campaign
  const campaignActivities = activities.filter(
    (act) => act.campaignId === campaign.id || act.clientId === campaign.clientId
  );

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* Top Back Action Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={goBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200/80 shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Campaigns</span>
        </button>

        <div className="flex items-center gap-2">
          {roleConfig.canCreateDeliverables && (
            <button
              onClick={() => openModal('add-deliverable', { campaignId: campaign.id, clientId: campaign.clientId })}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#16B296] hover:bg-[#118C76] text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Deliverable</span>
            </button>
          )}
        </div>
      </div>

      {/* Campaign Main Header Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {campaign.name}
              </h1>
              <CampaignStatusBadge status={campaign.status} size="md" />
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
              <button
                onClick={() => navigateTo('client-details', { clientId: campaign.clientId })}
                className="flex items-center gap-1 font-semibold text-[#118C76] hover:underline"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{client?.name}</span>
              </button>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                <span>{campaign.type}</span>
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Owner: <strong>{owner?.name}</strong></span>
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{campaign.startDate} to {campaign.endDate}</span>
              </span>
            </div>
          </div>

          {campaign.budget && (
            <div className="px-3.5 py-2 bg-slate-50 rounded-xl border border-slate-200/80 text-right self-start lg:self-auto">
              <p className="text-[10px] uppercase font-bold text-slate-400">Allocated Budget</p>
              <p className="text-sm font-bold text-slate-800">{campaign.budget}</p>
            </div>
          )}
        </div>

        {/* CAMPAIGN PROGRESS SECTION */}
        <div className="pt-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Overall Campaign Progress
            </span>
            <span className="text-sm font-extrabold text-[#118C76]">
              {progress.percentage}%
            </span>
          </div>

          <ProgressBar progress={progress.percentage} size="lg" showLabel={false} />

          {/* Breakdown Summary Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Deliverables</p>
              <p className="text-lg font-extrabold text-slate-900 mt-0.5">{progress.total}</p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Completed</p>
              <p className="text-lg font-extrabold text-emerald-900 mt-0.5">{progress.completed}</p>
            </div>

            <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">In Progress</p>
              <p className="text-lg font-extrabold text-blue-900 mt-0.5">{progress.inProgress}</p>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Pending Approval</p>
              <p className="text-lg font-extrabold text-amber-900 mt-0.5">{progress.pendingApproval}</p>
            </div>

            <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/80 text-center col-span-2 sm:col-span-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Overdue</p>
              <p className="text-lg font-extrabold text-rose-900 mt-0.5">{progress.overdue}</p>
            </div>
          </div>
        </div>
      </div>

      {/* DELIVERABLES & ACTIVITY SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Deliverables Table (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Campaign Deliverables
              </h3>
              <p className="text-xs text-slate-500">
                Track execution status and client review state for each asset.
              </p>
            </div>

            {/* Quick Status Filters */}
            <div className="flex items-center gap-2">
              <select
                value={workStatusFilter}
                onChange={(e) => setWorkStatusFilter(e.target.value)}
                className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none"
              >
                <option value="All">All Work Status</option>
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                value={approvalStatusFilter}
                onChange={(e) => setApprovalStatusFilter(e.target.value)}
                className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none"
              >
                <option value="All">All Approvals</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Approved">Approved</option>
                <option value="Changes Requested">Changes Requested</option>
                <option value="Not Required">Not Required</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                  <th className="py-3 px-4">Deliverable</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Assigned To</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Work Status</th>
                  <th className="py-3 px-3">Approval</th>
                  <th className="py-3 px-3">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {filteredDeliverables.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-400">
                      No deliverables match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredDeliverables.map((deliv) => {
                    const assigned = getTeamMember(deliv.assignedToId);
                    const deadlineStatus = getDeliverableDeadlineStatus(deliv);

                    return (
                      <tr
                        key={deliv.id}
                        onClick={() => navigateTo('deliverable-details', { deliverableId: deliv.id })}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                      >
                        <td className="py-3.5 px-4">
                          <h4 className="font-bold text-slate-900 group-hover:text-[#118C76] transition-colors">
                            {deliv.name}
                          </h4>
                          {deliv.notes && (
                            <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                              {deliv.notes}
                            </p>
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-slate-600 font-medium">
                          {deliv.type}
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1.5 font-medium text-slate-700">
                            {assigned?.avatar && (
                              <img
                                src={assigned.avatar}
                                alt={assigned.name}
                                className="w-4 h-4 rounded-full object-cover"
                              />
                            )}
                            <span>{assigned?.name.split(' ')[0]}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          <DeadlineBadge status={deadlineStatus} dateStr={deliv.dueDate.substring(5)} />
                        </td>

                        <td className="py-3.5 px-3">
                          <WorkStatusBadge status={deliv.workStatus} />
                        </td>

                        <td className="py-3.5 px-3">
                          <ApprovalStatusBadge status={deliv.approvalStatus} />
                        </td>

                        <td className="py-3.5 px-3">
                          <PriorityBadge priority={deliv.priority} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Campaign Activity Timeline (1 col) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" />
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Campaign Activity
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-medium">Real-time</span>
          </div>

          <div className="p-5 flex-1 overflow-y-auto space-y-4">
            {campaignActivities.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                No recent activity recorded for this campaign yet.
              </p>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {campaignActivities.map((act) => (
                  <div key={act.id} className="relative group">
                    <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-[#16B296] ring-4 ring-white" />
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-900">
                        {act.displayDate}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {act.actorName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {act.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
