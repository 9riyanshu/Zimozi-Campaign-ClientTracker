import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ApprovalStatus } from '../types';
import { X, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { useEscapeKey } from '../utils/useEscapeKey';

export const ApprovalActionModal: React.FC = () => {
  const { 
    activeModal, 
    modalContextData, 
    closeModal, 
    updateDeliverableApprovalStatus, 
    getDeliverable,
    getClient,
    getCampaign 
  } = useApp();

  const isOpen = activeModal === 'change-approval';
  const deliverableId = modalContextData?.deliverableId;
  const initialAction = modalContextData?.targetStatus as ApprovalStatus || 'Approved';

  const deliverable = deliverableId ? getDeliverable(deliverableId) : undefined;
  const client = deliverable ? getClient(deliverable.clientId) : undefined;
  const campaign = deliverable ? getCampaign(deliverable.campaignId) : undefined;

  const [selectedStatus, setSelectedStatus] = useState<ApprovalStatus>(initialAction);
  const [feedbackText, setFeedbackText] = useState('');

  useEffect(() => {
    if (isOpen && modalContextData?.targetStatus) {
      setSelectedStatus(modalContextData.targetStatus);
      setFeedbackText(
        modalContextData.targetStatus === 'Approved'
          ? `Approved by ${client?.contactPerson || 'Client'} on 16 Sep 2026. Ready for publishing.`
          : 'Revisions requested: Please adjust key visual hierarchy and align copy with latest product brief.'
      );
    }
  }, [isOpen, modalContextData, client]);

  useEscapeKey(isOpen, closeModal);

  if (!isOpen || !deliverable) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateDeliverableApprovalStatus(deliverable.id, selectedStatus, feedbackText);
    closeModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150 font-['Montserrat']"
      onClick={closeModal}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Update Client Approval</h3>
            <p className="text-xs text-slate-500">Record client review decision and feedback.</p>
          </div>
          <button
            onClick={closeModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          {/* Deliverable Context Summary */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <p className="text-xs font-bold text-slate-800">{deliverable.name}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {client?.name} • {campaign?.name}
            </p>
          </div>

          {/* Status Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Client Review Decision
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedStatus('Approved');
                  setFeedbackText(`Approved by ${client?.contactPerson || 'Client'}. Deliverable is approved.`);
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                  selectedStatus === 'Approved'
                    ? 'bg-[#16B296]/10 border-[#16B296] text-[#118C76] ring-2 ring-[#16B296]/20'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-[#16B296]" />
                <span>Approve</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedStatus('Changes Requested');
                  setFeedbackText('Revisions requested: Please update according to client comments.');
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                  selectedStatus === 'Changes Requested'
                    ? 'bg-rose-50 border-rose-500 text-rose-700 ring-2 ring-rose-200'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <AlertCircle className="w-4 h-4 text-rose-600" />
                <span>Request Changes</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Client Feedback / Review Note
            </label>
            <textarea
              rows={3}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Enter client comments, requested adjustments, or approval confirmation..."
              className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
            />
          </div>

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
              className="px-4 py-2 text-xs font-semibold text-white bg-[#16B296] hover:bg-[#118C76] rounded-lg shadow-sm shadow-[#16B296]/20 transition-all"
            >
              Confirm Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
