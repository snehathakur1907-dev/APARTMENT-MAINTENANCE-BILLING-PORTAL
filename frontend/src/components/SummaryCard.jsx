import GlassCard from './GlassCard';

const SummaryCard = ({ icon: Icon, label, value, accent = 'from-violet-500 to-sky-500' }) => {
  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[var(--text-secondary)]">{label}</p>
          <p className="mt-2 text-3xl font-bold text-[var(--text)]">{value}</p>
        </div>
        <div className={`rounded-2xl bg-gradient-to-br ${accent} p-3 text-white shadow-lg`}>
          <Icon size={22} />
        </div>
      </div>
    </GlassCard>
  );
};

export default SummaryCard;
