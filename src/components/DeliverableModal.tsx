import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Deliverable, DeliverableType, Priority, WorkStatus, ApprovalStatus } from '../types';
import { X, Calendar, AlertCircle } from 'lucide-react';
import { useEscapeKey } from '../utils/useEscapeKey';

export const DeliverableModal: React.FC = () => {
  const { 
    activeModal, 
    modalContextData, 
    closeModal, 
    campaigns, 
    clients, 
    teamMembers, 
    addDeliverable, 
    updateDeliverable,
    getDeliverable,
    selectedCampaignId,
    selectedClientId
  } = useApp();

  const isEdit = activeModal === 'edit-deliverable';
  const isOpen = activeModal === 'add-deliverable' || activeModal === 'edit-deliverable';

  // State
  const [name, setName] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [clientId, setClientId] = useState('');
  const [type, setType] = useState<DeliverableType>('Creative');
  const [assignedToId, setAssignedToId] = useState('user-sarah');
  const [dueDate, setDueDate] = useState('2026-09-20');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [workStatus, setWorkStatus] = useState<WorkStatus>('Not Started');
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus>('Not Required');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate data when editing or opening
  useEffect(() => {
    if (!isOpen) return;

    if (isEdit && modalContextData?.deliverableId) {
      const existing = getDeliverable(modalContextData.deliverableId);
      if (existing) {
        setName(existing.name);
        setCampaignId(existing.campaignId);
        setClientId(existing.clientId);
        setType(existing.type);
        setAssignedToId(existing.assignedToId);
        setDueDate(existing.dueDate);
        setPriority(existing.priority);
        setWorkStatus(existing.workStatus);
        setApprovalStatus(existing.approvalStatus);
        setNotes(existing.notes || '');
      }
    } else {
      // New deliverable default context
      const defaultCampaignId = modalContextData?.campaignId || selectedCampaignId || (campaigns[0]?.id ?? '');
      setCampaignId(defaultCampaignId);

      const targetCamp = campaigns.find((c) => c.id === defaultCampaignId);
      const defaultClientId = targetCamp?.clientId || modalContextData?.clientId || selectedClientId || (clients[0]?.id ?? '');
      setClientId(defaultClientId);

      setName('');
      setType('Creative');
      setAssignedToId('user-sarah');
      setDueDate('2026-09-22');
      setPriority('Medium');
      setWorkStatus('Not Started');
      setApprovalStatus('Not Required');
      setNotes('');
    }
    setErrors({});
  }, [isOpen, isEdit, modalContextData, selectedCampaignId, selectedClientId, campaigns, clients]);

  // When campaign selection changes, automatically update the matching client
  const handleCampaignChange = (newCampId: string) => {
    setCampaignId(newCampId);
    const targetCamp = campaigns.find((c) => c.id === newCampId);
    if (targetCamp) {
      setClientId(targetCamp.clientId);
    }
  };

  const deliverableTypes: DeliverableType[] = [
    'Creative',
    'Content',
    'Blog',
    'Social Media',
    'Video',
    'Landing Page',
    'Report',
    'SEO',
    'Advertisement',
    'Other',
  ];

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) {
      newErrors.name = 'Deliverable name is required.';
    }
    if (!campaignId) {
      newErrors.campaign = 'Please select a campaign.';
    }
    if (!dueDate) {
      newErrors.dueDate = 'Please select a due date.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEdit && modalContextData?.deliverableId) {
      updateDeliverable(modalContextData.deliverableId, {
        name,
        campaignId,
        clientId,
        type,
        assignedToId,
        dueDate,
        priority,
        workStatus,
        approvalStatus,
        notes,
      });
    } else {
      addDeliverable({
        name,
        campaignId,
        clientId,
        type,
        assignedToId,
        dueDate,
        priority,
        workStatus,
        approvalStatus,
        notes,
      });
    }

    closeModal();
  };

  useEscapeKey(isOpen, closeModal);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={closeModal}
    >
      <div
        className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-['Montserrat']">
              {isEdit ? 'Edit Deliverable' : 'Add Deliverable'}
            </h3>
            <p className="text-xs text-slate-500 font-['Montserrat']">
              {isEdit ? 'Update deliverable details, assignments, and statuses.' : 'Create a new tracked deliverable for your campaign.'}
            </p>
          </div>
          <button
            onClick={closeModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 font-['Montserrat']">
          {/* Deliverable Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deliverable Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g., LinkedIn Campaign Post, Instagram Reel..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3.5 py-2 text-xs rounded-lg border bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 ${
                errors.name ? 'border-rose-500 focus:border-rose-500' : 'border-slate-300 focus:border-[#16B296]'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.name}
              </p>
            )}
          </div>

          {/* Campaign Selection & Client Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Campaign <span className="text-rose-500">*</span>
              </label>
              <select
                value={campaignId}
                onChange={(e) => handleCampaignChange(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              >
                {campaigns.map((camp) => (
                  <option key={camp.id} value={camp.id}>
                    {camp.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client (Auto-linked)
              </label>
              <div className="px-3.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium">
                {clients.find((c) => c.id === clientId)?.name || 'Select a campaign'}
              </div>
            </div>
          </div>

          {/* Type & Assigned Team Member */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Deliverable Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as DeliverableType)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              >
                {deliverableTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned To
              </label>
              <select
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              >
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Due Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={`w-full px-3.5 py-2 text-xs rounded-lg border bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 ${
                    errors.dueDate ? 'border-rose-500 focus:border-rose-500' : 'border-slate-300 focus:border-[#16B296]'
                  }`}
                />
              </div>
              {errors.dueDate && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.dueDate}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          {/* Dual Status System: Work Status vs Client Approval Status */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Status System (Separate Work & Approval)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Work Status
                </label>
                <select
                  value={workStatus}
                  onChange={(e) => setWorkStatus(e.target.value as WorkStatus)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client Approval Status
                </label>
                <select
                  value={approvalStatus}
                  onChange={(e) => setApprovalStatus(e.target.value as ApprovalStatus)}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
                >
                  <option value="Not Required">Not Required</option>
                  <option value="Pending Submission">Pending Submission</option>
                  <option value="Pending Review">Pending Review</option>
                  <option value="Changes Requested">Changes Requested</option>
                  <option value="Approved">Approved</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deliverable Brief / Notes
            </label>
            <textarea
              rows={3}
              placeholder="Add key specifications, guidelines, or client instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#16B296] hover:bg-[#118C76] rounded-lg shadow-sm shadow-[#16B296]/20 transition-all font-['Montserrat']"
            >
              {isEdit ? 'Save Changes' : 'Save Deliverable'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
