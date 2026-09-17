import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProgressBar } from '../components/ProgressBar';
import { 
  CampaignStatusBadge, 
  WorkStatusBadge, 
  ApprovalStatusBadge,
  PriorityBadge,
  DeadlineBadge
} from '../components/StatusBadge';
import { 
  Building2, 
  ArrowLeft, 
  Mail, 
  Phone, 
  User, 
  Briefcase, 
  Layers, 
  Stamp, 
  AlertTriangle, 
  Plus, 
  ChevronRight,
  ExternalLink
} from 'lucide-react';

export const ClientDetailsView: React.FC = () => {
  const { 
    selectedClientId, 
    getClient, 
    getClientCampaigns, 
    getClientDeliverables, 
    getTeamMember, 
    calculateCampaignProgress, 
    calculateClientMetrics, 
    navigateTo, 
    goBack,
    openModal,
    getDeliverableDeadlineStatus,
    roleConfig
  } = useApp();

  const [activeTab, setActiveTab] = useState<'campaigns' | 'deliverables'>('campaigns');

  const client = getClient(selectedClientId);
  if (!client) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 font-['Montserrat']">
        <p className="text-sm font-semibold text-slate-700">Client not found.</p>
        <button
          onClick={() => navigateTo('clients')}
          className="mt-3 text-xs font-bold text-[#118C76] hover:underline"
        >
          Return to Clients Directory
        </button>
      </div>
    );
  }

  const manager = getTeamMember(client.accountManagerId);
  const metrics = calculateClientMetrics(client.id);
  const clientCampaigns = getClientCampaigns(client.id);
  const clientDeliverables = getClientDeliverables(client.id);

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={goBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200/80 shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Clients</span>
        </button>

        <div className="flex items-center gap-2">
          {roleConfig.canManageCampaigns && (
            <button
              onClick={() => openModal('add-campaign', { clientId: client.id })}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Campaign</span>
            </button>
          )}
          {roleConfig.canCreateDeliverables && (
            <button
              onClick={() => openModal('add-deliverable', { clientId: client.id })}
              className="flex items-center gap-1 px-3 py-1.5 bg-[#16B296] hover:bg-[#118C76] text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Deliverable</span>
            </button>
          )}
        </div>
      </div>

      {/* Client Profile Header Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#16B296]/10 text-[#118C76] flex items-center justify-center font-bold text-lg border border-[#16B296]/30 shrink-0">
              {client.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  {client.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#16B296]/10 text-[#118C76] border border-[#16B296]/20">
                  {client.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {client.industry} • Account Manager: <span className="font-semibold text-slate-700">{manager?.name}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Contact: <strong>{client.contactPerson}</strong></span>
            </div>
            <span className="text-slate-300">•</span>
            <div className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <a href={`mailto:${client.email}`} className="text-[#118C76] hover:underline font-medium">
                {client.email}
              </a>
            </div>
            <span className="text-slate-300">•</span>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{client.phone}</span>
            </div>
          </div>
        </div>

        {/* Client KPI Metrics Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Campaigns</p>
            <p className="text-xl font-extrabold text-slate-900 mt-1">{metrics.activeCampaignsCount}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Pending Approvals</p>
            <p className="text-xl font-extrabold text-amber-900 mt-1">{metrics.pendingApprovalsCount}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/80">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Overdue Deliverables</p>
            <p className="text-xl font-extrabold text-rose-900 mt-1">{metrics.overdueCount}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Deliverables</p>
            <p className="text-xl font-extrabold text-slate-900 mt-1">{clientDeliverables.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs: Campaigns & Deliverables */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('campaigns')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'campaigns'
              ? 'bg-[#16B296] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Campaigns ({clientCampaigns.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('deliverables')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'deliverables'
              ? 'bg-[#16B296] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Deliverables ({clientDeliverables.length})</span>
        </button>
      </div>

      {/* Tab 1: Campaigns Table */}
      {activeTab === 'campaigns' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                  <th className="py-3.5 px-5">Campaign</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 min-w-[160px]">Progress</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Timeline</th>
                  <th className="py-3.5 px-4 text-center">Pending Approvals</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {clientCampaigns.map((camp) => {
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

                      <td className="py-4 px-4 font-medium text-slate-600">
                        {camp.type}
                      </td>

                      <td className="py-4 px-4">
                        <ProgressBar progress={progress.percentage} size="sm" />
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {progress.completed} of {progress.total} completed
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <CampaignStatusBadge status={camp.status} />
                      </td>

                      <td className="py-4 px-4 text-slate-600">
                        <span className="font-medium text-slate-700">{camp.startDate.substring(5)}</span>
                        <span className="mx-1 text-slate-400">→</span>
                        <span className="font-medium text-slate-700">{camp.endDate.substring(5)}</span>
                      </td>

                      <td className="py-4 px-4 text-center">
                        {progress.pendingApproval > 0 ? (
                          <span className="inline-flex items-center gap-1 font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md text-[11px]">
                            {progress.pendingApproval}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-medium">0</span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#118C76] group-hover:underline">
                          <span>View Campaign</span>
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: All Client Deliverables Table */}
      {activeTab === 'deliverables' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                  <th className="py-3.5 px-5">Deliverable</th>
                  <th className="py-3.5 px-4">Campaign</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Assigned To</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Work Status</th>
                  <th className="py-3.5 px-4">Approval</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {clientDeliverables.map((deliv) => {
                  const camp = clientCampaigns.find((c) => c.id === deliv.campaignId);
                  const assigned = getTeamMember(deliv.assignedToId);
                  const deadlineStatus = getDeliverableDeadlineStatus(deliv);

                  return (
                    <tr
                      key={deliv.id}
                      onClick={() => navigateTo('deliverable-details', { deliverableId: deliv.id })}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-5 font-bold text-slate-900 group-hover:text-[#118C76]">
                        {deliv.name}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {camp?.name}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {deliv.type}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-slate-700">
                        {assigned?.name.split(' ')[0]}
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

                      <td className="py-3.5 px-4 text-right">
                        <span className="text-xs font-semibold text-[#118C76] group-hover:underline">
                          Details
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
