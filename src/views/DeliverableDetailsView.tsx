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
  ArrowLeft, 
  Building2, 
  Briefcase, 
  User, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Edit3, 
  Send, 
  Trash2, 
  History,
  FileText,
  MessageSquare,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { WorkStatus, ApprovalStatus } from '../types';

export const DeliverableDetailsView: React.FC = () => {
  const { 
    selectedDeliverableId, 
    getDeliverable, 
    getClient, 
    getCampaign, 
    getTeamMember, 
    updateDeliverableWorkStatus, 
    updateDeliverableApprovalStatus, 
    activities, 
    navigateTo, 
    goBack, 
    openModal,
    getDeliverableDeadlineStatus,
    deleteDeliverable,
    roleConfig
  } = useApp();

  const deliverable = getDeliverable(selectedDeliverableId);

  if (!deliverable) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 font-['Montserrat']">
        <p className="text-sm font-semibold text-slate-700">Deliverable not found.</p>
        <button
          onClick={() => navigateTo('deliverables')}
          className="mt-3 text-xs font-bold text-[#118C76] hover:underline"
        >
          Return to Deliverables List
        </button>
      </div>
    );
  }

  const client = getClient(deliverable.clientId);
  const campaign = getCampaign(deliverable.campaignId);
  const assigned = getTeamMember(deliverable.assignedToId);
  const deadlineStatus = getDeliverableDeadlineStatus(deliverable);

  // Deliverable-specific activities
  const deliverableActivities = activities.filter(
    (act) => act.deliverableId === deliverable.id
  );

  const handleQuickApprove = () => {
    openModal('change-approval', {
      deliverableId: deliverable.id,
      targetStatus: 'Approved',
    });
  };

  const handleQuickRequestChanges = () => {
    openModal('change-approval', {
      deliverableId: deliverable.id,
      targetStatus: 'Changes Requested',
    });
  };

  const handleQuickSubmitReview = () => {
    updateDeliverableApprovalStatus(
      deliverable.id,
      'Pending Review',
      'Submitted for client feedback on 16 Sep 2026.'
    );
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${deliverable.name}"? This cannot be undone.`)) {
      deleteDeliverable(deliverable.id);
      goBack();
    }
  };

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={goBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200/80 shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          {roleConfig.canEditDeliverableDetails && (
            <button
              onClick={() => openModal('edit-deliverable', { deliverableId: deliverable.id })}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Deliverable</span>
            </button>
          )}
          {roleConfig.canDeleteDeliverables && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Header Details Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#16B296]/10 text-[#118C76] border border-[#16B296]/20">
                {deliverable.type}
              </span>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {deliverable.name}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-slate-500">
              <button
                onClick={() => navigateTo('client-details', { clientId: deliverable.clientId })}
                className="flex items-center gap-1 font-semibold text-[#118C76] hover:underline"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{client?.name}</span>
              </button>
              <span className="text-slate-300">•</span>
              <button
                onClick={() => navigateTo('campaign-details', { campaignId: deliverable.campaignId })}
                className="flex items-center gap-1 text-slate-700 hover:text-[#118C76] font-medium"
              >
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                <span>{campaign?.name}</span>
              </button>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Target Due: <strong>{deliverable.dueDate}</strong></span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <DeadlineBadge status={deadlineStatus} size="md" />
            <PriorityBadge priority={deliverable.priority} size="md" />
          </div>
        </div>

        {/* Deliverable Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Assigned Team Member</p>
            <div className="flex items-center gap-2 mt-1.5">
              {assigned?.avatar && (
                <img
                  src={assigned.avatar}
                  alt={assigned.name}
                  className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-300"
                />
              )}
              <div>
                <p className="text-xs font-bold text-slate-900">{assigned?.name}</p>
                <p className="text-[10px] text-slate-500">{assigned?.role}</p>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Current Work Status</p>
            <div className="mt-1.5">
              <WorkStatusBadge status={deliverable.workStatus} size="md" />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Client Approval Status</p>
            <div className="mt-1.5">
              <ApprovalStatusBadge status={deliverable.approvalStatus} size="md" />
            </div>
          </div>
        </div>
      </div>

      {/* DUAL STATUS SYSTEM & INTERACTIVE CONTROLLERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* WORK STATUS CONTROLLER */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                1. Internal Work Status
              </h3>
              <p className="text-xs text-slate-500">
                Team operational progress independent of client review.
              </p>
            </div>
            <WorkStatusBadge status={deliverable.workStatus} />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['Not Started', 'In Progress', 'Completed'] as WorkStatus[]).map((st) => (
              <button
                key={st}
                onClick={() => updateDeliverableWorkStatus(deliverable.id, st)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  deliverable.workStatus === st
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 italic">
            * Note: Marking work as Completed does not automatically approve with client. Client approval is tracked separately.
          </p>
        </div>

        {/* CLIENT APPROVAL CONTROLLER */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                2. Client Approval Status
              </h3>
              <p className="text-xs text-slate-500">
                Official feedback state with client stakeholder.
              </p>
            </div>
            <ApprovalStatusBadge status={deliverable.approvalStatus} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(['Not Required', 'Pending Submission', 'Pending Review', 'Changes Requested', 'Approved'] as ApprovalStatus[]).map((st) => {
              const isSignOffDecision = st === 'Approved' || st === 'Changes Requested';
              const disabled = isSignOffDecision && !roleConfig.canClientSignOff;
              return (
                <button
                  key={st}
                  disabled={disabled}
                  title={disabled ? 'Your role is not authorized to record client sign-off decisions.' : undefined}
                  onClick={() => !disabled && updateDeliverableApprovalStatus(deliverable.id, st)}
                  className={`py-2 px-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    disabled
                      ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                      : deliverable.approvalStatus === st
                      ? st === 'Approved'
                        ? 'bg-[#16B296] text-white border-[#16B296] shadow-xs'
                        : st === 'Changes Requested'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-amber-600 text-white border-amber-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>

          {/* Quick Approval Action CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            {roleConfig.canClientSignOff ? (
              <>
                <button
                  onClick={handleQuickApprove}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#16B296] hover:bg-[#118C76] text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve (Client Signed Off)</span>
                </button>

                <button
                  onClick={handleQuickRequestChanges}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold transition-all"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Record Client Changes</span>
                </button>
              </>
            ) : (
              <p className="text-[11px] text-slate-400 italic">
                Client sign-off decisions require Account Manager, Creative Director, or Client Partner access.
              </p>
            )}

            {roleConfig.canSubmitApproval && (
              <button
                onClick={handleQuickSubmitReview}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit for Review</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* NOTES & CLIENT FEEDBACK + ACTIVITY LOG */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Deliverable Brief & Client Feedback (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Notes Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-600">
              <FileText className="w-4 h-4 text-slate-400" />
              <span>Deliverable Brief & Scope</span>
            </div>
            <p className="mt-3 text-xs text-slate-700 leading-relaxed">
              {deliverable.notes || 'No specific notes provided for this deliverable.'}
            </p>
          </div>

          {/* Client Feedback Card */}
          {deliverable.clientFeedback && (
            <div className="bg-amber-50/60 p-5 rounded-2xl border border-amber-200/80 shadow-xs">
              <div className="flex items-center gap-2 pb-2 text-xs font-bold uppercase tracking-wider text-amber-900">
                <MessageSquare className="w-4 h-4 text-amber-700" />
                <span>Client Feedback & Revision Request</span>
              </div>
              <p className="mt-1 text-xs text-amber-950 leading-relaxed font-medium">
                "{deliverable.clientFeedback}"
              </p>
            </div>
          )}
        </div>

        {/* Deliverable History Log (1 col) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-600">
            <History className="w-4 h-4 text-slate-400" />
            <span>Audit Trail & Activity</span>
          </div>

          <div className="mt-4 flex-1 space-y-4">
            {deliverableActivities.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">
                No recent activity logged for this item.
              </p>
            ) : (
              deliverableActivities.map((act) => (
                <div key={act.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                    <span>{act.displayDate}</span>
                    <span>{act.actorName}</span>
                  </div>
                  <p className="mt-1 text-slate-700 font-medium">{act.text}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
