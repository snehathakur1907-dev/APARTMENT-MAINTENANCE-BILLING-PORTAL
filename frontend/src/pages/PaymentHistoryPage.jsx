import { useEffect, useState } from 'react';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/helpers';

const PaymentHistoryPage = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const loadPayments = async () => {
      const response = await api.get('/payments/history');
      setPayments(response.data.data.payments);
    };
    loadPayments();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-[var(--text)]">Payment History</h2>
        <p className="mt-2 text-[var(--text-secondary)]">
          {user.role === 'admin' ? 'Review all collected payments across residents.' : 'Review your completed payments.'}
        </p>
      </div>

      <GlassCard className="overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="border-b border-white/10 bg-white/5">
              <tr>
                {['Resident', 'Apartment', 'Amount Paid', 'Payment Date'].map((heading) => (
                  <th key={heading} className="px-5 py-4 text-sm font-semibold text-[var(--text-secondary)]">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment._id} className="border-b border-white/10">
                  <td className="px-5 py-4 text-[var(--text)]">{payment.invoiceId?.residentId?.name || user.name}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{payment.invoiceId?.residentId?.apartmentNumber || '-'}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{formatCurrency(payment.amountPaid)}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{formatDate(payment.paymentDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

export default PaymentHistoryPage;
