import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export async function downloadCertificateAsPdf(containerElement, filename = 'devlancer-certificate.pdf') {
  if (!containerElement) {
    throw new Error('Certificate preview is not ready.');
  }

  const canvas = await html2canvas(containerElement, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
  });

  const imageData = canvas.toDataURL('image/png', 1.0);
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [canvas.width, canvas.height],
  });

  pdf.addImage(imageData, 'PNG', 0, 0, canvas.width, canvas.height);
  pdf.save(filename);
}
