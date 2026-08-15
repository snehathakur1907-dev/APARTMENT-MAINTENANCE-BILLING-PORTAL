import { AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

const Toast = () => {
  const { toast, dismissToast } = useToast();
  const { theme } = useTheme();

  if (!toast) return null;

  const toneMap = {
    success: {
      classes:
        theme === 'light'
          ? 'border-emerald-400/35 bg-emerald-100/85 text-emerald-950'
          : 'border-emerald-400/35 bg-emerald-500/18 text-emerald-50',
      icon: CheckCircle2,
    },
    error: {
      classes:
        theme === 'light'
          ? 'border-rose-400/35 bg-rose-100/85 text-rose-950'
          : 'border-rose-400/35 bg-rose-500/18 text-rose-50',
      icon: AlertCircle,
    },
    info: {
      classes:
        theme === 'light'
          ? 'border-violet-400/35 bg-violet-100/85 text-violet-950'
          : 'border-violet-400/35 bg-violet-500/18 text-violet-50',
      icon: Sparkles,
    },
  };

  const { classes, icon: Icon } = toneMap[toast.type] || toneMap.info;

  return (
    <div className="fixed bottom-6 right-6 z-[60] w-[calc(100%-2rem)] max-w-sm">
      <div className={`glass-card flex items-start gap-3 rounded-2xl border px-5 py-4 text-sm font-medium shadow-glass ${classes}`}>
        <div className={`mt-0.5 rounded-full p-2 ${theme === 'light' ? 'bg-black/5' : 'bg-white/10'}`}>
          <Icon size={18} />
        </div>
        <div className="flex-1">
          <p className="leading-6">{toast.message}</p>
        </div>
        <button type="button" onClick={dismissToast} className="text-current/80 transition hover:text-current">
          ×
        </button>
      </div>
    </div>
  );
};

export default Toast;
