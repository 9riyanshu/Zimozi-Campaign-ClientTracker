import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Building2, 
  Search, 
  Plus, 
  Filter, 
  ChevronRight, 
  Mail, 
  Phone,
  AlertTriangle,
  Hourglass,
  Briefcase
} from 'lucide-react';

export const ClientsView: React.FC = () => {
  const { 
    clients, 
    navigateTo, 
    getTeamMember, 
    calculateClientMetrics,
    openModal,
    roleConfig
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'On Hold'>('All');
  const [managerFilter, setManagerFilter] = useState<string>('All');

  const filteredClients = clients.filter((client) => {
    const matchesSearch = 
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.industry.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.contactPerson.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || client.status === statusFilter;
    const matchesManager = managerFilter === 'All' || client.accountManagerId === managerFilter;

    return matchesSearch && matchesStatus && matchesManager;
  });

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Clients</h1>
          <p className="mt-1 text-xs text-slate-500">
            Manage client accounts, retainer scopes, and their active campaigns.
          </p>
        </div>

        {roleConfig.canManageClients && (
          <button
            onClick={() => openModal('add-client')}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#16B296] hover:bg-[#118C76] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#16B296]/20 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Client</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search clients by name, industry, contact..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-1 text-xs font-medium text-slate-500 shrink-0">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Status:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="On Hold">On Hold</option>
          </select>

          <select
            value={managerFilter}
            onChange={(e) => setManagerFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30"
          >
            <option value="All">All Account Managers</option>
            <option value="user-sarah">Sarah Lim</option>
            <option value="user-john">John Tan</option>
          </select>
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                <th className="py-3.5 px-5">Client Company</th>
                <th className="py-3.5 px-4 text-center">Active Campaigns</th>
                <th className="py-3.5 px-4 text-center">Pending Approvals</th>
                <th className="py-3.5 px-4 text-center">Overdue</th>
                <th className="py-3.5 px-4">Account Manager</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredClients.map((client) => {
                const metrics = calculateClientMetrics(client.id);
                const manager = getTeamMember(client.accountManagerId);

                return (
                  <tr
                    key={client.id}
                    onClick={() => navigateTo('client-details', { clientId: client.id })}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#16B296]/10 text-[#118C76] flex items-center justify-center font-bold text-sm shrink-0 border border-[#16B296]/20">
                          {client.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 group-hover:text-[#118C76] text-xs transition-colors">
                            {client.name}
                          </h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {client.industry} • Contact: {client.contactPerson}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex items-center gap-1 font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md text-xs">
                        <Briefcase className="w-3 h-3 text-slate-500" />
                        {metrics.activeCampaignsCount}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-center">
                      {metrics.pendingApprovalsCount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md text-xs">
                          <Hourglass className="w-3 h-3 text-amber-600" />
                          {metrics.pendingApprovalsCount}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">0</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-center">
                      {metrics.overdueCount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-md text-xs">
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          {metrics.overdueCount}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">0</span>
                      )}
                    </td>

                    <td className="py-4 px-4 font-medium text-slate-700">
                      <div className="flex items-center gap-2">
                        {manager?.avatar && (
                          <img
                            src={manager.avatar}
                            alt={manager.name}
                            className="w-5 h-5 rounded-full object-cover"
                          />
                        )}
                        <span>{manager?.name.split(' ')[0]}</span>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#16B296]/10 text-[#118C76] border border-[#16B296]/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16B296]" />
                        {client.status}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#118C76] group-hover:underline">
                        <span>View</span>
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
    </div>
  );
};
