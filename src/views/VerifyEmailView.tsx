import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AuthLayout } from '../components/AuthLayout';
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  ShieldCheck
} from 'lucide-react';

export const VerifyEmailView: React.FC = () => {
  const { currentUser, resendVerificationEmail, checkEmailVerified, logout } = useApp();
  const [error, setError] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [cooldown, setCooldown] = useState(60);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const checkEmailVerifiedRef = React.useRef(checkEmailVerified);
  checkEmailVerifiedRef.current = checkEmailVerified;

  useEffect(() => {
    const poll = window.setInterval(() => {
      void checkEmailVerifiedRef.current({ silent: true });
    }, 5000);

    const onFocus = () => {
      void checkEmailVerifiedRef.current({ silent: true });
    };
    window.addEventListener('focus', onFocus);

    return () => {
      window.clearInterval(poll);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const handleResend = async () => {
    if (cooldown > 0) return;
    setError(null);
    setIsResending(true);
    const res = await resendVerificationEmail();
    setIsResending(false);
    if (res.success) {
      setCooldown(60);
    } else if (res.error) {
      setError(res.error);
    }
  };

  const handleCheck = async () => {
    setError(null);
    setIsChecking(true);
    const verified = await checkEmailVerified();
    setIsChecking(false);
    if (!verified) {
      setError('Your email is not verified yet. Open the link in your inbox, then try again.');
    }
  };

  return (
    <AuthLayout
      scene="campaign"
      title="Verify Your Email"
      subtitle="Confirm your work email with Firebase so we can open your agency workspace."
    >
      <div className="text-center py-1">
        <div className="w-14 h-14 bg-[#16B296]/10 text-[#16B296] rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-8 h-8 text-[#16B296]" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Check Your Inbox</h2>
        <p className="text-xs text-slate-600 mt-2 max-w-xs mx-auto">
          We sent a Firebase verification link to{' '}
          <span className="font-semibold text-slate-800">{currentUser.email || 'your email'}</span>.
          Open it, then return here to continue.
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleCheck}
          disabled={isChecking}
          className="w-full mt-6 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#16B296] hover:bg-[#118C76] shadow-md shadow-[#16B296]/20 transition-all font-['Montserrat'] cursor-pointer disabled:opacity-50"
        >
          {isChecking ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Checking...</span>
            </>
          ) : (
            <>
              <span>I've Verified My Email</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleResend}
          disabled={isResending || cooldown > 0}
          className="w-full mt-3 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-[#118C76] bg-[#16B296]/10 hover:bg-[#16B296]/15 transition-all font-['Montserrat'] cursor-pointer disabled:opacity-50"
        >
          {isResending ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Mail className="w-4 h-4" />
              <span>{cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend Verification Email'}</span>
            </>
          )}
        </button>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center">
          <button
            type="button"
            onClick={() => logout()}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Use a different account</span>
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};
