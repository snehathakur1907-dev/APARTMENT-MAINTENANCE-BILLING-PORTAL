import { useState } from 'react';
import GlassCard from './GlassCard';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import { formatDate, getImageUrl } from '../utils/helpers';

const ComplaintCard = ({ complaint }) => {
  const [isImageOpen, setIsImageOpen] = useState(false);

  return (
    <>
      <GlassCard className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            {complaint.subject && (
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                {complaint.subject}
              </p>
            )}
            {complaint.subcategory && (
              <p className="mb-3 text-xs text-[var(--secondary)]">{complaint.subcategory}</p>
            )}
            <p className="text-sm leading-6 text-[var(--text)]">{complaint.complaintDescription}</p>
            {complaint.imageUrl && (
              <button type="button" onClick={() => setIsImageOpen(true)} className="mt-4 transition hover:scale-[1.02]">
                <img
                  src={getImageUrl(complaint.imageUrl)}
                  alt={complaint.subject || 'Complaint'}
                  className="h-28 w-28 rounded-2xl border border-white/10 object-cover"
                />
              </button>
            )}
            <p className="mt-3 text-xs uppercase tracking-[0.24em] text-[var(--text-secondary)]">
              {formatDate(complaint.createdAt)}
            </p>
          </div>
          <StatusBadge status={complaint.status} />
        </div>
      </GlassCard>

      <Modal isOpen={isImageOpen} title={complaint.subject || 'Complaint Image'} onClose={() => setIsImageOpen(false)}>
        {complaint.imageUrl && (
          <img
            src={getImageUrl(complaint.imageUrl)}
            alt={complaint.subject || 'Complaint'}
            className="max-h-[70vh] w-full rounded-2xl object-contain"
          />
        )}
      </Modal>
    </>
  );
};

export default ComplaintCard;
