import { motion } from 'framer-motion';

/**
 * Reusable loading skeleton for cards and lists.
 */
export function CardSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0.6 }}
      animate={{ opacity: 1 }}
      className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 animate-pulse"
    >
      <div className="h-5 bg-slate-200 dark:bg-slate-600 rounded w-3/4 mb-4" />
      <div className="h-3 bg-slate-200 dark:bg-slate-600 rounded w-full mb-2" />
      <div className="h-3 bg-slate-200 dark:bg-slate-600 rounded w-5/6 mb-4" />
      <div className="flex gap-2 mt-4">
        <div className="h-8 bg-slate-200 dark:bg-slate-600 rounded-lg w-20" />
        <div className="h-8 bg-slate-200 dark:bg-slate-600 rounded-lg w-24" />
      </div>
    </motion.div>
  );
}

export function TableRowSkeleton() {
  return (
    <tr className="animate-pulse">
      <td className="px-4 py-3"><div className="h-4 bg-slate-200 dark:bg-slate-600 rounded w-24" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-slate-200 dark:bg-slate-600 rounded w-32" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-slate-200 dark:bg-slate-600 rounded w-20" /></td>
    </tr>
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 animate-pulse"
        >
          <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded w-24 mb-4" />
          <div className="h-8 bg-slate-200 dark:bg-slate-600 rounded w-16" />
        </motion.div>
      ))}
    </div>
  );
}
