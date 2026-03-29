import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { authApi } from '../services/api';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const sendOtp = async () => {
    if (!email.trim()) {
      toast.error('Please enter your email');
      return;
    }
    setLoading(true);
    try {
      await authApi.forgotPassword({ email: email.trim().toLowerCase() });
      setSent(true);
      toast.success('If an account exists, we sent a 6-digit OTP.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await sendOtp();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-cyan-50/20 to-violet-50/20 dark:from-slate-900 dark:to-slate-800 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl shadow-2xl p-8"
      >
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-cyan-500 to-violet-500 bg-clip-text text-transparent">
            DevLancer
          </Link>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white mt-4">Forgot password</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            {sent ? 'Check your email for the 6-digit OTP' : 'Enter your email to receive a 6-digit OTP'}
          </p>
        </div>
        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-violet-500 text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <div className="text-center space-y-4">
            <div className="text-5xl">📧</div>
            <p className="text-slate-600 dark:text-slate-400">
              If an account exists for <strong>{email}</strong>, you will receive a password reset OTP shortly.
            </p>
            <Link
              to={`/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}`}
              className="inline-block px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-cyan-500 to-violet-500 text-white"
            >
              Enter OTP and Reset Password
            </Link>
            <button
              type="button"
              onClick={async () => {
                try {
                  setLoading(true);
                  await authApi.resendOtp({ email: email.trim().toLowerCase() });
                  toast.success('A new OTP has been sent if your email exists.');
                } catch (err) {
                  toast.error(err.response?.data?.error || 'Could not resend OTP');
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="text-cyan-500 hover:text-cyan-600 font-medium text-sm disabled:opacity-50"
            >
              {loading ? 'Please wait...' : 'Resend OTP'}
            </button>
          </div>
        )}
        <p className="text-center text-slate-600 dark:text-slate-400 mt-6">
          <Link to="/login" className="font-medium text-cyan-500 hover:text-cyan-600">
            Back to login
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
