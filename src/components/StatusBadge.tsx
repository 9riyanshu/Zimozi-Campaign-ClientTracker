import React from 'react';
import { 
  WorkStatus, 
  ApprovalStatus, 
  CampaignStatus, 
  Priority, 
  DeadlineStatus 
} from '../types';
import { 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  PlayCircle, 
  Hourglass, 
  AlertTriangle, 
  XCircle, 
  MinusCircle 
} from 'lucide-react';

interface WorkStatusBadgeProps {
  status: WorkStatus;
  size?: 'sm' | 'md';
}

export const WorkStatusBadge: React.FC<WorkStatusBadgeProps> = ({ status, size = 'sm' }) => {
  const configs: Record<WorkStatus, { bg: string; text: string; border: string; icon: React.ReactNode }> = {
    'Not Started': {
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-200',
      icon: <MinusCircle className="w-3 h-3 text-slate-500" />,
    },
    'In Progress': {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
      icon: <PlayCircle className="w-3 h-3 text-blue-600" />,
    },
    'Completed': {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      icon: <CheckCircle2 className="w-3 h-3 text-emerald-600" />,
    },
  };

  const config = configs[status] || configs['Not Started'];
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md font-medium border ${config.bg} ${config.text} ${config.border} ${sizeClasses} whitespace-nowrap`}
    >
      {config.icon}
      <span>{status}</span>
    </span>
  );
};

interface ApprovalStatusBadgeProps {
  status: ApprovalStatus;
  size?: 'sm' | 'md';
  daysWaiting?: number;
}

export const ApprovalStatusBadge: React.FC<ApprovalStatusBadgeProps> = ({ 
  status, 
  size = 'sm',
  daysWaiting 
}) => {
  const configs: Record<ApprovalStatus, { bg: string; text: string; border: string; icon: React.ReactNode }> = {
    'Not Required': {
      bg: 'bg-slate-100',
      text: 'text-slate-600',
      border: 'border-slate-200',
      icon: <MinusCircle className="w-3 h-3 text-slate-400" />,
    },
    'Pending Submission': {
      bg: 'bg-slate-50',
      text: 'text-slate-700',
      border: 'border-slate-200',
      icon: <Clock className="w-3 h-3 text-slate-500" />,
    },
    'Pending Review': {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      icon: <Hourglass className="w-3 h-3 text-amber-600" />,
    },
    'Changes Requested': {
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      border: 'border-rose-200',
      icon: <AlertCircle className="w-3 h-3 text-rose-600" />,
    },
    'Approved': {
      bg: 'bg-[#16B296]/10',
      text: 'text-[#118C76]',
      border: 'border-[#16B296]/30',
      icon: <CheckCircle2 className="w-3 h-3 text-[#16B296]" />,
    },
  };

  const config = configs[status] || configs['Not Required'];
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md font-medium border ${config.bg} ${config.text} ${config.border} ${sizeClasses} whitespace-nowrap`}
    >
      {config.icon}
      <span>{status}</span>
      {daysWaiting !== undefined && daysWaiting > 0 && status === 'Pending Review' && (
        <span className="ml-0.5 px-1 py-0.2 rounded bg-amber-200/60 text-amber-900 text-[10px] font-semibold">
          {daysWaiting}d
        </span>
      )}
    </span>
  );
};

interface CampaignStatusBadgeProps {
  status: CampaignStatus;
  size?: 'sm' | 'md';
}

export const CampaignStatusBadge: React.FC<CampaignStatusBadgeProps> = ({ status, size = 'sm' }) => {
  const configs: Record<CampaignStatus, { bg: string; text: string; dot: string }> = {
    'Not Started': {
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      text: 'Not Started',
      dot: 'bg-slate-400',
    },
    'Active': {
      bg: 'bg-[#16B296]/10 text-[#118C76] border-[#16B296]/30 font-semibold',
      text: 'Active',
      dot: 'bg-[#16B296]',
    },
    'On Hold': {
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      text: 'On Hold',
      dot: 'bg-amber-500',
    },
    'Completed': {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      text: 'Completed',
      dot: 'bg-emerald-500',
    },
  };

  const config = configs[status] || configs['Active'];
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border ${config.bg} ${sizeClasses} whitespace-nowrap`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <span>{config.text}</span>
    </span>
  );
};

interface PriorityBadgeProps {
  priority: Priority;
  size?: 'sm' | 'md';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, size = 'sm' }) => {
  const configs: Record<Priority, { bg: string; text: string; border: string }> = {
    'Low': {
      bg: 'bg-slate-100',
      text: 'text-slate-600',
      border: 'border-slate-200',
    },
    'Medium': {
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
    },
    'High': {
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      border: 'border-rose-200',
    },
  };

  const config = configs[priority] || configs['Medium'];
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  return (
    <span
      className={`inline-flex items-center rounded-md font-medium border ${config.bg} ${config.text} ${config.border} ${sizeClasses} whitespace-nowrap`}
    >
      {priority}
    </span>
  );
};

interface DeadlineBadgeProps {
  status: DeadlineStatus;
  dateStr?: string;
  size?: 'sm' | 'md';
}

export const DeadlineBadge: React.FC<DeadlineBadgeProps> = ({ status, dateStr, size = 'sm' }) => {
  const configs: Record<DeadlineStatus, { bg: string; text: string; border: string; icon: React.ReactNode }> = {
    'Overdue': {
      bg: 'bg-red-50',
      text: 'text-red-700 font-semibold',
      border: 'border-red-300',
      icon: <AlertTriangle className="w-3.5 h-3.5 text-red-600 animate-pulse" />,
    },
    'Due Today': {
      bg: 'bg-amber-50',
      text: 'text-amber-800 font-semibold',
      border: 'border-amber-300',
      icon: <Clock className="w-3.5 h-3.5 text-amber-600" />,
    },
    'Due Soon': {
      bg: 'bg-orange-50',
      text: 'text-orange-700',
      border: 'border-orange-200',
      icon: <Clock className="w-3 h-3 text-orange-600" />,
    },
    'Upcoming': {
      bg: 'bg-slate-50',
      text: 'text-slate-600',
      border: 'border-slate-200',
      icon: <Clock className="w-3 h-3 text-slate-400" />,
    },
    'Completed': {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      icon: <CheckCircle2 className="w-3 h-3 text-emerald-600" />,
    },
  };

  const config = configs[status] || configs['Upcoming'];
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border ${config.bg} ${config.text} ${config.border} ${sizeClasses} whitespace-nowrap`}
    >
      {config.icon}
      <span>{status === 'Overdue' ? 'Overdue' : dateStr || status}</span>
    </span>
  );
};
