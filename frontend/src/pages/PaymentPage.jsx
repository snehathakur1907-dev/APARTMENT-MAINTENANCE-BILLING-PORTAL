import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';
import StatusBadge from '../components/StatusBadge';
import { emitToast, formatCurrency, formatDate } from '../utils/helpers';

const PaymentPage = () => {
  const { invoiceId } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadInvoice = async () => {
      const response = await api.get('/invoices');
      const currentInvoice = response.data.data.invoices.find((item) => item._id === invoiceId);
      setInvoice(currentInvoice || null);
    };

    loadInvoice();
  }, [invoiceId]);

  const canPay = useMemo(() => invoice && invoice.paymentStatus === 'pending', [invoice]);

  const handlePayment = async () => {
    try {
      setSubmitting(true);
      await api.post('/payments', {
        invoiceId: invoice._id,
        amountPaid: invoice.amount,
      });
      emitToast('success', 'Payment confirmed successfully.');
      navigate('/resident/payments/history');
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to complete payment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!invoice) {
    return <div className="text-[var(--text-secondary)]">Loading invoice details...</div>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-[var(--text)]">Invoice Payment</h2>
        <p className="mt-2 text-[var(--text-secondary)]">Review your invoice details and confirm the payment.</p>
      </div>

      <GlassCard className="rounded-3xl p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Invoice Amount</p>
              <p className="mt-1 text-3xl font-bold text-[var(--text)]">{formatCurrency(invoice.amount)}</p>
            </div>
            <StatusBadge status={invoice.paymentStatus} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Due Date</p>
              <p className="mt-1 text-lg text-[var(--text)]">{formatDate(invoice.dueDate)}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--text-secondary)]">Resident</p>
              <p className="mt-1 text-lg text-[var(--text)]">{invoice.residentId?.name || 'Current Resident'}</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePayment}
          className="gradient-button mt-8 w-full px-5 py-3 font-semibold"
          disabled={!canPay || submitting}
        >
          {submitting ? 'Processing payment...' : canPay ? 'Confirm Payment' : 'Already Paid'}
        </button>
      </GlassCard>
    </div>
  );
};

export default PaymentPage;
