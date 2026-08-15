import { useEffect, useMemo, useState } from 'react';
import { Bell, CircleAlert, CreditCard, FileClock, X } from 'lucide-react';
import api from '../api/axios';
import SummaryCard from '../components/SummaryCard';
import InvoiceCard from '../components/InvoiceCard';
import ComplaintCard from '../components/ComplaintCard';
import GlassCard from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';

const ResidentDashboard = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [notices, setNotices] = useState([]);
  const [dismissedInvoices, setDismissedInvoices] = useState([]);
  const [dismissedComplaints, setDismissedComplaints] = useState([]);

  const dismissedInvoicesKey = `dismissed_invoices_${user?._id}`;
  const dismissedComplaintsKey = `dismissed_complaints_${user?._id}`;

  useEffect(() => {
    if (!user?._id) return;
    setDismissedInvoices(JSON.parse(localStorage.getItem(dismissedInvoicesKey) || '[]'));
    setDismissedComplaints(JSON.parse(localStorage.getItem(dismissedComplaintsKey) || '[]'));
  }, [dismissedComplaintsKey, dismissedInvoicesKey, user?._id]);

  useEffect(() => {
    const loadData = async () => {
      const [invoiceResponse, complaintResponse, noticeResponse] = await Promise.all([
        api.get('/invoices'),
        api.get('/complaints'),
        api.get('/notices'),
      ]);

      setInvoices(invoiceResponse.data.data.invoices);
      setComplaints(complaintResponse.data.data.complaints);
      setNotices(noticeResponse.data.data.notices);
    };

    loadData();
  }, []);

  useEffect(() => {
    if (user?._id) {
      localStorage.setItem(dismissedInvoicesKey, JSON.stringify(dismissedInvoices));
    }
  }, [dismissedInvoices, dismissedInvoicesKey, user?._id]);

  useEffect(() => {
    if (user?._id) {
      localStorage.setItem(dismissedComplaintsKey, JSON.stringify(dismissedComplaints));
    }
  }, [dismissedComplaints, dismissedComplaintsKey, user?._id]);

  const visibleInvoices = useMemo(
    () => invoices.filter((invoice) => !dismissedInvoices.includes(invoice._id)).slice(0, 3),
    [dismissedInvoices, invoices]
  );
  const visibleComplaints = useMemo(
    () => complaints.filter((complaint) => !dismissedComplaints.includes(complaint._id)).slice(0, 3),
    [complaints, dismissedComplaints]
  );

  const pendingInvoices = invoices.filter((invoice) => invoice.paymentStatus === 'pending').length;
  const openComplaints = complaints.filter((complaint) => complaint.status !== 'resolved').length;
  const latestNotice = notices[0];

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-3xl font-bold text-[var(--text)]">Resident Dashboard</h2>
        <p className="mt-2 text-[var(--text-secondary)]">Stay on top of billing, complaints, and community updates.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard icon={FileClock} label="Pending Invoices" value={pendingInvoices} />
        <SummaryCard icon={CircleAlert} label="Open Complaints" value={openComplaints} accent="from-sky-500 to-cyan-400" />
        <SummaryCard
          icon={Bell}
          label="Latest Notice"
          value={latestNotice ? '1 New' : 'None'}
          accent="from-fuchsia-500 to-violet-500"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold text-[var(--text)]">Recent Invoices</h3>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setDismissedInvoices(invoices.map((invoice) => invoice._id))} className="text-sm text-[var(--text-secondary)] transition hover:text-[var(--text)]">
                Clear All
              </button>
              <CreditCard className="text-[var(--text-secondary)]" size={18} />
            </div>
          </div>
          <div className="space-y-4">
            {visibleInvoices.map((invoice) => (
              <div key={invoice._id} className="relative">
                <button type="button" onClick={() => setDismissedInvoices((current) => [...new Set([...current, invoice._id])])} className="absolute right-4 top-4 z-10 rounded-full bg-black/20 p-1 text-[var(--text-secondary)] transition hover:text-[var(--text)]">
                  <X size={14} />
                </button>
                <InvoiceCard invoice={invoice} showAction />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold text-[var(--text)]">Recent Complaints</h3>
            <button type="button" onClick={() => setDismissedComplaints(complaints.map((complaint) => complaint._id))} className="text-sm text-[var(--text-secondary)] transition hover:text-[var(--text)]">
              Clear All
            </button>
          </div>
          <div className="space-y-4">
            {visibleComplaints.map((complaint) => (
              <div key={complaint._id} className="relative">
                <button type="button" onClick={() => setDismissedComplaints((current) => [...new Set([...current, complaint._id])])} className="absolute right-4 top-4 z-10 rounded-full bg-black/20 p-1 text-[var(--text-secondary)] transition hover:text-[var(--text)]">
                  <X size={14} />
                </button>
                <ComplaintCard complaint={complaint} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {latestNotice && (
        <GlassCard className="rounded-3xl p-6">
          <p className="text-xs uppercase tracking-[0.26em] text-[var(--text-secondary)]">Latest Notice</p>
          <h3 className="mt-3 text-2xl font-semibold text-[var(--text)]">{latestNotice.title}</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--text-secondary)]">{latestNotice.content}</p>
        </GlassCard>
      )}
    </div>
  );
};

export default ResidentDashboard;
