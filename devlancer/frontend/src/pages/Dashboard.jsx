import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import toast from 'react-hot-toast';
import { dashboardApi, notificationsApi, applicationsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatsSkeleton } from '../components/LoadingSkeleton';

const CHART_COLORS = ['#0ea5e9', '#8b5cf6', '#22d3ee', '#a78bfa'];

export function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pendingModal, setPendingModal] = useState(false);
  const [pendingApps, setPendingApps] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  const isRequester = user?.role === 'REQUESTER';
  const isContributor = user?.role === 'CONTRIBUTOR';

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, nRes, uRes] = await Promise.all([
          dashboardApi.stats(),
          notificationsApi.list(5),
          notificationsApi.unreadCount(),
        ]);
        setStats(sRes.data);
        setNotifications(nRes.data);
        setUnreadCount(uRes.data);
      } catch (e) {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const markRead = async (id) => {
    try {
      await notificationsApi.markRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (_) {}
  };

  const openPendingModal = async () => {
    setPendingModal(true);
    setPendingLoading(true);
    try {
      const { data } = await applicationsApi.my({ status: 'PENDING' });
      setPendingApps(data);
    } catch {
      toast.error('Failed to load pending applications');
    } finally {
      setPendingLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">Dashboard</h1>
        <StatsSkeleton />
      </div>
    );
  }

  const contributorChartData = stats
    ? [
        { name: 'Completed', value: stats.totalTasksCompleted, fill: CHART_COLORS[0] },
        { name: 'Active', value: stats.activeTasks, fill: CHART_COLORS[1] },
        { name: 'Applications', value: stats.totalApplications, fill: CHART_COLORS[2] },
      ].filter((d) => d.value > 0)
    : [];

  const requesterChartData = stats
    ? [
        { name: 'Tasks', value: stats.createdTasksCount || 0, fill: CHART_COLORS[0] },
        { name: 'Internships', value: stats.createdInternshipsCount || 0, fill: CHART_COLORS[1] },
        { name: 'Applicants', value: stats.totalApplicantsReceived || 0, fill: CHART_COLORS[2] },
      ].filter((d) => d.value > 0)
    : [];

  const chartData = isRequester ? requesterChartData : contributorChartData;

  const statusBadge = (s) => {
    const colors = {
      AVAILABLE: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
      IN_PROGRESS: 'bg-amber-500/20 text-amber-600 dark:text-amber-400',
      SUBMITTED: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
      COMPLETED: 'bg-slate-500/20 text-slate-600 dark:text-slate-400',
      VERIFIED: 'bg-violet-500/20 text-violet-600 dark:text-violet-400',
      PENDING: 'bg-amber-500/20 text-amber-600 dark:text-amber-400',
      ACCEPTED: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
      REJECTED: 'bg-red-500/20 text-red-600 dark:text-red-400',
    };
    return colors[s] || 'bg-slate-200 text-slate-600';
  };

  const contributorStatCards = [
    { label: 'Tasks completed', value: stats?.totalTasksCompleted ?? 0 },
    { label: 'Verified completed tasks', value: stats?.verifiedTasksCompleted ?? 0 },
    { label: 'Active tasks', value: stats?.activeTasks ?? 0 },
    {
      label: 'Pending applications',
      value: stats?.pendingApplications ?? 0,
      clickable: true,
      onClick: openPendingModal,
    },
  ];

  const requesterStatCards = [
    { label: 'Created tasks', value: stats?.createdTasksCount ?? 0 },
    { label: 'Created internships', value: stats?.createdInternshipsCount ?? 0 },
    { label: 'Total applicants', value: stats?.totalApplicantsReceived ?? 0 },
  ];

  const statCards = isRequester ? requesterStatCards : contributorStatCards;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          Welcome back, {user?.name}
        </h1>
        <Link
          to="/marketplace"
          className="px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-cyan-500 to-violet-500 text-white"
        >
          Browse tasks
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={item.clickable ? item.onClick : undefined}
            className={`rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg ${
              item.clickable ? 'cursor-pointer hover:border-cyan-500/30 hover:shadow-xl transition-all' : ''
            }`}
          >
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {item.label}
              {item.clickable && <span className="ml-1 text-xs text-cyan-500">(click to view)</span>}
            </p>
            <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">{item.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Requester: Created Items */}
      {isRequester && stats?.createdItems && stats.createdItems.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Your Created Listings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {stats.createdItems.map((item) => (
              <Link key={item.id} to={`/task/${item.id}`}>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-lg ${item.type === 'INTERNSHIP' ? 'bg-violet-500/20 text-violet-600 dark:text-violet-400' : 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400'}`}>
                      {item.type === 'INTERNSHIP' ? 'Created Internship' : 'Created Task'}
                    </span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-lg ${statusBadge(item.status)}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="font-medium text-slate-800 dark:text-white text-sm line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {item.applicationCount} application{item.applicationCount !== 1 ? 's' : ''} · {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Estimated time: {item.estimatedTime || 'Not specified'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg"
        >
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Overview</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="value" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* Notifications */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Notifications</h2>
          {unreadCount > 0 && (
            <span className="text-sm text-cyan-500 font-medium">{unreadCount} unread</span>
          )}
        </div>
        {notifications.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400">No notifications yet.</p>
        ) : (
          <ul className="space-y-2">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={`flex items-start gap-2 p-3 rounded-xl ${!n.read ? 'bg-cyan-500/10 dark:bg-cyan-500/10' : 'bg-slate-50 dark:bg-slate-700/30'}`}
              >
                <span
                  className={`flex-1 text-sm text-slate-700 dark:text-slate-300 ${n.relatedTaskId ? 'cursor-pointer hover:text-cyan-600 dark:hover:text-cyan-400' : ''}`}
                  onClick={() => {
                    if (n.relatedTaskId) navigate(`/task/${n.relatedTaskId}`);
                  }}
                >
                  {n.message}
                  {n.relatedTaskId && (
                    <span className="ml-1 text-xs text-cyan-500">→ View</span>
                  )}
                </span>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markRead(n.id)}
                    className="text-xs text-cyan-500 hover:underline shrink-0"
                  >
                    Mark read
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Pending Applications Modal (Contributor only) */}
      <AnimatePresence>
        {pendingModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 w-full max-w-lg shadow-2xl max-h-[80vh] flex flex-col"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Pending Applications</h3>
                <button
                  type="button"
                  onClick={() => setPendingModal(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xl"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {pendingLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full" />
                  </div>
                ) : pendingApps.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-2">📋</div>
                    <p className="text-slate-500 dark:text-slate-400">No pending applications.</p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {pendingApps.map((app) => (
                      <li key={app.id}>
                        <Link
                          to={`/task/${app.taskId}`}
                          onClick={() => setPendingModal(false)}
                          className="block p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-lg ${app.taskType === 'INTERNSHIP' ? 'bg-violet-500/20 text-violet-600 dark:text-violet-400' : 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400'}`}>
                              {app.taskType}
                            </span>
                            <span className="text-xs font-medium px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400">
                              PENDING
                            </span>
                          </div>
                          <h4 className="font-medium text-slate-800 dark:text-white text-sm">{app.taskTitle}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            By {app.requesterName} · Applied {new Date(app.appliedAt).toLocaleDateString()}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
