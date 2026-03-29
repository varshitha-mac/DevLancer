import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { downloadCertificateAsPdf } from '../utils/certificateGenerator';

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString();
}

export function CertificateModal({ open, onClose, certificate }) {
  const previewRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const fileName = useMemo(() => {
    const title = (certificate?.taskTitle || 'certificate').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    return `${title}-${certificate?.certificateCode || 'devlancer'}.pdf`;
  }, [certificate]);

  const handleDownload = async () => {
    if (!certificate) return;
    setDownloading(true);
    try {
      await downloadCertificateAsPdf(previewRef.current, fileName);
      toast.success('Certificate downloaded');
    } catch (error) {
      toast.error(error?.message || 'Certificate download failed');
    } finally {
      setDownloading(false);
    }
  };

  if (!open || !certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-6xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 md:p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-800 dark:text-white">Completion Certificate</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Certificate ID: {certificate.certificateCode}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300"
          >
            Close
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-3 overflow-auto">
          <div
            ref={previewRef}
            className="relative mx-auto w-full max-w-[1123px] aspect-[1123/794] bg-white rounded-lg overflow-hidden"
          >
            <img
              src="/certificate-template.png"
              alt="Certificate template"
              className="absolute inset-0 w-full h-full object-cover"
              crossOrigin="anonymous"
            />
            <div className="absolute inset-0 text-slate-900">
              <div className="absolute left-1/2 -translate-x-1/2 top-[43%] w-[72%] text-center">
                <p className="text-[1.1vw] tracking-[0.2em] uppercase font-semibold text-slate-700">Presented To</p>
                <h2 className="mt-[0.8vw] text-[2.6vw] font-bold">{certificate.recipientName || certificate.contributorName}</h2>
              </div>

              <div className="absolute left-1/2 -translate-x-1/2 top-[58%] w-[70%] text-center">
                <p className="text-[1.1vw] font-medium">
                  For successfully completing
                </p>
                <p className="mt-[0.5vw] text-[1.4vw] font-semibold">
                  {certificate.taskTitle}
                </p>
              </div>

              <div className="absolute left-[14%] bottom-[12%] text-[0.9vw] font-medium text-slate-700">
                Issued by: {certificate.requesterName}
              </div>
              <div className="absolute right-[14%] bottom-[12%] text-[0.9vw] font-medium text-slate-700 text-right">
                Date: {formatDate(certificate.issuedAt)}
                <br />
                ID: {certificate.certificateCode}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="px-4 py-2 rounded-xl font-medium bg-gradient-to-r from-cyan-500 to-violet-500 text-white disabled:opacity-60"
          >
            {downloading ? 'Preparing PDF...' : 'Download PDF'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
