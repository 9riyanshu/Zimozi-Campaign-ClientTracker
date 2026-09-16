import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KpiCard } from '../components/KpiCard';
import { ProgressBar } from '../components/ProgressBar';
import { 
  WorkStatusBadge, 
  ApprovalStatusBadge, 
  CampaignStatusBadge, 
  DeadlineBadge, 
  PriorityBadge 
} from '../components/StatusBadge';
import { 
  Building2, 
  Briefcase, 
  Stamp, 
  AlertTriangle, 
  Clock, 
  ArrowUpRight, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight,
  Filter, 
  Calendar, 
  Sparkles,
  ShieldCheck,
  Palette,
  FileText,
  Video,
  TrendingUp,
  Search,
  Award
} from 'lucide-react';
import { Deliverable } from '../types';

export const DashboardView: React.FC = () => {
  const { 
    currentUser, 
    roleConfig,
    dashboardMetrics, 
    clients, 
    campaigns, 
    deliverables, 
    navigateTo, 
    getClient, 
    getCampaign,
    getTeamMember, 
    calculateCampaignProgress,
    getDeliverableDeadlineStatus,
    openModal
  } = useApp();

  const [attentionTab, setAttentionTab] = useState<'all' | 'overdue' | 'pending' | 'changes' | 'dueSoon'>('all');

  // Role-specific deliverables filtering
  const roleFilteredDeliverables = deliverables.filter((d) => {
    if (roleConfig.role === 'Designer') {
      return d.type === 'Creative' || d.type === 'Landing Page' || d.type === 'Social Media';
    }
    if (roleConfig.role === 'Content Specialist') {
      return d.type === 'Blog' || d.type === 'Content' || d.type === 'Social Media';
    }
    if (roleConfig.role === 'Video Specialist') {
      return d.type === 'Video' || d.type === 'Creative';
    }
    if (roleConfig.role === 'SEO Specialist') {
      return d.type === 'SEO' || d.type === 'Report' || d.type === 'Blog';
    }
    if (roleConfig.role === 'Performance Marketer') {
      return d.type === 'Advertisement' || d.type === 'Report' || d.type === 'Landing Page';
    }
    return true;
  });

  // Filtered lists for Needs Attention
  const overdueDeliverables = deliverables.filter((d) => {
    if (d.workStatus === 'Completed') return false;
    return new Date(d.dueDate) < new Date('2026-09-16');
  });

  const pendingApprovalDeliverables = deliverables.filter(
    (d) => d.approvalStatus === 'Pending Review'
  );

  const changesRequestedDeliverables = deliverables.filter(
    (d) => d.approvalStatus === 'Changes Requested'
  );

  const dueThisWeekDeliverables = deliverables.filter((d) => {
    if (d.workStatus === 'Completed') return false;
    const due = new Date(d.dueDate).getTime();
    const today = new Date('2026-09-16').getTime();
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  });

  // Calculate items to show in Needs Attention based on selected tab
  const getAttentionItems = () => {
    switch (attentionTab) {
      case 'overdue':
        return overdueDeliverables;
      case 'pending':
        return pendingApprovalDeliverables;
      case 'changes':
        return changesRequestedDeliverables;
      case 'dueSoon':
        return dueThisWeekDeliverables;
      case 'all':
      default:
        const combined = [
          ...overdueDeliverables,
          ...changesRequestedDeliverables,
          ...pendingApprovalDeliverables,
        ];
        return Array.from(new Set(combined.map((d) => d.id)))
          .map((id) => deliverables.find((d) => d.id === id)!)
          .filter(Boolean);
    }
  };

  const attentionItems = getAttentionItems();

  const upcomingDeadlines = deliverables
    .filter((d) => d.workStatus !== 'Completed')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 6);

  // Role-customized KPI calculation
  const getRoleKpis = () => {
    switch (currentUser.role) {
      case 'Designer':
        return [
          {
            title: 'Design Deliverables',
            value: roleFilteredDeliverables.length,
            icon: Palette,
            subtitle: 'Visual assets in scope',
            accentColor: 'brand' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'Drafts In Progress',
            value: roleFilteredDeliverables.filter(d => d.workStatus === 'In Progress').length,
            icon: Clock,
            subtitle: 'Currently working on',
            accentColor: 'blue' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'Changes Requested',
            value: roleFilteredDeliverables.filter(d => d.approvalStatus === 'Changes Requested').length,
            icon: AlertTriangle,
            subtitle: 'Art feedback received',
            badge: { text: 'Needs revision', variant: 'danger' as const },
            accentColor: 'rose' as const,
            onClick: () => setAttentionTab('changes'),
          },
          {
            title: 'Pending Sign-Off',
            value: roleFilteredDeliverables.filter(d => d.approvalStatus === 'Pending Review').length,
            icon: Stamp,
            subtitle: 'Submitted for review',
            accentColor: 'amber' as const,
            onClick: () => navigateTo('approvals'),
          },
          {
            title: 'Visuals Due Soon',
            value: roleFilteredDeliverables.filter(d => d.workStatus !== 'Completed').length,
            icon: Calendar,
            subtitle: 'Upcoming deadlines',
            accentColor: 'slate' as const,
            onClick: () => setAttentionTab('dueSoon'),
          },
        ];

      case 'Content Specialist':
        return [
          {
            title: 'Content Queue',
            value: roleFilteredDeliverables.length,
            icon: FileText,
            subtitle: 'Blogs, copy & media',
            accentColor: 'brand' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'Drafting In Progress',
            value: roleFilteredDeliverables.filter(d => d.workStatus === 'In Progress').length,
            icon: Clock,
            subtitle: 'Articles & scripts',
            accentColor: 'blue' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'Editorial Revisions',
            value: roleFilteredDeliverables.filter(d => d.approvalStatus === 'Changes Requested').length,
            icon: AlertTriangle,
            subtitle: 'Client copy edits',
            badge: { text: 'Revisions', variant: 'danger' as const },
            accentColor: 'rose' as const,
            onClick: () => setAttentionTab('changes'),
          },
          {
            title: 'Under Review',
            value: roleFilteredDeliverables.filter(d => d.approvalStatus === 'Pending Review').length,
            icon: Stamp,
            subtitle: 'Awaiting client nod',
            accentColor: 'amber' as const,
            onClick: () => navigateTo('approvals'),
          },
          {
            title: 'Campaign Sprints',
            value: campaigns.length,
            icon: Briefcase,
            subtitle: 'Content-active campaigns',
            accentColor: 'slate' as const,
            onClick: () => navigateTo('campaigns'),
          },
        ];

      case 'Creative Director':
        return [
          {
            title: 'Creative Approvals',
            value: dashboardMetrics.pendingApprovalsCount,
            icon: Stamp,
            subtitle: 'Ready for director review',
            badge: { text: 'Action required', variant: 'warning' as const },
            accentColor: 'amber' as const,
            onClick: () => navigateTo('approvals'),
          },
          {
            title: 'Brand Campaigns',
            value: dashboardMetrics.activeCampaignsCount,
            icon: Briefcase,
            subtitle: 'Active brand journeys',
            accentColor: 'brand' as const,
            onClick: () => navigateTo('campaigns'),
          },
          {
            title: 'Revisions In Flight',
            value: dashboardMetrics.changesRequestedCount,
            icon: AlertTriangle,
            subtitle: 'Art feedback in progress',
            accentColor: 'rose' as const,
            onClick: () => setAttentionTab('changes'),
          },
          {
            title: 'Total Deliverables',
            value: deliverables.length,
            icon: Sparkles,
            subtitle: 'Multi-channel assets',
            accentColor: 'blue' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'Client Portfolios',
            value: dashboardMetrics.activeClientsCount,
            icon: Building2,
            subtitle: 'Accounts under management',
            accentColor: 'slate' as const,
            onClick: () => navigateTo('clients'),
          },
        ];

      case 'Video Specialist':
        return [
          {
            title: 'Video Productions',
            value: roleFilteredDeliverables.length,
            icon: Video,
            subtitle: 'Reels, cuts & motions',
            accentColor: 'brand' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'In Production',
            value: roleFilteredDeliverables.filter(d => d.workStatus === 'In Progress').length,
            icon: Clock,
            subtitle: 'Editing & rendering',
            accentColor: 'blue' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'Cuts Under Review',
            value: roleFilteredDeliverables.filter(d => d.approvalStatus === 'Pending Review').length,
            icon: Stamp,
            subtitle: 'Awaiting client playback',
            accentColor: 'amber' as const,
            onClick: () => navigateTo('approvals'),
          },
          {
            title: 'Video Revisions',
            value: roleFilteredDeliverables.filter(d => d.approvalStatus === 'Changes Requested').length,
            icon: AlertTriangle,
            subtitle: 'Cut change notes',
            badge: { text: 'Re-edit', variant: 'danger' as const },
            accentColor: 'rose' as const,
            onClick: () => setAttentionTab('changes'),
          },
          {
            title: 'Active Campaigns',
            value: campaigns.length,
            icon: Briefcase,
            subtitle: 'Video pipelines',
            accentColor: 'slate' as const,
            onClick: () => navigateTo('campaigns'),
          },
        ];

      case 'Performance Marketer':
        return [
          {
            title: 'Ad Deliverables',
            value: roleFilteredDeliverables.length,
            icon: TrendingUp,
            subtitle: 'PPC, Social & Reports',
            accentColor: 'brand' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'Active Sprints',
            value: dashboardMetrics.activeCampaignsCount,
            icon: Briefcase,
            subtitle: 'Live ad campaigns',
            accentColor: 'blue' as const,
            onClick: () => navigateTo('campaigns'),
          },
          {
            title: 'Client Sign-offs',
            value: dashboardMetrics.pendingApprovalsCount,
            icon: Stamp,
            subtitle: 'Budget & creative reviews',
            accentColor: 'amber' as const,
            onClick: () => navigateTo('approvals'),
          },
          {
            title: 'Overdue Milestones',
            value: dashboardMetrics.overdueCount,
            icon: AlertTriangle,
            subtitle: 'Target date breaches',
            badge: dashboardMetrics.overdueCount > 0 ? { text: 'Attention', variant: 'danger' as const } : undefined,
            accentColor: 'rose' as const,
            onClick: () => setAttentionTab('overdue'),
          },
          {
            title: 'Client Retainers',
            value: dashboardMetrics.activeClientsCount,
            icon: Building2,
            subtitle: 'Growth accounts',
            accentColor: 'slate' as const,
            onClick: () => navigateTo('clients'),
          },
        ];

      case 'SEO Specialist':
        return [
          {
            title: 'SEO Tasks',
            value: roleFilteredDeliverables.length,
            icon: Search,
            subtitle: 'Audits & keyword logs',
            accentColor: 'brand' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'In Progress Audits',
            value: roleFilteredDeliverables.filter(d => d.workStatus === 'In Progress').length,
            icon: Clock,
            subtitle: 'Technical SEO tasks',
            accentColor: 'blue' as const,
            onClick: () => navigateTo('deliverables'),
          },
          {
            title: 'Reports for Sign-off',
            value: roleFilteredDeliverables.filter(d => d.approvalStatus === 'Pending Review').length,
            icon: Stamp,
            subtitle: 'Monthly rank decks',
            accentColor: 'amber' as const,
            onClick: () => navigateTo('approvals'),
          },
          {
            title: 'Active Campaigns',
            value: campaigns.length,
            icon: Briefcase,
            subtitle: 'Organic search sprints',
            accentColor: 'slate' as const,
            onClick: () => navigateTo('campaigns'),
          },
          {
            title: 'SLA Deadlines',
            value: dashboardMetrics.dueThisWeekCount,
            icon: Calendar,
            subtitle: 'Next 7 days due',
            accentColor: 'slate' as const,
            onClick: () => setAttentionTab('dueSoon'),
          },
        ];

      case 'Client Partner':
        return [
          {
            title: 'Managed Clients',
            value: dashboardMetrics.activeClientsCount,
            icon: Building2,
            subtitle: 'Key strategic partners',
            accentColor: 'brand' as const,
            onClick: () => navigateTo('clients'),
          },
          {
            title: 'Executive Sign-Offs',
            value: dashboardMetrics.pendingApprovalsCount,
            icon: Stamp,
            subtitle: 'Awaiting stakeholder decision',
            badge: { text: 'High Priority', variant: 'warning' as const },
            accentColor: 'amber' as const,
            onClick: () => navigateTo('approvals'),
          },
          {
            title: 'Active Campaigns',
            value: dashboardMetrics.activeCampaignsCount,
            icon: Briefcase,
            subtitle: 'Client programs running',
            accentColor: 'blue' as const,
            onClick: () => navigateTo('campaigns'),
          },
          {
            title: 'SLA Watchlist',
            value: dashboardMetrics.overdueCount,
            icon: AlertTriangle,
            subtitle: 'Overdue deliverable alerts',
            badge: dashboardMetrics.overdueCount > 0 ? { text: 'Review', variant: 'danger' as const } : undefined,
            accentColor: 'rose' as const,
            onClick: () => setAttentionTab('overdue'),
          },
          {
            title: 'Total Deliverables',
            value: deliverables.length,
            icon: Sparkles,
            subtitle: 'Pipeline assets',
            accentColor: 'slate' as const,
            onClick: () => navigateTo('deliverables'),
          },
        ];

      case 'Account Manager':
      default:
        return [
          {
            title: 'Active Clients',
            value: dashboardMetrics.activeClientsCount,
            icon: Building2,
            subtitle: 'Enterprise & SME retainers',
            accentColor: 'brand' as const,
            onClick: () => navigateTo('clients'),
          },
          {
            title: 'Active Campaigns',
            value: dashboardMetrics.activeCampaignsCount,
            icon: Briefcase,
            subtitle: 'Currently running',
            accentColor: 'blue' as const,
            onClick: () => navigateTo('campaigns'),
          },
          {
            title: 'Pending Approvals',
            value: dashboardMetrics.pendingApprovalsCount,
            icon: Stamp,
            subtitle: 'Awaiting client decision',
            badge: { text: 'Action required', variant: 'warning' as const },
            accentColor: 'amber' as const,
            onClick: () => navigateTo('approvals'),
          },
          {
            title: 'Overdue Deliverables',
            value: dashboardMetrics.overdueCount,
            icon: AlertTriangle,
            subtitle: 'Past targeted due date',
            badge: dashboardMetrics.overdueCount > 0 ? { text: 'Needs attention', variant: 'danger' as const } : undefined,
            accentColor: 'rose' as const,
            onClick: () => setAttentionTab('overdue'),
          },
          {
            title: 'Due This Week',
            value: dashboardMetrics.dueThisWeekCount,
            icon: Clock,
            subtitle: 'Targeting next 7 days',
            accentColor: 'slate' as const,
            onClick: () => setAttentionTab('dueSoon'),
          },
        ];
    }
  };

  const currentKpis = getRoleKpis();

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* 1. Header Greeting & Role Portal Customization */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Good day, {currentUser.name}
            </h1>
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${roleConfig.badgeBg} ${roleConfig.badgeColor} ${roleConfig.badgeBorder}`}>
              <Sparkles className="w-3.5 h-3.5" />
              {roleConfig.portalName}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 max-w-2xl">
            {roleConfig.description}
          </p>
        </div>

        {/* Role-Specific Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {roleConfig.canCreateDeliverables && (
            <button
              onClick={() => openModal('add-deliverable')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#16B296] hover:bg-[#118C76] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#16B296]/20 transition-all cursor-pointer"
            >
              <span>+ Add Deliverable</span>
            </button>
          )}

          {roleConfig.canManageCampaigns && (
            <button
              onClick={() => openModal('add-campaign')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              <span>+ New Campaign</span>
            </button>
          )}

          {roleConfig.canManageClients && (
            <button
              onClick={() => openModal('add-client')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              <span>+ Add Client</span>
            </button>
          )}

          {roleConfig.allowedViews.includes('approvals') && (
            <button
              onClick={() => navigateTo('approvals')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              <Stamp className="w-3.5 h-3.5 text-amber-600" />
              <span>Review Approvals ({dashboardMetrics.pendingApprovalsCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Summary KPI Cards (Tailored to Role) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {currentKpis.map((kpi, idx) => (
          <KpiCard
            key={idx}
            title={kpi.title}
            value={kpi.value}
            icon={kpi.icon}
            subtitle={kpi.subtitle}
            accentColor={kpi.accentColor}
            badge={kpi.badge}
            onClick={kpi.onClick}
          />
        ))}
      </div>

      {/* 3. PROMINENT "NEEDS ATTENTION" SECTION */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-slate-50 via-white to-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Needs Attention
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Deliverables requiring immediate review, client follow-up, or deadline intervention.
            </p>
          </div>

          {/* Attention Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setAttentionTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                attentionTab === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Alerts ({overdueDeliverables.length + pendingApprovalDeliverables.length + changesRequestedDeliverables.length})
            </button>
            <button
              onClick={() => setAttentionTab('overdue')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                attentionTab === 'overdue'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
            >
              <span>Overdue</span>
              <span className="px-1.5 py-0.2 bg-white/20 rounded-full text-[10px]">
                {overdueDeliverables.length}
              </span>
            </button>
            <button
              onClick={() => setAttentionTab('pending')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                attentionTab === 'pending'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <span>Pending Approval</span>
              <span className="px-1.5 py-0.2 bg-white/20 rounded-full text-[10px]">
                {pendingApprovalDeliverables.length}
              </span>
            </button>
            <button
              onClick={() => setAttentionTab('changes')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                attentionTab === 'changes'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
            >
              <span>Changes Requested</span>
              <span className="px-1.5 py-0.2 bg-white/20 rounded-full text-[10px]">
                {changesRequestedDeliverables.length}
              </span>
            </button>
            <button
              onClick={() => setAttentionTab('dueSoon')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                attentionTab === 'dueSoon'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>Due This Week</span>
              <span className="px-1.5 py-0.2 bg-white/20 rounded-full text-[10px]">
                {dueThisWeekDeliverables.length}
              </span>
            </button>
          </div>
        </div>

        {/* Attention Items Grid */}
        <div className="p-5">
          {attentionItems.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-10 h-10 text-[#16B296] mx-auto mb-2 opacity-80" />
              <p className="text-xs font-semibold text-slate-700">No items requiring attention in this filter.</p>
              <p className="text-[11px] text-slate-400 mt-0.5">All deliverables are currently progressing smoothly.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {attentionItems.map((item) => {
                const client = getClient(item.clientId);
                const campaign = getCampaign(item.campaignId);
                const assigned = getTeamMember(item.assignedToId);
                const isOverdue = new Date(item.dueDate) < new Date('2026-09-16') && item.workStatus !== 'Completed';

                let alertLabel = 'PENDING APPROVAL';
                let alertStyle = 'bg-amber-100 text-amber-800 border-amber-200';

                if (isOverdue) {
                  alertLabel = 'OVERDUE';
                  alertStyle = 'bg-rose-100 text-rose-800 border-rose-200';
                } else if (item.approvalStatus === 'Changes Requested') {
                  alertLabel = 'CHANGES REQUESTED';
                  alertStyle = 'bg-rose-100 text-rose-800 border-rose-200';
                } else if (item.approvalStatus === 'Pending Review') {
                  alertLabel = 'PENDING APPROVAL';
                  alertStyle = 'bg-amber-100 text-amber-800 border-amber-200';
                }

                return (
                  <div
                    key={item.id}
                    onClick={() => navigateTo('deliverable-details', { deliverableId: item.id })}
                    className="group bg-white p-4 rounded-xl border border-slate-200 hover:border-[#16B296] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border tracking-wider ${alertStyle}`}>
                          {alertLabel}
                        </span>
                        <PriorityBadge priority={item.priority} />
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-[#118C76] transition-colors line-clamp-1">
                        {item.name}
                      </h4>

                      <div className="mt-1.5 space-y-0.5">
                        <p className="text-[11px] font-semibold text-slate-700 truncate">
                          {client?.name}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {campaign?.name}
                        </p>
                      </div>

                      {item.clientFeedback && (
                        <div className="mt-2 p-2 rounded-lg bg-rose-50/70 border border-rose-100 text-[10px] text-rose-700 italic line-clamp-2">
                          "{item.clientFeedback}"
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <div className="flex items-center gap-1.5">
                        {assigned?.avatar && (
                          <img
                            src={assigned.avatar}
                            alt={assigned.name}
                            className="w-4 h-4 rounded-full object-cover"
                          />
                        )}
                        <span>{assigned?.name.split(' ')[0]}</span>
                      </div>

                      <div className="flex items-center gap-1 font-medium">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span className={isOverdue ? 'text-rose-600 font-bold' : ''}>
                          Due {item.dueDate.substring(5)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 4. CAMPAIGN OVERVIEW TABLE & UPCOMING DEADLINES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Campaign Overview (2 cols on large screen, shown if campaigns allowed) */}
        {roleConfig.allowedViews.includes('campaigns') && (
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  Campaign Overview
                </h3>
                <p className="text-xs text-slate-500">
                  Current progress and operational statuses across active client engagements.
                </p>
              </div>
              <button
                onClick={() => navigateTo('campaigns')}
                className="flex items-center gap-1 text-xs font-semibold text-[#118C76] hover:text-[#16B296] cursor-pointer"
              >
                <span>View All ({campaigns.length})</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                    <th className="py-3 px-4">Campaign</th>
                    <th className="py-3 px-3">Client</th>
                    <th className="py-3 px-3">Owner</th>
                    <th className="py-3 px-4 min-w-[140px]">Progress</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">End Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {campaigns.slice(0, 6).map((camp) => {
                    const client = getClient(camp.clientId);
                    const owner = getTeamMember(camp.ownerId);
                    const progress = calculateCampaignProgress(camp.id);

                    return (
                      <tr
                        key={camp.id}
                        onClick={() => navigateTo('campaign-details', { campaignId: camp.id })}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                      >
                        <td className="py-3 px-4 font-semibold text-slate-900 group-hover:text-[#118C76]">
                          <div className="truncate max-w-[200px]">{camp.name}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-600 truncate max-w-[140px]">
                          {client?.name}
                        </td>
                        <td className="py-3 px-3 text-slate-600">
                          {owner?.name.split(' ')[0]}
                        </td>
                        <td className="py-3 px-4">
                          <ProgressBar progress={progress.percentage} size="sm" />
                        </td>
                        <td className="py-3 px-3">
                          <CampaignStatusBadge status={camp.status} />
                        </td>
                        <td className="py-3 px-3 text-right font-medium text-slate-500">
                          {camp.endDate}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Upcoming Deadlines */}
        <div className={`${roleConfig.allowedViews.includes('campaigns') ? 'lg:col-span-1' : 'lg:col-span-3'} bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col`}>
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Upcoming Deadlines
              </h3>
              <p className="text-xs text-slate-500">
                Deliverables due next in queue.
              </p>
            </div>
            <button
              onClick={() => navigateTo('deliverables')}
              className="text-xs font-semibold text-[#118C76] hover:text-[#16B296] cursor-pointer"
            >
              All
            </button>
          </div>

          <div className="p-4 divide-y divide-slate-100 flex-1 overflow-y-auto space-y-3">
            {upcomingDeadlines.map((deliv) => {
              const client = getClient(deliv.clientId);
              const assigned = getTeamMember(deliv.assignedToId);
              const deadlineStatus = getDeliverableDeadlineStatus(deliv);

              return (
                <div
                  key={deliv.id}
                  onClick={() => navigateTo('deliverable-details', { deliverableId: deliv.id })}
                  className="pt-2.5 first:pt-0 cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="text-xs font-bold text-slate-900 group-hover:text-[#118C76] truncate">
                      {deliv.name}
                    </h5>
                    <DeadlineBadge status={deadlineStatus} dateStr={deliv.dueDate.substring(5)} />
                  </div>

                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {client?.name}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="font-medium text-slate-600">
                      Assigned: {assigned?.name}
                    </span>
                    <WorkStatusBadge status={deliv.workStatus} size="sm" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
