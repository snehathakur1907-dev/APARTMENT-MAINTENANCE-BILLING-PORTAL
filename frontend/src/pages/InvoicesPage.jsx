import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import jsPDF from 'jspdf';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';
import StatusBadge from '../components/StatusBadge';
import { emitToast, formatCurrency, formatDate, formatMonthLabel } from '../utils/helpers';

const InvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    const loadInvoices = async () => {
      const response = await api.get('/invoices');
      setInvoices(response.data.data.invoices);
    };

    loadInvoices();
  }, []);

  const handleDownloadInvoice = (invoice) => {
    const doc = new jsPDF();
    const apartment = invoice.residentId?.apartmentNumber || 'N/A';
    const block = apartment.includes('-') ? apartment.split('-')[0] : '';
    const monthLabel = formatMonthLabel(invoice.month);
    const status = String(invoice.paymentStatus || '').toUpperCase();

    doc.setFillColor(246, 248, 255);
    doc.roundedRect(12, 12, 186, 265, 8, 8, 'F');
    doc.setDrawColor(108, 92, 231);
    doc.setLineWidth(0.5);
    doc.roundedRect(12, 12, 186, 265, 8, 8);

    doc.setTextColor(45, 33, 109);
    doc.setFontSize(18);
    doc.text('Apartment Maintenance & Billing Portal', 20, 28);
    doc.setFontSize(11);
    doc.setTextColor(90, 96, 140);
    doc.text('INVOICE', 20, 40);
    doc.line(20, 44, 190, 44);

    doc.setTextColor(13, 13, 26);
    doc.setFontSize(10.5);
    doc.text(`Invoice ID   : #INV-${invoice._id.slice(-6).toUpperCase()}`, 20, 56);
    doc.text(`Month        : ${monthLabel}`, 20, 64);
    doc.text(`Generated On : ${formatDate(invoice.createdAt)}`, 20, 72);
    doc.text(`Due Date     : ${formatDate(invoice.dueDate)}`, 20, 80);
    doc.line(20, 86, 190, 86);

    doc.setFontSize(11);
    doc.text('BILLED TO', 20, 98);
    doc.setFontSize(10.5);
    doc.text(`Name         : ${invoice.residentId?.name || 'Resident'}`, 20, 108);
    doc.text(`Apartment    : ${apartment}`, 20, 116);
    doc.text(`Block        : ${block || 'N/A'}`, 20, 124);
    doc.line(20, 130, 190, 130);

    doc.setFontSize(11);
    doc.text('CHARGES', 20, 142);
    doc.setFontSize(10.5);
    doc.text(`Monthly Maintenance Fee`, 20, 152);
    doc.text(formatCurrency(invoice.amount), 170, 152, { align: 'right' });
    doc.line(20, 158, 190, 158);

    doc.setFontSize(12);
    doc.text(`TOTAL DUE    : ${formatCurrency(invoice.amount)}`, 20, 170);
    doc.text(`Status       : ${status}`, 20, 180);
    doc.line(20, 186, 190, 186);

    doc.setFontSize(10.5);
    doc.setTextColor(90, 96, 140);
    doc.text('Thank you for being a valued resident.', 20, 198);
    doc.text('For queries contact: admin@portal.com', 20, 206);

    doc.save(`Invoice_${apartment}_${invoice.month || 'current'}.pdf`);
    emitToast('success', 'Invoice downloaded successfully');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-[var(--text)]">My Invoices</h2>
        <p className="mt-2 text-[var(--text-secondary)]">View all maintenance invoices and pay pending dues.</p>
      </div>
      <div className="grid gap-4">
        {invoices.map((invoice) => (
          <GlassCard key={invoice._id} className="rounded-3xl p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm text-[var(--text-secondary)]">{formatMonthLabel(invoice.month)}</p>
                <h3 className="mt-1 text-xl font-semibold text-[var(--text)]">{formatCurrency(invoice.amount)}</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">Due {formatDate(invoice.dueDate)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={invoice.paymentStatus} />
                {invoice.paymentStatus === 'pending' && (
                  <Link to={`/resident/payments/${invoice._id}`} className="gradient-button px-4 py-2 text-sm font-semibold">
                    Pay Now
                  </Link>
                )}
                <button type="button" onClick={() => handleDownloadInvoice(invoice)} className="subtle-button flex items-center gap-2 px-4 py-2 text-sm font-semibold">
                  <Download size={16} />
                  Download Invoice
                </button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export default InvoicesPage;
