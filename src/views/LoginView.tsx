import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AuthLayout } from '../components/AuthLayout';
import { Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle, RefreshCw } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login, setAuthView } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    const res = await login(email, password);
    setIsSubmitting(false);
    if (!res.success && res.error) {
      setError(res.error);
    }
  };

  return (
    <AuthLayout
      scene="skyline"
      title="Campaign & Client Operations"
      subtitle="Sign in to your agency workspace to manage deliverables & approvals."
    >
      <div className="mb-6">
        <h2 className="text-base font-bold text-slate-900">Sign In to Workspace</h2>
        <p className="text-xs text-slate-500 mt-0.5">Enter your agency credentials to access ongoing projects.</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@agency.com"
              className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-300 text-[#16B296] focus:ring-[#16B296]"
            />
            <span className="text-slate-600 font-medium">Remember me</span>
          </label>

          <button
            type="button"
            className="font-semibold text-[#118C76] hover:text-[#16B296] transition-colors cursor-pointer"
            onClick={() => setAuthView('forgot-password')}
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#16B296] hover:bg-[#118C76] shadow-md shadow-[#16B296]/20 transition-all font-['Montserrat'] cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Create Account Switch Link */}
      <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
        <span>Don't have an account yet? </span>
        <button
          type="button"
          onClick={() => setAuthView('signup')}
          className="font-bold text-[#118C76] hover:text-[#16B296] transition-colors inline-flex items-center gap-1 cursor-pointer"
        >
          <span>Create an Account</span>
        </button>
      </div>
    </AuthLayout>
  );
};
