import { Link } from 'react-router-dom';
import GlassCard from './GlassCard';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDate } from '../utils/helpers';

const InvoiceCard = ({ invoice, showAction = false }) => {
  return (
    <GlassCard className="p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm text-[var(--text-secondary)]">Due Date</p>
          <h3 className="mt-1 text-lg font-semibold text-[var(--text)]">{formatDate(invoice.dueDate)}</h3>
          <p className="mt-2 text-2xl font-bold text-[var(--text)]">{formatCurrency(invoice.amount)}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={invoice.paymentStatus} />
          {showAction && invoice.paymentStatus === 'pending' && (
            <Link to={`/resident/payments/${invoice._id}`} className="gradient-button px-4 py-2 text-sm font-semibold">
              Pay Now
            </Link>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

export default InvoiceCard;
