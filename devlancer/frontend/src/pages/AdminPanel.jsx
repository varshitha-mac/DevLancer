import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { tasksApi } from '../services/api';
import { StatsSkeleton } from '../components/LoadingSkeleton';

export function AdminPanel() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await tasksApi.my();
        setTasks(data);
      } catch (e) {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const statusBadge = (s) => {
    const colors = {
      AVAILABLE: 'bg-emerald-500/20 text-emerald-600',
      IN_PROGRESS: 'bg-amber-500/20 text-amber-600',
      SUBMITTED: 'bg-blue-500/20 text-blue-600',
      COMPLETED: 'bg-slate-500/20 text-slate-600',
      VERIFIED: 'bg-violet-500/20 text-violet-600',
    };
    return colors[s] || '';
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Admin panel</h1>
        <StatsSkeleton />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Admin panel</h1>
      <p className="text-slate-600 dark:text-slate-400">
        Overview of tasks in the system. Admin-only actions (e.g. verify tasks) can be extended here.
      </p>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-800 dark:text-white">ID</th>
                <th className="px-4 py-3 font-semibold text-slate-800 dark:text-white">Title</th>
                <th className="px-4 py-3 font-semibold text-slate-800 dark:text-white">Type</th>
                <th className="px-4 py-3 font-semibold text-slate-800 dark:text-white">Status</th>
                <th className="px-4 py-3 font-semibold text-slate-800 dark:text-white">Requester</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-600">
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                    No tasks yet.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{task.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-white">{task.title}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{task.type}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-lg ${statusBadge(task.status)}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{task.requesterName}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
