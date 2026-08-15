const toneMap = {
  pending: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  paid: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  overdue: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
  open: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
  'in-progress': 'bg-orange-500/20 text-orange-300 border-orange-400/30',
  resolved: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
};

const StatusBadge = ({ status }) => {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize tracking-wide ${
        toneMap[status] || 'bg-white/10 text-white border-white/20'
      }`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
