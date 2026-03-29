import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { certificatesApi, tasksApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { CertificateModal } from '../components/CertificateModal';

export function Portfolio() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const userId = user?.userId;
        if (!userId) return;
        const [portfolioRes, certRes] = await Promise.all([
          tasksApi.portfolio(userId),
          certificatesApi.my(),
        ]);
        setTasks(portfolioRes.data);
        setCertificates(certRes.data);
      } catch (e) {
        toast.error('Failed to load portfolio');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.userId]);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Portfolio</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  const statusBadge = (s) => {
    const colors = {
      COMPLETED: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
      VERIFIED: 'bg-violet-500/20 text-violet-600 dark:text-violet-400',
    };
    return colors[s] || 'bg-slate-200 text-slate-600';
  };

  const skillsList = tasks
    .flatMap((t) => (t.skillsRequired || '').split(',').map((s) => s.trim()).filter(Boolean))
    .filter((s, i, a) => a.indexOf(s) === i);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Portfolio</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Completed tasks and internships— your verified experience.
        </p>
      </div>

      {skillsList.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3">Skills gained</h2>
          <div className="flex flex-wrap gap-2">
            {skillsList.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-sm font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3">Certificates & Badges</h2>
        {certificates.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400">No certificates yet. Complete and verify tasks to earn them.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {certificates.map((cert) => (
              <div key={cert.id} className="rounded-xl p-4 border border-violet-200 dark:border-violet-700 bg-gradient-to-br from-violet-50 to-cyan-50 dark:from-slate-800 dark:to-slate-700">
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">Certificate</p>
                <p className="mt-1 font-semibold text-slate-800 dark:text-white">{cert.taskTitle}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{cert.certificateMessage}</p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString() : ''}</p>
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

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-12 text-center">
          <p className="text-slate-500 dark:text-slate-400">No completed tasks yet.</p>
          <Link to="/marketplace" className="inline-block mt-4 text-cyan-500 font-medium hover:underline">
            Browse marketplace
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={`/task/${task.id}`}>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg hover:shadow-xl hover:border-cyan-500/30 transition-all h-full">
                  <span className={`text-xs font-medium px-2 py-1 rounded-lg ${statusBadge(task.status)}`}>
                    {task.status}
                  </span>
                  <h3 className="font-semibold text-slate-800 dark:text-white mt-2">{task.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{task.type}</p>
                  {task.skillsRequired && (
                    <p className="text-xs text-slate-500 dark:text-slate-500 mt-2 truncate">{task.skillsRequired}</p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                    Estimated time: {task.estimatedTime}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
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
