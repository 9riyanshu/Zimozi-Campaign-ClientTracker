import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { X, AlertCircle } from 'lucide-react';
import { useEscapeKey } from '../utils/useEscapeKey';

export const ClientModal: React.FC = () => {
  const { activeModal, closeModal, addClient, teamMembers } = useApp();
  const isOpen = activeModal === 'add-client';

  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [accountManagerId, setAccountManagerId] = useState('user-sarah');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setName('');
      setIndustry('Retail & Consumer Goods');
      setContactPerson('');
      setEmail('');
      setPhone('');
      setAccountManagerId('user-sarah');
      setNotes('');
      setErrors({});
    }
  }, [isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Client company name is required.';
    if (!contactPerson.trim()) newErrors.contactPerson = 'Contact person name is required.';
    if (!email.trim()) newErrors.email = 'Contact email is required.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    addClient({
      name,
      industry: industry || 'General Business',
      contactPerson,
      email,
      phone: phone || '+65 6000 0000',
      status: 'Active',
      accountManagerId,
      notes,
    });

    closeModal();
  };

  useEscapeKey(isOpen, closeModal);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150 font-['Montserrat']"
      onClick={closeModal}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Add New Client Account</h3>
            <p className="text-xs text-slate-500">Add an agency client to manage campaigns and approvals.</p>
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
              Company / Client Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g., Vertex Solutions Pte Ltd"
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

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Industry / Sector
            </label>
            <input
              type="text"
              placeholder="e.g., E-Commerce & Retail, FinTech..."
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Person <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Melissa Tan"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className={`w-full px-3.5 py-2 text-xs rounded-lg border bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 ${
                  errors.contactPerson ? 'border-rose-500' : 'border-slate-300 focus:border-[#16B296]'
                }`}
              />
              {errors.contactPerson && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.contactPerson}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Work Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                placeholder="e.g., melissa@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-3.5 py-2 text-xs rounded-lg border bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 ${
                  errors.email ? 'border-rose-500' : 'border-slate-300 focus:border-[#16B296]'
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="+65 6..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Account Manager
              </label>
              <select
                value={accountManagerId}
                onChange={(e) => setAccountManagerId(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Account Notes / Scope
            </label>
            <textarea
              rows={3}
              placeholder="Key focus areas, communication preferences, retainer details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              Add Client
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
