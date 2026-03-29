import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const navItems = (user) => [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/marketplace', label: 'Marketplace', icon: '🛒' },
  ...(user?.role === 'REQUESTER' || user?.role === 'ADMIN'
    ? [{ to: '/create-task', label: 'Create Task', icon: '➕' }]
    : []),
  ...(user?.role === 'CONTRIBUTOR'
    ? [{ to: '/applied-internships', label: 'Applied Internships', icon: '📝' }]
    : []),
  ...(user?.role === 'CONTRIBUTOR' || user?.role === 'ADMIN'
    ? [{ to: '/portfolio', label: 'Portfolio', icon: '📁' }]
    : []),
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

const adminItem = { to: '/admin', label: 'Admin', icon: '🛡️' };

export function Sidebar() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className="fixed left-0 top-0 z-40 w-64 h-screen border-r border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl hidden md:block">
      <div className="flex flex-col h-full">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <NavLink to="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-cyan-500 to-violet-500 bg-clip-text text-transparent">
              DevLancer
            </span>
          </NavLink>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems(user).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-violet-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
          {user?.role === 'ADMIN' && (
            <NavLink
              to={adminItem.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  isActive
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                }`
              }
            >
              <span className="text-lg">{adminItem.icon}</span>
              {adminItem.label}
            </NavLink>
          )}
        </nav>
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            {dark ? '☀️ Light' : '🌙 Dark'}
          </button>
          <div className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400 truncate" title={user?.email}>
            {user?.name} · {user?.role}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-4 py-2 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}
