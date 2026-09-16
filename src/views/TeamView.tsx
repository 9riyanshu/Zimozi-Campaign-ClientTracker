import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, 
  Mail, 
  Briefcase, 
  Layers, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export const TeamView: React.FC = () => {
  const { 
    teamMembers, 
    campaigns, 
    deliverables, 
    navigateTo, 
    getDeliverableDeadlineStatus 
  } = useApp();

  const [selectedMemberId, setSelectedMemberId] = useState<string>(teamMembers[0]?.id || '');

  const selectedMember = teamMembers.find((m) => m.id === selectedMemberId) || teamMembers[0];

  // Campaigns owned by this team member
  const memberCampaigns = campaigns.filter((c) => c.ownerId === selectedMember?.id);

  // Deliverables assigned to this team member
  const memberDeliverables = deliverables.filter((d) => d.assignedToId === selectedMember?.id);
  const inProgressDeliverables = memberDeliverables.filter((d) => d.workStatus === 'In Progress');
  const completedDeliverables = memberDeliverables.filter((d) => d.workStatus === 'Completed');
  const overdueDeliverables = memberDeliverables.filter((d) => {
    return d.workStatus !== 'Completed' && new Date(d.dueDate) < new Date('2026-09-16');
  });

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Agency Team & Workload</h1>
          <p className="mt-1 text-xs text-slate-500">
            View agency account managers, copywriters, designers, and assigned deliverable distribution.
          </p>
        </div>
      </div>

      {/* Team Member Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {teamMembers.map((member) => {
          const isSelected = member.id === selectedMember?.id;
          const assignedCount = deliverables.filter((d) => d.assignedToId === member.id && d.workStatus !== 'Completed').length;
          const ownedCampaignsCount = campaigns.filter((c) => c.ownerId === member.id).length;

          return (
            <div
              key={member.id}
              onClick={() => setSelectedMemberId(member.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-white border-[#16B296] ring-2 ring-[#16B296]/30 shadow-md'
                  : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-100 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-slate-900 text-sm truncate">
                      {member.name}
                    </h3>
                    {member.role.includes('Manager') && (
                      <span className="text-[10px] bg-[#16B296]/10 text-[#118C76] font-bold px-1.5 py-0.2 rounded-md">
                        Lead
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{member.role}</p>
                  <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-slate-600 font-medium">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>{ownedCampaignsCount} Campaigns</span>
                </div>

                <div className="flex items-center gap-1 text-slate-600 font-medium">
                  <Layers className="w-3.5 h-3.5 text-slate-400" />
                  <span>{assignedCount} Active Tasks</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Member Detail View */}
      {selectedMember && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <img
                src={selectedMember.avatar}
                alt={selectedMember.name}
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#16B296]/20"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{selectedMember.name}</h2>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#16B296]/10 text-[#118C76]">
                    {selectedMember.role}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Assigned Deliverables: {memberDeliverables.length} total • {inProgressDeliverables.length} in progress • {overdueDeliverables.length} overdue
                </p>
              </div>
            </div>
          </div>

          {/* Assigned Deliverables List */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              Active Deliverables Assigned to {selectedMember.name.split(' ')[0]}
            </h3>

            {memberDeliverables.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No deliverables currently assigned.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {memberDeliverables.map((deliv) => {
                  const deadline = getDeliverableDeadlineStatus(deliv);
                  return (
                    <div
                      key={deliv.id}
                      onClick={() => navigateTo('deliverable-details', { deliverableId: deliv.id })}
                      className="p-3.5 rounded-xl border border-slate-200 hover:border-[#16B296] hover:shadow-xs transition-all cursor-pointer bg-slate-50/50"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{deliv.name}</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">{deliv.type} • Due {deliv.dueDate}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                          {deliv.workStatus}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
