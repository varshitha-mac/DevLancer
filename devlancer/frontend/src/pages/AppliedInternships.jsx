import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { applicationsApi } from '../services/api';
import { CardSkeleton } from '../components/LoadingSkeleton';

export function AppliedInternships() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await applicationsApi.my({ type: 'INTERNSHIP' });
        setApplications(data);
      } catch (e) {
        toast.error('Failed to load applied internships');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const statusBadge = (s) => {
    const colors = {
      PENDING: 'bg-amber-500/20 text-amber-600 dark:text-amber-400',
      ACCEPTED: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
      REJECTED: 'bg-red-500/20 text-red-600 dark:text-red-400',
    };
    return colors[s] || 'bg-slate-200 text-slate-600';
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Applied Internships</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Applied Internships</h1>

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-12 shadow-lg text-center">
          <div className="text-5xl mb-4">📋</div>
          <p className="text-slate-500 dark:text-slate-400 text-lg">No internship applications yet.</p>
          <Link
            to="/marketplace"
            className="inline-block mt-4 px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-cyan-500 to-violet-500 text-white"
          >
            Browse internships
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {applications.map((app, i) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Link to={`/task/${app.taskId}`}>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg hover:shadow-xl hover:border-cyan-500/30 transition-all h-full flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs font-medium px-2 py-1 rounded-lg bg-violet-500/20 text-violet-600 dark:text-violet-400">
                      INTERNSHIP
                    </span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-lg ${statusBadge(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-slate-800 dark:text-white line-clamp-2">{app.taskTitle}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Posted by {app.requesterName}</p>
                  {app.coverMessage && (
                    <p className="text-sm text-slate-500 dark:text-slate-500 mt-2 line-clamp-2 italic">
                      "{app.coverMessage}"
                    </p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-500 mt-auto pt-3">
                    Applied {new Date(app.appliedAt).toLocaleDateString()}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
