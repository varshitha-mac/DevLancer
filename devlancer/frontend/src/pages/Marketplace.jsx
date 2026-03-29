import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { tasksApi } from '../services/api';
import { CardSkeleton } from '../components/LoadingSkeleton';

const STATUS_OPTIONS = ['', 'AVAILABLE', 'IN_PROGRESS', 'SUBMITTED', 'COMPLETED', 'VERIFIED'];
const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'TASK', label: 'Task' },
  { value: 'INTERNSHIP', label: 'Internship' },
];

export function Marketplace() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data } = await tasksApi.list({
        search: search || undefined,
        type: type || undefined,
        status: status || undefined,
        page,
        size: 12,
      });
      setTasks(data.content);
      setTotalPages(data.totalPages);
    } catch (e) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [page, type, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    fetchTasks();
  };

  const statusBadge = (s) => {
    const colors = {
      AVAILABLE: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
      IN_PROGRESS: 'bg-amber-500/20 text-amber-600 dark:text-amber-400',
      SUBMITTED: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
      COMPLETED: 'bg-slate-500/20 text-slate-600 dark:text-slate-400',
      VERIFIED: 'bg-violet-500/20 text-violet-600 dark:text-violet-400',
    };
    return colors[s] || 'bg-slate-200 text-slate-600';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Marketplace</h1>

      <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks..."
          className="flex-1 min-w-[200px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white"
        >
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s || 'all'} value={s}>{s || 'All statuses'}</option>
          ))}
        </select>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl font-medium bg-cyan-500 text-white hover:bg-cyan-600"
        >
          Search
        </button>
      </form>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          <AnimatePresence mode="wait">
            {tasks.length === 0 ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-slate-500 dark:text-slate-400"
              >
                No tasks found. Try different filters or create one.
              </motion.p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tasks.map((task, i) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Link to={`/task/${task.id}`}>
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg hover:shadow-xl hover:border-cyan-500/30 transition-all h-full flex flex-col">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="text-xs font-medium px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                            {task.type}
                          </span>
                          <span className={`text-xs font-medium px-2 py-1 rounded-lg ${statusBadge(task.status)}`}>
                            {task.status.replace('_', ' ')}
                          </span>
                        </div>
                        <h3 className="font-semibold text-slate-800 dark:text-white line-clamp-2">{task.title}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 flex-1">
                          {task.description || 'No description'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                          {task.requesterName} · {task.applicationCount ?? 0} applications
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                          Estimated time: {task.estimatedTime || 'Not specified'}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-slate-600 dark:text-slate-400">
                {page + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
