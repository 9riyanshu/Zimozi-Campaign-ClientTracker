import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AuthLayout } from '../components/AuthLayout';
import { 
  Mail, 
  ArrowLeft, 
  ArrowRight, 
  Lock, 
  CheckCircle2, 
  KeyRound, 
  RefreshCw, 
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

export const ForgotPasswordView: React.FC = () => {
  const { setAuthView, resetPassword, addToast } = useApp();

  const [step, setStep] = useState<'request' | 'verify' | 'success'>('request');
  const [email, setEmail] = useState('demo@agency.com');
  const [verificationCode, setVerificationCode] = useState('');
  const [generatedCode] = useState('839210');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid work email.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep('verify');
      addToast('Reset Code Sent', `A verification code was sent to ${email}.`, 'info');
    }, 600);
  };

  const handleVerifyAndReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (verificationCode.trim().length !== 6) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep('success');
      resetPassword(email, newPassword);
    }, 600);
  };

  return (
    <AuthLayout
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
              Enter your registered work email and we'll send you a 6-digit verification code to reset your password.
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
                  <span>Sending Code...</span>
                </>
              ) : (
                <>
                  <span>Send Verification Code</span>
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

      {/* STEP 2: Enter OTP & New Password */}
      {step === 'verify' && (
        <div>
          <div className="mb-5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#16B296] mb-3">
              <Mail className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              Verify & Reset Password
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              We sent a 6-digit code to <span className="font-semibold text-slate-700">{email}</span>.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleVerifyAndReset} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full text-center tracking-widest font-mono text-sm py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#16B296]/30 focus:border-[#16B296]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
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
                  <span>Updating Password...</span>
                </>
              ) : (
                <>
                  <span>Reset & Update Password</span>
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setStep('request')}
              className="text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change email</span>
            </button>

            <button
              type="button"
              onClick={() => {
                addToast('New Code Sent', `Resent code to ${email}`, 'info');
              }}
              className="font-bold text-[#118C76] hover:underline cursor-pointer"
            >
              Resend code
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Success Screen */}
      {step === 'success' && (
        <div className="text-center py-4">
          <div className="w-14 h-14 bg-[#16B296]/10 text-[#16B296] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-[#16B296]" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Password Successfully Reset
          </h2>
          <p className="text-xs text-slate-600 mt-2 max-w-xs mx-auto">
            Your agency credentials have been updated. You can now sign in with your new password.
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
