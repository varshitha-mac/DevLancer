import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { tasksApi, applicationsApi, certificatesApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { CertificateModal } from '../components/CertificateModal';

const STATUS_FLOW = ['AVAILABLE', 'IN_PROGRESS', 'SUBMITTED', 'COMPLETED', 'VERIFIED'];

export function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyModal, setApplyModal] = useState(false);
  const [coverMessage, setCoverMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [submitModal, setSubmitModal] = useState(false);
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [screenshotFiles, setScreenshotFiles] = useState([]);
  const [certificateModalOpen, setCertificateModalOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  const isRequester = task && user && task.requesterId === user.userId;
  const isContributor = task && user && task.contributorId === user.userId;
  const canApply = task?.status === 'AVAILABLE' && user?.role === 'CONTRIBUTOR' && !task.contributorId && !alreadyApplied;

  const fetchTaskCertificate = async () => {
    try {
      const { data } = await certificatesApi.byTask(id);
      setSelectedCertificate(data);
      return data;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await tasksApi.getById(id);
        setTask(data);
        if (data.requesterId === user?.userId) {
          const appRes = await applicationsApi.byTask(id);
          setApplications(appRes.data);
        }
        if (user?.role === 'CONTRIBUTOR') {
          const { data: applied } = await applicationsApi.hasApplied(id);
          setAlreadyApplied(applied);
        }
        if (data.status === 'SUBMITTED' || data.status === 'COMPLETED' || data.status === 'VERIFIED' || data.contributorId === user?.userId || data.requesterId === user?.userId) {
          try {
            const submissionRes = await tasksApi.getSubmission(id);
            setSubmission(submissionRes.data);
          } catch {
            setSubmission(null);
          }
        }
        if (data.status === 'COMPLETED' || data.status === 'VERIFIED') {
          await fetchTaskCertificate();
        } else {
          setSelectedCertificate(null);
        }
      } catch (e) {
        toast.error('Task not found');
        navigate('/marketplace');
      } finally {
        setLoading(false);
      }
    };
    if (id && user) load();
  }, [id, user?.userId]);

  const handleApply = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await applicationsApi.apply({ taskId: Number(id), coverMessage });
      toast.success('Application submitted');
      setApplyModal(false);
      setCoverMessage('');
      setAlreadyApplied(true);
      const { data } = await tasksApi.getById(id);
      setTask(data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Apply failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplicationStatus = async (applicationId, status) => {
    setStatusUpdating(true);
    try {
      await applicationsApi.updateStatus(applicationId, { status });
      toast.success(status === 'ACCEPTED' ? 'Application accepted' : 'Application rejected');
      const appRes = await applicationsApi.byTask(id);
      setApplications(appRes.data);
      const { data } = await tasksApi.getById(id);
      setTask(data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleTaskStatus = async (newStatus) => {
    setStatusUpdating(true);
    try {
      await tasksApi.updateStatus(id, { status: newStatus });
      toast.success('Status updated');
      const { data } = await tasksApi.getById(id);
      setTask(data);
      if (newStatus === 'COMPLETED' || newStatus === 'VERIFIED') {
        const certificate = await fetchTaskCertificate();
        if (certificate) {
          setCertificateModalOpen(true);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally {
      setStatusUpdating(false);
    }
  };

  const validateScreenshots = (files) => {
    if (!files.length) return 'At least one screenshot is required.';
    for (const file of files) {
      const isValidType = ['image/jpeg', 'image/png'].includes(file.type);
      if (!isValidType) return `${file.name}: only JPG/JPEG/PNG files are allowed.`;
      if (file.size >= 5 * 1024 * 1024) return `${file.name}: file must be smaller than 5 MB.`;
    }
    return null;
  };

  const handleSubmitProject = async (e) => {
    e.preventDefault();
    const validationError = validateScreenshots(screenshotFiles);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      if (submissionNotes.trim()) formData.append('notes', submissionNotes.trim());
      screenshotFiles.forEach((file) => formData.append('screenshots', file));
      const { data } = await tasksApi.submitProject(id, formData);
      setSubmission(data);
      setSubmitModal(false);
      setSubmissionNotes('');
      setScreenshotFiles([]);
      toast.success('Project submitted for requester review.');
      const taskRes = await tasksApi.getById(id);
      setTask(taskRes.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Project submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <CardSkeleton />;
  if (!task) return null;

  const statusBadge = (s) => {
    const colors = {
      AVAILABLE: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
      IN_PROGRESS: 'bg-amber-500/20 text-amber-600 dark:text-amber-400',
      SUBMITTED: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
      COMPLETED: 'bg-slate-500/20 text-slate-600 dark:text-slate-400',
      VERIFIED: 'bg-violet-500/20 text-violet-600 dark:text-violet-400',
    };
    return colors[s] || '';
  };

  const nextStatus = () => {
    const idx = STATUS_FLOW.indexOf(task.status);
    if (idx < 0 || idx >= STATUS_FLOW.length - 1) return null;
    return STATUS_FLOW[idx + 1];
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 md:p-8 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <span className="text-sm font-medium px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
              {task.type}
            </span>
            <span className={`ml-2 text-sm font-medium px-2 py-1 rounded-lg ${statusBadge(task.status)}`}>
              {task.status.replace('_', ' ')}
            </span>
          </div>
          {canApply && (
            <button
              type="button"
              onClick={() => setApplyModal(true)}
              className="px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-cyan-500 to-violet-500 text-white"
            >
              Apply
            </button>
          )}
          {alreadyApplied && user?.role === 'CONTRIBUTOR' && (
            <span className="px-4 py-2 rounded-xl font-medium bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-default">
              Already Applied
            </span>
          )}
        </div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{task.title}</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">By {task.requesterName}</p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          <strong>Estimated time:</strong> {task.estimatedTime}
        </p>
        {task.description && (
          <p className="mt-4 text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{task.description}</p>
        )}
        {task.skillsRequired && (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            <strong>Skills:</strong> {task.skillsRequired}
          </p>
        )}
        {task.contributorName && (
          <p className="mt-2 text-sm">Assigned to: <strong>{task.contributorName}</strong></p>
        )}
        {isRequester && task.status === 'AVAILABLE' && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => navigate(`/task/${task.id}/edit`)}
              className="px-4 py-2 rounded-xl font-medium border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/40"
            >
              Edit Listing
            </button>
          </div>
        )}

        {isRequester && (task.status === 'SUBMITTED' || task.status === 'COMPLETED') && nextStatus() && (
          <div className="mt-6">
            <button
              type="button"
              disabled={statusUpdating}
              onClick={() => handleTaskStatus(nextStatus())}
              className="px-4 py-2 rounded-xl font-medium bg-cyan-500 text-white disabled:opacity-50"
            >
              Mark as {nextStatus().replace('_', ' ')}
            </button>
          </div>
        )}
        {isContributor && task.status === 'IN_PROGRESS' && (
          <div className="mt-6">
            <button
              type="button"
              disabled={statusUpdating}
              onClick={() => setSubmitModal(true)}
              className="px-4 py-2 rounded-xl font-medium bg-cyan-500 text-white disabled:opacity-50"
            >
              Submit Project
            </button>
          </div>
        )}
      </div>

      {(isRequester || isContributor || user?.role === 'ADMIN') && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-3">Project Submission Screenshots</h2>
          {!submission ? (
            <p className="text-slate-500 dark:text-slate-400">
              No submission screenshots uploaded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {submission.notes && (
                <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                  <strong>Submission notes:</strong> {submission.notes}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {submission.screenshots?.map((ss) => (
                  <a key={ss.id} href={`${import.meta.env.VITE_API_URL || 'http://localhost:8080'}${ss.filePath}`} target="_blank" rel="noreferrer" className="group">
                    <img
                      src={`${import.meta.env.VITE_API_URL || 'http://localhost:8080'}${ss.filePath}`}
                      alt={ss.originalName}
                      className="w-full h-40 object-cover rounded-xl border border-slate-200 dark:border-slate-700 group-hover:opacity-90 transition-opacity"
                    />
                  </a>
                ))}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Submitted {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : ''}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Applicants section for requester */}
      {isRequester && applications.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 backdrop-blur p-6 shadow-lg">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Applicants</h2>
          <ul className="space-y-3">
            {applications.map((app) => (
              <li
                key={app.id}
                className="flex flex-wrap items-start justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-700/30"
              >
                <div className="flex-1">
                  <p className="font-medium text-slate-800 dark:text-white">{app.contributorName}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{app.contributorEmail}</p>
                  {app.coverMessage && (
                    <div className="mt-2 p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Cover message:</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{app.coverMessage}</p>
                    </div>
                  )}
                  <p className="text-xs text-slate-400 mt-2">Applied {new Date(app.appliedAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {app.status === 'PENDING' && (
                    <>
                      <button
                        type="button"
                        disabled={statusUpdating}
                        onClick={() => handleApplicationStatus(app.id, 'ACCEPTED')}
                        className="px-3 py-1.5 rounded-lg font-medium bg-emerald-500 text-white text-sm"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={statusUpdating}
                        onClick={() => handleApplicationStatus(app.id, 'REJECTED')}
                        className="px-3 py-1.5 rounded-lg font-medium bg-slate-400 text-white text-sm"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {app.status !== 'PENDING' && (
                    <span className={`text-sm px-2 py-1 rounded ${statusBadge(app.status)}`}>
                      {app.status}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Apply modal */}
      {applyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 w-full max-w-md shadow-2xl"
          >
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Apply to this task</h3>
            <form onSubmit={handleApply}>
              <textarea
                value={coverMessage}
                onChange={(e) => setCoverMessage(e.target.value)}
                placeholder="Cover message (optional)"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white resize-none"
                rows={4}
              />
              <div className="flex gap-2 mt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 rounded-xl font-medium bg-cyan-500 text-white disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit'}
                </button>
                <button
                  type="button"
                  onClick={() => setApplyModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Submit project modal */}
      {submitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 w-full max-w-lg shadow-2xl"
          >
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Submit Project</h3>
            <form onSubmit={handleSubmitProject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Screenshots of the Project *</label>
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={(e) => setScreenshotFiles(Array.from(e.target.files || []))}
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm"
                  required
                />
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Upload JPG/PNG screenshots, each below 5 MB.</p>
                {screenshotFiles.length > 0 && (
                  <ul className="mt-2 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    {screenshotFiles.map((file) => (
                      <li key={file.name + file.size}>{file.name} ({Math.round(file.size / 1024)} KB)</li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Submission notes (optional)</label>
                <textarea
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  rows={4}
                  placeholder="Briefly describe what you completed."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white resize-none"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 rounded-xl font-medium bg-cyan-500 text-white disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit for Verification'}
                </button>
                <button
                  type="button"
                  onClick={() => setSubmitModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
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
