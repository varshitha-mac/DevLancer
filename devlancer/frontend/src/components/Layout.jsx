import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Chatbot } from './Chatbot';
import { motion } from 'framer-motion';

export function Layout() {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
      <Sidebar />
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="flex-1 overflow-auto ml-0 md:ml-64 min-h-screen"
      >
        <div className="p-4 md:p-6 lg:p-8">
          <Outlet />
        </div>
      </motion.main>
      <Chatbot />
    </div>
  );
}
