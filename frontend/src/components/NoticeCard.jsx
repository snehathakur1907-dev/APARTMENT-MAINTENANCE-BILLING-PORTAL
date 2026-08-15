import { Pin } from 'lucide-react';
import GlassCard from './GlassCard';
import { formatDate } from '../utils/helpers';

const NoticeCard = ({ notice }) => {
  return (
    <GlassCard
      className={`h-full p-5 ${notice.isPinned ? 'border-violet-400/35 shadow-[0_12px_36px_rgba(124,106,247,0.22)]' : ''}`}
    >
      <div className="flex h-full flex-col">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--text-secondary)]">
              {formatDate(notice.createdAt)}
            </p>
            <h3 className="mt-2 text-xl font-semibold text-[var(--text)]">{notice.title}</h3>
          </div>
          {notice.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
              <Pin size={12} />
              Pinned
            </span>
          )}
        </div>
        <p className="flex-1 text-sm leading-6 text-[var(--text-secondary)]">{notice.content}</p>
        <p className="mt-4 text-xs text-[var(--text-secondary)]">
          Posted by {notice.postedBy?.name || 'Admin'}
        </p>
      </div>
    </GlassCard>
  );
};

export default NoticeCard;
