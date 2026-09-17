import React from 'react';
import { ZimoziLogo } from './ZimoziLogo';
import { Sparkles, Shield, BarChart3, CheckCircle2 } from 'lucide-react';

type AuthScene = 'skyline' | 'campaign';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  scene?: AuthScene;
}

const SCENE_IMAGES: Record<AuthScene, { primary: string; accent: string }> = {
  skyline: {
    primary: '/auth/skyline.png',
    accent: '/auth/campaign-room.png',
  },
  campaign: {
    primary: '/auth/campaign-room.png',
    accent: '/auth/skyline.png',
  },
};

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  scene = 'skyline',
}) => {
  const images = SCENE_IMAGES[scene];

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 flex flex-col justify-between py-10 px-4 sm:px-6 lg:px-8 font-['Montserrat'] selection:bg-[#16B296] selection:text-white">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          src={images.primary}
          alt=""
          className="absolute inset-0 h-full w-full object-cover scale-105"
        />
        <img
          src={images.accent}
          alt=""
          className="hidden lg:block absolute -left-10 top-0 h-full w-[46%] object-cover opacity-50 [mask-image:linear-gradient(to_right,black_35%,transparent)]"
        />
        <img
          src={images.accent}
          alt=""
          className="hidden lg:block absolute -right-10 top-0 h-full w-[46%] object-cover opacity-40 [mask-image:linear-gradient(to_left,black_35%,transparent)]"
        />

        <div className="absolute inset-0 bg-slate-950/72" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-transparent to-slate-950/80" />
        <div className="absolute inset-0 bg-[#16B296]/10 mix-blend-overlay" />

        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-[#16B296]/20 rounded-full blur-[130px] opacity-70" />
        <div className="absolute top-1/2 -right-40 w-[550px] h-[550px] bg-[#118C76]/15 rounded-full blur-[140px] opacity-60" />
        <div className="absolute -bottom-40 left-1/3 w-[650px] h-[650px] bg-slate-800/40 rounded-full blur-[150px]" />

        <svg
          className="absolute inset-0 w-full h-full opacity-[0.04]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="auth-grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" className="text-white" />
              <circle cx="40" cy="40" r="1.5" fill="currentColor" className="text-teal-400" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#auth-grid-pattern)" />
        </svg>

        <div className="hidden lg:block">
          <div className="absolute top-24 left-12 xl:left-24 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4 shadow-2xl max-w-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#16B296]/20 text-[#16B296] flex items-center justify-center font-bold">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-200">Active Agency Deliverables</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-base font-bold text-white tracking-tight">48 On Schedule</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded-full border border-emerald-500/30">
                    98.4% SLA
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-20 left-16 xl:left-28 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 rounded-2xl p-3.5 shadow-2xl max-w-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-300">Client Sign-Off Flow</p>
                <p className="text-xs font-bold text-teal-300">Fast 1-Click Approvals</p>
              </div>
            </div>
          </div>

          <div className="absolute top-28 right-12 xl:right-24 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 rounded-2xl p-4 shadow-2xl max-w-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-200">Campaign Operations</p>
                <p className="text-xs font-bold text-slate-400 mt-0.5">Enterprise Multi-Brand Hub</p>
              </div>
            </div>
          </div>

          <div className="absolute bottom-24 right-16 xl:right-28 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 rounded-2xl p-3.5 shadow-2xl max-w-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#16B296]/20 text-[#16B296] flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-300">Role-Based Access</p>
                <p className="text-xs font-bold text-slate-100">Encrypted Agency Guard</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md my-auto">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3 drop-shadow-md">
            <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl">
              <ZimoziLogo variant="header" size="lg" className="brightness-125" />
            </div>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-xs">
            {title}
          </h1>
          <p className="mt-1.5 text-xs text-slate-300 max-w-sm mx-auto font-medium">
            {subtitle}
          </p>
        </div>

        <div className="bg-white/95 backdrop-blur-xl py-8 px-6 sm:px-9 rounded-3xl shadow-2xl shadow-black/40 border border-white/40">
          {children}
        </div>
      </div>

      <div className="relative z-10 text-center mt-6">
        <p className="text-[11px] text-slate-400 font-medium">
          Zimozi Agency Operations Workspace • Singapore Edition
        </p>
      </div>
    </div>
  );
};
