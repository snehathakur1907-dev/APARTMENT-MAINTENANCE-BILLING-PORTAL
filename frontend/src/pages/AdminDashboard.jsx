import { useEffect, useState } from 'react';
import { Activity, CircleAlert, CreditCard, Users, X } from 'lucide-react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import api from '../api/axios';
import SummaryCard from '../components/SummaryCard';
import GlassCard from '../components/GlassCard';
import { emitToast, formatDateTime } from '../utils/helpers';

const AdminDashboard = () => {
  const [residents, setResidents] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [activityFeed, setActivityFeed] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      const [residentResponse, invoiceResponse, complaintResponse, activityResponse] = await Promise.all([
        api.get('/residents'),
        api.get('/invoices'),
        api.get('/complaints'),
        api.get('/activity'),
      ]);

      setResidents(residentResponse.data.data.residents.filter((resident) => resident.role === 'resident'));
      setInvoices(invoiceResponse.data.data.invoices);
      setComplaints(complaintResponse.data.data.complaints);
      setActivityFeed(activityResponse.data.data.activity);
    };

    loadDashboard();
  }, []);

  const pendingPaymentsCount = invoices.filter((invoice) => invoice.paymentStatus === 'pending').length;
  const openComplaintsCount = complaints.filter((complaint) => complaint.status !== 'resolved').length;

  const chartData = [
    {
      name: 'Paid',
      amount: invoices
        .filter((invoice) => invoice.paymentStatus === 'paid')
        .reduce((total, invoice) => total + (invoice.amount || 0), 0),
      color: '#4ade80',
    },
    {
      name: 'Pending',
      amount: invoices
        .filter((invoice) => invoice.paymentStatus === 'pending')
        .reduce((total, invoice) => total + (invoice.amount || 0), 0),
      color: '#facc15',
    },
    {
      name: 'Overdue',
      amount: invoices
        .filter((invoice) => invoice.paymentStatus === 'overdue')
        .reduce((total, invoice) => total + (invoice.amount || 0), 0),
      color: '#f87171',
    },
  ];

  const clearActivityEntry = async (index) => {
    const previous = activityFeed;
    setActivityFeed((current) => current.filter((_, entryIndex) => entryIndex !== index));
    try {
      await api.delete(`/activity/${index}`);
    } catch (error) {
      setActivityFeed(previous);
      emitToast('error', error.response?.data?.message || 'Unable to clear activity entry.');
    }
  };

  const clearAllActivity = async () => {
    const previous = activityFeed;
    setActivityFeed([]);
    try {
      await api.delete('/activity');
      emitToast('success', 'Recent activity cleared successfully.');
    } catch (error) {
      setActivityFeed(previous);
      emitToast('error', error.response?.data?.message || 'Unable to clear activity log.');
    }
  };

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-3xl font-bold text-[var(--text)]">Admin Dashboard</h2>
        <p className="mt-2 text-[var(--text-secondary)]">Monitor residents, invoices, collections, and issue resolution.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={Users} label="Total Residents" value={residents.length} />
        <SummaryCard icon={CreditCard} label="Total Invoices" value={invoices.length} accent="from-sky-500 to-cyan-400" />
        <SummaryCard icon={Activity} label="Pending Payments" value={pendingPaymentsCount} accent="from-fuchsia-500 to-violet-500" />
        <SummaryCard icon={CircleAlert} label="Open Complaints" value={openComplaintsCount} accent="from-orange-500 to-amber-400" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <GlassCard className="rounded-3xl p-6">
          <div className="mb-5">
            <h3 className="text-xl font-semibold text-[var(--text)]">Payment Analytics</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">Amount distribution across paid, pending, and overdue invoices.</p>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Amount']}
                  contentStyle={{
                    background: 'rgba(18,18,26,0.88)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '16px',
                    color: '#f0f0ff',
                  }}
                />
                <Legend />
                <Pie data={chartData} dataKey="amount" nameKey="name" innerRadius={70} outerRadius={102} paddingAngle={5}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold text-[var(--text)]">Recent Activity</h3>
            <button type="button" onClick={clearAllActivity} className="subtle-button px-4 py-2 text-sm">
              Clear All
            </button>
          </div>
          <div className="mt-5 space-y-4">
            {activityFeed.map((item, index) => (
              <div key={`${item.timestamp}-${index}`} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="rounded-2xl bg-gradient-to-br from-violet-500/70 to-sky-500/70 p-2 text-white">
                      <Activity size={16} />
                    </div>
                    <div>
                      <p className="font-medium text-[var(--text)]">{item.message}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                        {formatDateTime(item.timestamp)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => clearActivityEntry(index)}
                    className="text-[var(--text-secondary)] transition hover:text-[var(--text)]"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>
    </div>
  );
};

export default AdminDashboard;
