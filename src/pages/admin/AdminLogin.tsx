import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import { Logo } from '../../components/Logo.tsx';
import { Lock, Mail, ArrowRight, KeyRound, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('samanhasni5@gmail.com'); 
  const [password, setPassword] = useState('samanhasni123');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forgot password modal state
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('samanhasni5@gmail.com');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'submit'>('request');
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      login(data.token, data.user);
      navigate('/admin');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials or connection error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetMessage(null);

    try {
      const res = await fetch('/api/admin/request-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset request failed');

      if (data.resetToken) {
        setResetToken(data.resetToken);
        setResetStep('submit');
        setResetMessage('Reset authorization token generated. Enter your new password below.');
      } else {
        setResetMessage(data.message);
      }
    } catch (err: any) {
      setResetError(err.message || 'Could not request reset.');
    }
  };

  const handlePerformReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    try {
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');

      setPassword(newPassword);
      setResetMessage('Password updated successfully! You can now log in.');
      setTimeout(() => {
        setResetModalOpen(false);
        setResetStep('request');
        setResetToken('');
        setNewPassword('');
      }, 2000);
    } catch (err: any) {
      setResetError(err.message || 'Reset failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F2FBF7] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <Link to="/" className="inline-block">
          <Logo size="lg" />
        </Link>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#153957]">
          Administrator Portal
        </h2>
        <p className="text-xs text-[#64746F]">
          Secure login for Roshnik Herbals website & catalog management
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl border border-[#D9E8E1] shadow-md space-y-6">
          {/* Owner Credentials Notice */}
          <div className="p-3.5 rounded-xl bg-[#F2FBF7] border border-[#B9F0DF] text-xs text-[#153957] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#294C45]">
              <ShieldCheck className="w-4 h-4" />
              <span>Owner Access Configured</span>
            </div>
            <p className="text-[#64746F] leading-tight">
              Pre-filled with your administrator credentials: <br />
              <strong className="text-[#153957]">samanhasni5@gmail.com</strong> / <strong className="text-[#153957]">samanhasni123</strong>
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#153957] mb-1">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64746F]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@RoshnikHerbal'ss.com"
                  className="w-full text-xs pl-10 pr-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-[#153957]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setResetModalOpen(true)}
                  className="text-[11px] font-medium text-[#294C45] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64746F]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs pl-10 pr-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg transition-colors shadow-sm disabled:opacity-50"
            >
              {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 border-t border-[#D9E8E1]">
            <Link
              to="/"
              className="text-xs text-[#64746F] hover:text-[#153957] transition-colors"
            >
              ← Back to Public Website
            </Link>
          </div>
        </div>
      </div>

      {/* Password Reset Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#D9E8E1] max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#D9E8E1] pb-3">
              <div className="flex items-center gap-2 text-[#153957]">
                <KeyRound className="w-5 h-5 text-[#294C45]" />
                <h3 className="font-serif text-lg font-bold">Administrator Password Reset</h3>
              </div>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="text-[#64746F] hover:text-[#153957] font-bold"
              >
                ✕
              </button>
            </div>

            {resetMessage && (
              <div className="p-3 text-xs bg-[#F2FBF7] text-[#294C45] rounded-lg border border-[#B9F0DF] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{resetMessage}</span>
              </div>
            )}

            {resetError && (
              <div className="p-3 text-xs bg-red-50 text-red-700 rounded-lg border border-red-200">
                {resetError}
              </div>
            )}

            {resetStep === 'request' ? (
              <form onSubmit={handleRequestReset} className="space-y-4">
                <p className="text-xs text-[#64746F]">
                  Enter your administrator email to generate a secure reset token.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#64746F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg"
                  >
                    Generate Token
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handlePerformReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    Reset Token
                  </label>
                  <input
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#153957] mb-1">
                    New Password (min 8 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    className="w-full text-xs px-3.5 py-2.5 rounded-lg border border-[#D9E8E1] focus:ring-2 focus:ring-[#153957] outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#64746F]"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#153957] hover:bg-[#294C45] rounded-lg"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
