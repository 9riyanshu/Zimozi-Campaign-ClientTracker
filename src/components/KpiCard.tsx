import React from 'react';
import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  subtitle?: string;
  badge?: {
    text: string;
    variant: 'danger' | 'warning' | 'success' | 'neutral' | 'brand';
  };
  onClick?: () => void;
  accentColor?: 'brand' | 'amber' | 'rose' | 'blue' | 'slate';
  isActive?: boolean;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  icon: Icon,
  subtitle,
  badge,
  onClick,
  accentColor = 'brand',
  isActive = false,
}) => {
  const colorMap = {
    brand: {
      iconBg: 'bg-[#16B296]/10 text-[#16B296]',
      borderHover: 'hover:border-[#16B296]/40',
      activeRing: 'ring-2 ring-[#16B296] border-[#16B296]',
    },
    amber: {
      iconBg: 'bg-amber-100/70 text-amber-700',
      borderHover: 'hover:border-amber-300',
      activeRing: 'ring-2 ring-amber-500 border-amber-400',
    },
    rose: {
      iconBg: 'bg-rose-100/70 text-rose-700',
      borderHover: 'hover:border-rose-300',
      activeRing: 'ring-2 ring-rose-500 border-rose-400',
    },
    blue: {
      iconBg: 'bg-blue-100/70 text-blue-700',
      borderHover: 'hover:border-blue-300',
      activeRing: 'ring-2 ring-blue-500 border-blue-400',
    },
    slate: {
      iconBg: 'bg-slate-100 text-slate-700',
      borderHover: 'hover:border-slate-300',
      activeRing: 'ring-2 ring-slate-500 border-slate-400',
    },
  };

  const badgeStyles = {
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    success: 'bg-[#16B296]/10 text-[#118C76] border-[#16B296]/30',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    brand: 'bg-[#16B296]/10 text-[#16B296] border-[#16B296]/20',
  };

  const currentTheme = colorMap[accentColor];

  return (
    <div
      onClick={onClick}
      className={`relative bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-md ' + currentTheme.borderHover : ''
      } ${isActive ? currentTheme.activeRing : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 font-['Montserrat']">
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight font-['Montserrat']">
              {value}
            </span>
            {badge && (
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badgeStyles[badge.variant]}`}
              >
                {badge.text}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="mt-1.5 text-xs text-slate-500 font-medium line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        <div className={`p-2.5 rounded-lg shrink-0 ${currentTheme.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
