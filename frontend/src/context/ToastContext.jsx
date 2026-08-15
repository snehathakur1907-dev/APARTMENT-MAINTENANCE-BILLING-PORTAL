import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import Toast from '../components/Toast';

const ToastContext = createContext(null);

const normalizeToast = (payload) => {
  const message = String(payload?.message || '').trim();
  if (!message) {
    return null;
  }

  return {
    type: payload?.type || 'info',
    message,
  };
};

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let timeoutId;

    const handleToastEvent = (event) => {
      const nextToast = normalizeToast(event.detail);
      if (!nextToast) {
        return;
      }

      setToast(nextToast);
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        setToast(null);
      }, 3000);
    };

    window.addEventListener('portal-toast', handleToastEvent);

    return () => {
      window.removeEventListener('portal-toast', handleToastEvent);
      window.clearTimeout(timeoutId);
    };
  }, []);

  const value = useMemo(
    () => ({
      toast,
      dismissToast: () => setToast(null),
    }),
    [toast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};
