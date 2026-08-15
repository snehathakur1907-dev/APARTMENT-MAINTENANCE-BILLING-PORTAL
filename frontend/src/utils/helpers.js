export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const formatMonthLabel = (value) => {
  if (!value) return 'N/A';
  const [year, month] = value.split('-').map(Number);
  return new Date(year, (month || 1) - 1, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
};

export const emitToast = (type, message) => {
  const safeMessage = String(message || '').trim();
  if (!safeMessage) {
    return;
  }

  window.dispatchEvent(
    new CustomEvent('portal-toast', {
      detail: { type, message: safeMessage },
    })
  );
};

export const getDashboardPath = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'staff') return '/admin/complaints';
  return '/resident/dashboard';
};

export const normalizedApiOrigin = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
  .replace(/\/api\/?$/, '')
  .replace(/\/$/, '');

export const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${normalizedApiOrigin}/uploads/${path}`;
};

export const getApartmentDisplay = (residentOrApartment) => {
  if (!residentOrApartment) return '';
  if (residentOrApartment.displayLabel) return residentOrApartment.displayLabel;
  if (residentOrApartment.buildingBlock && residentOrApartment.apartmentNumber) {
    return `${residentOrApartment.buildingBlock}-${residentOrApartment.apartmentNumber}`;
  }
  return residentOrApartment.apartmentNumber || '';
};
