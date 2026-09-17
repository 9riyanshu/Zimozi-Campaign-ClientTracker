import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AuthLayout } from '../components/AuthLayout';
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

export const ForgotPasswordView: React.FC = () => {
  const { setAuthView, requestPasswordReset } = useApp();

  const [step, setStep] = useState<'request' | 'success'>('request');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid work email.');
      return;
    }

    setIsSubmitting(true);
    const res = await requestPasswordReset(email);
    setIsSubmitting(false);
    if (res.success) {
      setStep('success');
    } else if (res.error) {
      setError(res.error);
    }
  };

  return (
    <AuthLayout
      scene="skyline"
      title="Account Recovery"
      subtitle="Securely recover your agency workspace password in a few simple steps."
    >
      {/* STEP 1: Enter Email */}
      {step === 'request' && (
        <div>
          <div className="mb-5">
            <div className="w-10 h-10 rounded-xl bg-[#16B296]/10 flex items-center justify-center text-[#16B296] mb-3">
              <KeyRound className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              Forgot Password?
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Enter your registered work email and we'll send you a secure link to reset your password.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRequestSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Work Email Address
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#16B296] hover:bg-[#118C76] shadow-md shadow-[#16B296]/20 transition-all font-['Montserrat'] cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sending Link...</span>
                </>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center">
            <button
              type="button"
              onClick={() => setAuthView('login')}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Sign In</span>
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Success Screen */}
      {step === 'success' && (
        <div className="text-center py-4">
          <div className="w-14 h-14 bg-[#16B296]/10 text-[#16B296] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-[#16B296]" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Check Your Email
          </h2>
          <p className="text-xs text-slate-600 mt-2 max-w-xs mx-auto">
            We've sent a secure password reset link to <span className="font-semibold text-slate-800">{email}</span>. Open it to choose a new password.
          </p>

          <button
            type="button"
            onClick={() => setAuthView('login')}
            className="w-full mt-6 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#16B296] hover:bg-[#118C76] shadow-md shadow-[#16B296]/20 transition-all font-['Montserrat'] cursor-pointer"
          >
            <span>Proceed to Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </AuthLayout>
  );
};
