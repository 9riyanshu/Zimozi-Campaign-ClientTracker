import React from 'react';
import { Loader2 } from 'lucide-react';
import { ZimoziLogo } from './ZimoziLogo';

export const LoadingScreen: React.FC<{ label?: string }> = ({ label = 'Loading your workspace...' }) => {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-[#F8FAFC] font-['Montserrat']">
      <ZimoziLogo size="lg" />
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#16B296]" />
        <span>{label}</span>
      </div>
    </div>
  );
};
