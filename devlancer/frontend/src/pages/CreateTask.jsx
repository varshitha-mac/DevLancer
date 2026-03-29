import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { tasksApi } from '../services/api';

const TYPES = [
  { value: 'TASK', label: 'Task' },
  { value: 'INTERNSHIP', label: 'Internship' },
];

export function CreateTask() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('TASK');
  const [skillsRequired, setSkillsRequired] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingTask, setLoadingTask] = useState(false);

  useEffect(() => {
    const loadTask = async () => {
      if (!isEditMode) return;
      setLoadingTask(true);
      try {
        const { data } = await tasksApi.getById(id);
        setTitle(data.title || '');
        setDescription(data.description || '');
        setType(data.type || 'TASK');
        setSkillsRequired(data.skillsRequired || '');
        setEstimatedTime(data.estimatedTime || '');
      } catch {
        toast.error('Failed to load task');
        navigate('/marketplace');
      } finally {
        setLoadingTask(false);
      }
    };
    loadTask();
  }, [id, isEditMode, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!estimatedTime.trim()) {
      toast.error('Estimated time is required');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        type,
        skillsRequired: skillsRequired.trim() || null,
        estimatedTime: estimatedTime.trim(),
      };
      const { data } = isEditMode
        ? await tasksApi.update(id, payload)
        : await tasksApi.create(payload);
      toast.success(isEditMode ? 'Task updated' : 'Task created');
      navigate(`/task/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || `Failed to ${isEditMode ? 'update' : 'create'} task`);
    } finally {
      setLoading(false);
    }
  };

  if (loadingTask) {
    return <div className="text-slate-500 dark:text-slate-400">Loading task...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-2xl mx-auto"
    >
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-6">
        {isEditMode ? 'Edit task or internship' : 'Create task or internship'}
      </h1>
      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 md:p-8 shadow-lg space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            placeholder="e.g. Build REST API for inventory"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
            rows={5}
            placeholder="Describe the task or internship..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Skills required (comma-separated)</label>
          <input
            type="text"
            value={skillsRequired}
            onChange={(e) => setSkillsRequired(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            placeholder="e.g. Java, Spring Boot, REST"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Estimated Time *</label>
          <input
            type="text"
            value={estimatedTime}
            onChange={(e) => setEstimatedTime(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            placeholder="e.g. 2 weeks, 10 days, 40 hours"
            required
          />
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Help contributors understand expected delivery time.
          </p>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-violet-500 text-white hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            {loading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update' : 'Create')}
          </button>
          <button
            type="button"
            onClick={() => navigate('/marketplace')}
            className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
        </div>
      </form>
    </motion.div>
  );
}
