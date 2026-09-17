import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CampaignType, CampaignStatus } from '../types';
import { X, AlertCircle } from 'lucide-react';
import { useEscapeKey } from '../utils/useEscapeKey';

export const CampaignModal: React.FC = () => {
  const { 
    activeModal, 
    closeModal, 
    clients, 
    teamMembers, 
    addCampaign, 
    selectedClientId 
  } = useApp();

  const isOpen = activeModal === 'add-campaign';

  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [type, setType] = useState<CampaignType>('Social Media');
  const [ownerId, setOwnerId] = useState('user-sarah');
  const [status, setStatus] = useState<CampaignStatus>('Active');
  const [startDate, setStartDate] = useState('2026-09-16');
  const [endDate, setEndDate] = useState('2026-10-16');
  const [budget, setBudget] = useState('$10,000');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setClientId(selectedClientId || (clients[0]?.id ?? ''));
      setName('');
      setType('Social Media');
      setOwnerId('user-sarah');
      setStatus('Active');
      setStartDate('2026-09-16');
      setEndDate('2026-10-16');
      setBudget('$10,000');
      setDescription('');
      setErrors({});
    }
  }, [isOpen, selectedClientId, clients]);

  const campaignTypes: CampaignType[] = [
    'Social Media',
    'SEO',
    'Content',
    'Paid Ads',
    'Brand Campaign',
    'Website Conversion',
    'Product Launch',
    'Other',
  ];

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Campaign name is required.';
    if (!clientId) newErrors.clientId = 'Please select a client.';
    if (!endDate) newErrors.endDate = 'Please provide an end date.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    addCampaign({
      name,
      clientId,
      type,
      ownerId,
      status,
      startDate,
      endDate,
      budget,
      description,
    });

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
        className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden font-['Montserrat']"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Create Campaign</h3>
            <p className="text-xs text-slate-500">Initiate a new client marketing campaign and track deliverables.</p>
          </div>
          <button
            onClick={closeModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Campaign Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g., Q4 Festive Omnichannel Push"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3.5 py-2 text-xs rounded-lg border bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 ${
                errors.name ? 'border-rose-500' : 'border-slate-300 focus:border-[#16B296]'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client <span className="text-rose-500">*</span>
              </label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              >
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Campaign Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CampaignType)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              >
                {campaignTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Campaign Owner
              </label>
              <select
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CampaignStatus)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              >
                <option value="Not Started">Not Started</option>
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                End Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Campaign Objective / Description
            </label>
            <textarea
              rows={3}
              placeholder="Outline the core deliverables and target KPI goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              Create Campaign
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
