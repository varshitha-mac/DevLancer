import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authApi, certificatesApi } from '../services/api';
import { CertificateModal } from '../components/CertificateModal';

export function Settings() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [loadingCertificates, setLoadingCertificates] = useState(false);
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  const showRequesterCertificates = user?.role === 'REQUESTER';

  useEffect(() => {
    const loadCertificates = async () => {
      if (!showRequesterCertificates) return;
      setLoadingCertificates(true);
      try {
        const { data } = await certificatesApi.my();
        setCertificates(data);
      } catch {
        toast.error('Failed to load certificates/badges');
      } finally {
        setLoadingCertificates(false);
      }
    };
    loadCertificates();
  }, [showRequesterCertificates]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill all fields');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword, confirmPassword });
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h1>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Account Information</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-20">Name</span>
            <span className="text-slate-800 dark:text-white">{user?.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-20">Email</span>
            <span className="text-slate-800 dark:text-white">{user?.email}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400 w-20">Role</span>
            <span className="text-sm font-medium px-2 py-1 rounded-lg bg-cyan-500/20 text-cyan-600 dark:text-cyan-400">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Change Password</h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New password (min 6)</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm new password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-violet-500 text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            {loading ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </div>

      {showRequesterCertificates && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-1">View Certificates</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Certificates generated from tasks/internships you verified.
          </p>
          {loadingCertificates ? (
            <p className="text-slate-500 dark:text-slate-400">Loading certificates...</p>
          ) : certificates.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400">No certificates issued yet.</p>
          ) : (
            <div className="space-y-3">
              {certificates.map((cert) => (
                <div key={cert.id} className="rounded-xl p-4 border border-violet-200 dark:border-violet-700 bg-gradient-to-r from-violet-50 to-cyan-50 dark:from-slate-800 dark:to-slate-700">
                  <p className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">Certificate</p>
                  <p className="font-semibold text-slate-800 dark:text-white">{cert.taskTitle}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">Contributor: {cert.contributorName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString() : ''}</p>
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCertificate(cert);
                        setCertificateModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg text-sm font-medium bg-cyan-500 text-white"
                    >
                      View and Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <CertificateModal
        open={certificateModalOpen}
        onClose={() => setCertificateModalOpen(false)}
        certificate={selectedCertificate}
      />
    </motion.div>
  );
}
