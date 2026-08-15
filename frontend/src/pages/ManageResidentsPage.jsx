import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import { emitToast, formatCurrency } from '../utils/helpers';

const defaultForm = {
  name: '',
  email: '',
  apartmentNumber: '',
  contactDetails: '',
  assignedFeeType: '',
  role: 'resident',
};

const ManageResidentsPage = () => {
  const [residents, setResidents] = useState([]);
  const [feeTiers, setFeeTiers] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingResident, setEditingResident] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [collapsedBlocks, setCollapsedBlocks] = useState({});

  const loadResidents = async () => {
    const [residentResponse, feeResponse] = await Promise.all([api.get('/residents'), api.get('/fees')]);
    setResidents(residentResponse.data.data.residents);
    setFeeTiers(feeResponse.data.data.fees);
  };

  useEffect(() => {
    loadResidents();
  }, []);

  const groupedResidents = useMemo(() => {
    return residents.reduce((groups, resident) => {
      const block = String(resident.apartmentNumber || 'Unassigned').split('-')[0] || 'Unassigned';
      if (!groups[block]) {
        groups[block] = [];
      }
      groups[block].push(resident);
      return groups;
    }, {});
  }, [residents]);

  const openModal = (resident = null) => {
    setEditingResident(resident);
    setFormData(
      resident
        ? {
            name: resident.name,
            email: resident.email,
            apartmentNumber: resident.apartmentNumber || '',
            contactDetails: resident.contactDetails || '',
            assignedFeeType: resident.assignedFeeType?._id || '',
            role: resident.role,
          }
        : defaultForm
    );
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
    setEditingResident(null);
    setFormData(defaultForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      if (editingResident) {
        await api.put(`/residents/${editingResident._id}`, formData);
        emitToast('success', 'Resident updated successfully.');
      } else {
        const response = await api.post('/auth/register', {
          name: formData.name,
          email: formData.email,
          apartmentNumber: formData.apartmentNumber,
          contactDetails: formData.contactDetails,
          password: 'Resident@1234',
        });

        if (formData.assignedFeeType) {
          await api.put(`/residents/${response.data.data.user._id}`, {
            assignedFeeType: formData.assignedFeeType,
          });
        }

        emitToast('success', 'Resident created with temporary password Resident@1234.');
      }

      closeModal();
      await loadResidents();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to save resident.');
    }
  };

  const handleDelete = async (residentId) => {
    try {
      await api.delete(`/residents/${residentId}`);
      emitToast('success', 'Resident deleted successfully.');
      await loadResidents();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to delete resident.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[var(--text)]">Manage Residents</h2>
          <p className="mt-2 text-[var(--text-secondary)]">View residents by block and manage their fee tier assignments.</p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="gradient-button flex items-center gap-2 px-5 py-3 text-sm font-semibold"
        >
          <Plus size={16} />
          Add Resident
        </button>
      </div>

      <div className="space-y-4">
        {Object.entries(groupedResidents).map(([block, blockResidents]) => {
          const isCollapsed = collapsedBlocks[block] || false;
          return (
            <GlassCard key={block} className="overflow-hidden rounded-3xl">
              <button
                type="button"
                onClick={() => setCollapsedBlocks((current) => ({ ...current, [block]: !current[block] }))}
                className="flex w-full items-center justify-between px-5 py-5 text-left"
              >
                <div>
                  <h3 className="text-xl font-semibold text-[var(--text)]">Block {block}</h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{blockResidents.length} residents</p>
                </div>
                {isCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
              </button>

              {!isCollapsed && (
                <div className="overflow-x-auto border-t border-white/10">
                  <table className="min-w-full text-left">
                    <thead className="bg-white/5">
                      <tr>
                        {['Name', 'Email', 'Apartment', 'Contact', 'Fee Tier', 'Role', 'Actions'].map((heading) => (
                          <th key={heading} className="px-5 py-4 text-sm font-semibold text-[var(--text-secondary)]">
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {blockResidents.map((resident) => (
                        <tr key={resident._id} className="border-t border-white/10">
                          <td className="px-5 py-4 text-[var(--text)]">{resident.name}</td>
                          <td className="px-5 py-4 text-[var(--text-secondary)]">{resident.email}</td>
                          <td className="px-5 py-4 text-[var(--text-secondary)]">{resident.apartmentNumber || '-'}</td>
                          <td className="px-5 py-4 text-[var(--text-secondary)]">{resident.contactDetails || '-'}</td>
                          <td className="px-5 py-4 text-[var(--text-secondary)]">
                            {resident.assignedFeeType
                              ? `${resident.assignedFeeType.feeLabel} (${formatCurrency(resident.assignedFeeType.amount)})`
                              : 'Not Assigned'}
                          </td>
                          <td className="px-5 py-4 capitalize text-[var(--text-secondary)]">{resident.role}</td>
                          <td className="px-5 py-4">
                            <div className="flex gap-2">
                              <button type="button" onClick={() => openModal(resident)} className="subtle-button p-2">
                                <Pencil size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(resident._id)}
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
              )}
            </GlassCard>
          );
        })}
      </div>

      <Modal isOpen={isOpen} title={editingResident ? 'Edit Resident' : 'Add Resident'} onClose={closeModal}>
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <input
            className="glass-input"
            placeholder="Name"
            value={formData.name}
            onChange={(e) => setFormData((c) => ({ ...c, name: e.target.value }))}
            required
          />
          <input
            className="glass-input"
            placeholder="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData((c) => ({ ...c, email: e.target.value }))}
            required
          />
          <input
            className="glass-input"
            placeholder="Apartment Number"
            value={formData.apartmentNumber}
            onChange={(e) => setFormData((c) => ({ ...c, apartmentNumber: e.target.value }))}
          />
          <input
            className="glass-input"
            placeholder="Contact Details"
            value={formData.contactDetails}
            onChange={(e) => setFormData((c) => ({ ...c, contactDetails: e.target.value }))}
          />
          <select
            className="glass-input md:col-span-2"
            value={formData.assignedFeeType}
            onChange={(e) => setFormData((c) => ({ ...c, assignedFeeType: e.target.value }))}
          >
            <option value="">Assign Fee Tier</option>
            {feeTiers.map((feeTier) => (
              <option key={feeTier._id} value={feeTier._id}>
                {feeTier.feeLabel} — {formatCurrency(feeTier.amount)}
              </option>
            ))}
          </select>
          {editingResident ? (
            <select
              className="glass-input md:col-span-2"
              value={formData.role}
              onChange={(e) => setFormData((c) => ({ ...c, role: e.target.value }))}
            >
              <option value="resident">Resident</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
            </select>
          ) : (
            <p className="md:col-span-2 text-sm leading-6 text-[var(--text-secondary)]">
              New residents are created with a temporary password of{' '}
              <span className="font-semibold text-[var(--text)]">Resident@1234</span>.
            </p>
          )}
          <button type="submit" className="gradient-button md:col-span-2 px-5 py-3 text-sm font-semibold">
            {editingResident ? 'Save Resident' : 'Create Resident'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageResidentsPage;
