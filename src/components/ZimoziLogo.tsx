import React from 'react';

interface ZimoziLogoProps {
  variant?: 'full' | 'header' | 'compact' | 'light-theme' | 'dark-theme';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ZimoziLogo: React.FC<ZimoziLogoProps> = ({ 
  variant = 'full', 
  className = '',
  size = 'md' 
}) => {
  const sizeClasses = {
    sm: 'h-7',
    md: 'h-9',
    lg: 'h-12',
  };

  const emblemSizes = {
    sm: 28,
    md: 36,
    lg: 48,
  };

  const currentEmblemSize = emblemSizes[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Precision Geometric Zimozi Emblem */}
      <svg
        width={currentEmblemSize}
        height={currentEmblemSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-xs"
      >
        <rect width="48" height="48" rx="10" fill="#0F172A" />
        {/* Top diagonal polygon with primary color #16B296 */}
        <path
          d="M12 14C12 12.8954 12.8954 12 14 12H34C35.1046 12 36 12.8954 36 14V17.5C36 18.28 35.535 18.98 34.82 19.29L22.2 24.8L34.92 30.68C35.58 30.98 36 31.64 36 32.36V34C36 35.1046 35.1046 36 34 36H14C12.8954 36 12 35.1046 12 34V30.5C12 29.72 12.465 29.02 13.18 28.71L25.8 23.2L13.08 17.32C12.42 17.02 12 16.36 12 15.64V14Z"
          fill="url(#zimozi_grad)"
        />
        {/* Inner geometric accent in secondary #118C76 */}
        <circle cx="33" cy="15" r="2.5" fill="#16B296" />
        <circle cx="15" cy="33" r="2.5" fill="#118C76" />
        <defs>
          <linearGradient id="zimozi_grad" x1="12" y1="12" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#16B296" />
            <stop offset="1" stopColor="#118C76" />
          </linearGradient>
        </defs>
      </svg>

      {variant !== 'compact' && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold tracking-wider text-slate-900 text-lg leading-tight uppercase font-['Montserrat']">
              ZIMOZI
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-[#16B296]/10 text-[#118C76] border border-[#16B296]/20">
              Agency
            </span>
          </div>
          {variant === 'full' && (
            <span className="text-[11px] font-medium tracking-tight text-slate-500 font-['Montserrat']">
              Campaign & Client Tracker
            </span>
          )}
        </div>
      )}
    </div>
  );
};
