import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function Landing() {
  const { isAuthenticated } = useAuth();
  const { dark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50/30 to-violet-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      <header className="flex items-center justify-between px-6 py-4 md:px-12">
        <span className="text-xl font-bold bg-gradient-to-r from-cyan-500 to-violet-500 bg-clip-text text-transparent">
          DevLancer
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur border border-slate-200 dark:border-slate-600"
          >
            {dark ? '☀️' : '🌙'}
          </button>
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-cyan-500 to-violet-500 text-white shadow-lg shadow-cyan-500/25"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 rounded-xl font-medium text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-700/50">
                Log in
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-cyan-500 to-violet-500 text-white shadow-lg shadow-cyan-500/25"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 md:px-12 pt-16 pb-24">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-slate-800 dark:text-white mb-6 leading-tight">
            Micro-internships & tasks.
            <br />
            <span className="bg-gradient-to-r from-cyan-500 to-violet-500 bg-clip-text text-transparent">
              One ecosystem.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10">
            Bridge the experience gap. Post tasks or internships, apply as a contributor, and build a verified portfolio.
          </p>
          {!isAuthenticated && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap justify-center gap-4"
            >
              <Link
                to="/signup"
                className="px-8 py-4 rounded-2xl font-semibold text-lg bg-gradient-to-r from-cyan-500 to-violet-500 text-white shadow-xl shadow-cyan-500/30 hover:shadow-cyan-500/40 transition-shadow"
              >
                Get started
              </Link>
              <Link
                to="/marketplace"
                className="px-8 py-4 rounded-2xl font-semibold text-lg border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-700/50"
              >
                Browse tasks
              </Link>
            </motion.div>
          )}
        </motion.section>

        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-24 grid md:grid-cols-3 gap-8"
        >
          {[
            {
              title: 'Verified portfolio',
              desc: 'Complete tasks and internships to build a trackable, verified portfolio.',
              icon: '📁',
            },
            {
              title: 'Centralized marketplace',
              desc: 'One place to post and discover technical tasks and micro-internships.',
              icon: '🛒',
            },
            {
              title: 'Accountability workflow',
              desc: 'Status lifecycle from available to verified keeps everyone on track.',
              icon: '✅',
            },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/50 backdrop-blur-xl p-6 shadow-lg hover:shadow-xl transition-shadow"
            >
              <span className="text-4xl mb-4 block">{item.icon}</span>
              <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">{item.title}</h3>
              <p className="text-slate-600 dark:text-slate-400">{item.desc}</p>
            </motion.div>
          ))}
        </motion.section>
      </main>
    </div>
  );
}
