import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { emitToast, formatCurrency, formatDate, formatMonthLabel } from '../utils/helpers';

const feeDefaultForm = {
  feeLabel: '',
  amount: '',
};

const ManageInvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [fees, setFees] = useState([]);
  const [residents, setResidents] = useState([]);
  const [generationForm, setGenerationForm] = useState({
    month: '',
    residentMode: 'all',
    residentId: '',
    search: '',
  });
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);
  const [editingFee, setEditingFee] = useState(null);
  const [feeForm, setFeeForm] = useState(feeDefaultForm);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    const [invoiceResponse, feeResponse, residentResponse] = await Promise.all([
      api.get('/invoices'),
      api.get('/fees'),
      api.get('/residents'),
    ]);
    setInvoices(invoiceResponse.data.data.invoices);
    setFees(feeResponse.data.data.fees);
    setResidents(residentResponse.data.data.residents.filter((resident) => resident.role === 'resident'));
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredResidents = useMemo(() => {
    const term = generationForm.search.toLowerCase().trim();
    if (!term) {
      return residents;
    }

    return residents.filter(
      (resident) =>
        resident.name.toLowerCase().includes(term) ||
        resident.email.toLowerCase().includes(term) ||
        String(resident.apartmentNumber || '').toLowerCase().includes(term)
    );
  }, [generationForm.search, residents]);

  const handleGenerate = async () => {
    try {
      setSubmitting(true);
      const payload = {
        month: generationForm.month,
      };

      if (generationForm.residentMode === 'specific' && generationForm.residentId) {
        payload.residentId = generationForm.residentId;
      }

      const response = await api.post('/invoices/generate', payload);
      const { generatedCount, skippedCount, skippedResidents = [] } = response.data.data;

      emitToast('success', `${generatedCount} invoice${generatedCount === 1 ? '' : 's'} generated successfully.`);

      if (skippedCount > 0) {
        const missingFeeCount = skippedResidents.filter((item) => item.reason === 'No fee tier assigned').length;
        const duplicateCount = skippedResidents.filter(
          (item) => item.reason === 'Invoice already exists for this month'
        ).length;

        if (missingFeeCount > 0) {
          emitToast('info', `${missingFeeCount} resident${missingFeeCount === 1 ? '' : 's'} skipped due to missing fee tier.`);
        } else if (duplicateCount > 0) {
          emitToast('info', `${duplicateCount} duplicate invoice${duplicateCount === 1 ? ' was' : 's were'} skipped.`);
        }
      }

      await loadData();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to generate invoices.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (invoiceId, paymentStatus) => {
    try {
      await api.put(`/invoices/${invoiceId}/status`, { paymentStatus });
      emitToast('success', 'Invoice status updated successfully.');
      await loadData();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to update invoice status.');
    }
  };

  const handleDeleteInvoice = async (invoiceId) => {
    try {
      await api.delete(`/invoices/${invoiceId}`);
      emitToast('success', 'Invoice deleted successfully.');
      await loadData();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to delete invoice.');
    }
  };

  const openFeeModal = (fee = null) => {
    setEditingFee(fee);
    setFeeForm(
      fee
        ? {
            feeLabel: fee.feeLabel,
            amount: fee.amount,
          }
        : feeDefaultForm
    );
    setIsFeeModalOpen(true);
  };

  const closeFeeModal = () => {
    setEditingFee(null);
    setFeeForm(feeDefaultForm);
    setIsFeeModalOpen(false);
  };

  const handleFeeSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      const payload = {
        feeLabel: feeForm.feeLabel,
        amount: Number(feeForm.amount),
      };

      if (editingFee) {
        await api.put(`/fees/${editingFee._id}`, payload);
        emitToast('success', 'Fee tier updated successfully.');
      } else {
        await api.post('/fees', payload);
        emitToast('success', 'Fee tier created successfully.');
      }

      closeFeeModal();
      await loadData();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to save fee tier.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteFee = async (feeId) => {
    try {
      await api.delete(`/fees/${feeId}`);
      emitToast('success', 'Fee tier deleted successfully.');
      await loadData();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to delete fee tier.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-[var(--text)]">Manage Invoices</h2>
        <p className="mt-2 text-[var(--text-secondary)]">Generate invoices automatically from the fee tier assigned to each resident.</p>
      </div>

      <GlassCard className="rounded-3xl p-6">
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">Month</label>
            <input
              type="month"
              className="glass-input"
              value={generationForm.month}
              onChange={(event) => setGenerationForm((current) => ({ ...current, month: event.target.value }))}
            />
          </div>
          <div className="xl:col-span-3">
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">Resident Scope</label>
            <div className="flex flex-wrap gap-3">
              <label className="subtle-button inline-flex items-center gap-2 px-4 py-3 text-sm">
                <input
                  type="radio"
                  checked={generationForm.residentMode === 'all'}
                  onChange={() =>
                    setGenerationForm((current) => ({ ...current, residentMode: 'all', residentId: '' }))
                  }
                />
                All Residents
              </label>
              <label className="subtle-button inline-flex items-center gap-2 px-4 py-3 text-sm">
                <input
                  type="radio"
                  checked={generationForm.residentMode === 'specific'}
                  onChange={() =>
                    setGenerationForm((current) => ({ ...current, residentMode: 'specific' }))
                  }
                />
                Specific Resident
              </label>
            </div>
          </div>
        </div>

        {generationForm.residentMode === 'specific' && (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <input
              className="glass-input"
              placeholder="Search resident by name, email, or apartment"
              value={generationForm.search}
              onChange={(event) =>
                setGenerationForm((current) => ({ ...current, search: event.target.value }))
              }
            />
            <select
              className="glass-input"
              value={generationForm.residentId}
              onChange={(event) =>
                setGenerationForm((current) => ({ ...current, residentId: event.target.value }))
              }
            >
              <option value="">Select resident</option>
              {filteredResidents.map((resident) => (
                <option key={resident._id} value={resident._id}>
                  {resident.name} — {resident.apartmentNumber || 'No Apartment'} —{' '}
                  {resident.assignedFeeType?.feeLabel || 'No Fee Tier'}
                </option>
              ))}
            </select>
          </div>
        )}

        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          Assigned fee tiers are applied automatically for each resident when invoices are generated.
        </p>

        <button
          type="button"
          onClick={handleGenerate}
          className="gradient-button mt-6 px-5 py-3 text-sm font-semibold"
          disabled={
            submitting ||
            !generationForm.month ||
            (generationForm.residentMode === 'specific' && !generationForm.residentId)
          }
        >
          {submitting ? 'Generating...' : 'Generate Invoices'}
        </button>
      </GlassCard>

      <GlassCard className="rounded-3xl p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-[var(--text)]">Manage Fee Tiers</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">Define the monthly fee tiers assigned to residents.</p>
          </div>
          <button
            type="button"
            onClick={() => openFeeModal()}
            className="gradient-button flex items-center gap-2 px-5 py-3 text-sm font-semibold"
          >
            <Plus size={16} />
            Add Fee Tier
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="border-b border-white/10 bg-white/5">
              <tr>
                {['Label', 'Amount', 'Actions'].map((heading) => (
                  <th key={heading} className="px-5 py-4 text-sm font-semibold text-[var(--text-secondary)]">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => (
                <tr key={fee._id} className="border-b border-white/10">
                  <td className="px-5 py-4 text-[var(--text)]">{fee.feeLabel}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{formatCurrency(fee.amount)}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openFeeModal(fee)} className="subtle-button p-2">
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFee(fee._id)}
                        className="subtle-button p-2 text-rose-300"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <GlassCard className="overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="border-b border-white/10 bg-white/5">
              <tr>
                {[
                  'Resident',
                  'Apartment',
                  'Month',
                  'Fee Type',
                  'Amount',
                  'Due Date',
                  'Status',
                  'Update',
                  'Delete',
                ].map((heading) => (
                  <th key={heading} className="px-5 py-4 text-sm font-semibold text-[var(--text-secondary)]">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice._id} className="border-b border-white/10">
                  <td className="px-5 py-4 text-[var(--text)]">{invoice.residentId?.name || '-'}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{invoice.residentId?.apartmentNumber || '-'}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{formatMonthLabel(invoice.month)}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{invoice.feeType || 'standard'}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{formatCurrency(invoice.amount)}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{formatDate(invoice.dueDate)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={invoice.paymentStatus} />
                  </td>
                  <td className="px-5 py-4">
                    <select
                      className="glass-input min-w-[150px]"
                      value={invoice.paymentStatus}
                      onChange={(event) => handleStatusUpdate(invoice._id, event.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="overdue">Overdue</option>
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => handleDeleteInvoice(invoice._id)}
                      className="subtle-button p-2 text-rose-300"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Modal isOpen={isFeeModalOpen} title={editingFee ? 'Edit Fee Tier' : 'Add Fee Tier'} onClose={closeFeeModal}>
        <form onSubmit={handleFeeSubmit} className="grid gap-4 md:grid-cols-2">
          <input
            className="glass-input"
            placeholder="Fee label"
            value={feeForm.feeLabel}
            onChange={(event) => setFeeForm((current) => ({ ...current, feeLabel: event.target.value }))}
            required
          />
          <input
            className="glass-input"
            type="number"
            min="0"
            placeholder="Amount"
            value={feeForm.amount}
            onChange={(event) => setFeeForm((current) => ({ ...current, amount: event.target.value }))}
            required
          />
          <button
            type="submit"
            className="gradient-button md:col-span-2 px-5 py-3 text-sm font-semibold"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : 'Save Fee Tier'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageInvoicesPage;
