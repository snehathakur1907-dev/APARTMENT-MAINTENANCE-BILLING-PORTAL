import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import { emitToast } from '../utils/helpers';

const defaultForm = {
  apartmentNumber: '',
  buildingBlock: '',
  apartmentFloor: '',
};

const normalizeApartmentParts = (buildingBlock, apartmentNumber) => {
  const normalizedBlock = String(buildingBlock || '').trim().toUpperCase();
  const rawApartmentNumber = String(apartmentNumber || '').trim().toUpperCase();

  if (!normalizedBlock && !rawApartmentNumber) {
    return {
      block: 'Unassigned',
      unit: '',
      canonical: '',
    };
  }

  if (!normalizedBlock && rawApartmentNumber.includes('-')) {
    const [derivedBlock, ...rest] = rawApartmentNumber.split('-');
    const unit = rest.join('-');
    return {
      block: derivedBlock || 'Unassigned',
      unit,
      canonical: `${derivedBlock}-${unit}`,
    };
  }

  const blockPrefix = normalizedBlock ? `${normalizedBlock}-` : '';
  const unit = rawApartmentNumber.startsWith(blockPrefix)
    ? rawApartmentNumber.slice(blockPrefix.length)
    : rawApartmentNumber;

  return {
    block: normalizedBlock || 'Unassigned',
    unit,
    canonical: normalizedBlock ? `${normalizedBlock}-${unit}` : unit,
  };
};

const ManageApartmentsPage = () => {
  const [apartments, setApartments] = useState([]);
  const [residents, setResidents] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingApartment, setEditingApartment] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [collapsedBlocks, setCollapsedBlocks] = useState({});

  const loadData = async () => {
    const [apartmentResponse, residentResponse] = await Promise.all([
      api.get('/apartments'),
      api.get('/residents'),
    ]);
    setApartments(apartmentResponse.data.data.apartments);
    setResidents(residentResponse.data.data.residents.filter((resident) => resident.role === 'resident'));
  };

  useEffect(() => {
    loadData();
  }, []);

  const openModal = (apartment = null) => {
    setEditingApartment(apartment);
    setFormData(
      apartment
        ? (() => {
            const normalized = normalizeApartmentParts(
              apartment.buildingBlock,
              apartment.apartmentNumber
            );

            return {
              apartmentNumber: normalized.unit,
              buildingBlock: normalized.block === 'Unassigned' ? '' : normalized.block,
              apartmentFloor: apartment.apartmentFloor || '',
            };
          })()
        : defaultForm
    );
    setIsOpen(true);
  };

  const residentsByApartment = useMemo(() => {
    return residents.reduce((groups, resident) => {
      const key = String(resident.apartmentNumber || '').trim();
      if (!key) {
        return groups;
      }

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(resident);
      return groups;
    }, {});
  }, [residents]);

  const groupedApartments = useMemo(() => {
    const apartmentMap = new Map();

    apartments.forEach((apartment) => {
      const normalized = normalizeApartmentParts(apartment.buildingBlock, apartment.apartmentNumber);

      apartmentMap.set(normalized.canonical, {
        ...apartment,
        buildingBlock: normalized.block,
        apartmentNumber: normalized.unit,
        displayLabel: normalized.canonical,
        synthetic: false,
      });
    });

    residents.forEach((resident) => {
      const normalized = normalizeApartmentParts('', resident.apartmentNumber);
      if (!normalized.canonical || apartmentMap.has(normalized.canonical)) {
        return;
      }

      apartmentMap.set(normalized.canonical, {
        _id: `synthetic-${normalized.canonical}`,
        buildingBlock: normalized.block,
        apartmentNumber: normalized.unit,
        apartmentFloor: '',
        displayLabel: normalized.canonical,
        synthetic: true,
      });
    });

    const grouped = {};

    Array.from(apartmentMap.values())
      .sort((a, b) => {
        const blockCompare = String(a.buildingBlock || '').localeCompare(String(b.buildingBlock || ''));
        if (blockCompare !== 0) {
          return blockCompare;
        }
        return String(a.apartmentNumber || '').localeCompare(String(b.apartmentNumber || ''), undefined, {
          numeric: true,
        });
      })
      .forEach((apartment) => {
        const block = apartment.buildingBlock || 'Unassigned';
        if (!grouped[block]) {
          grouped[block] = [];
        }
        grouped[block].push(apartment);
      });

    return grouped;
  }, [apartments, residents]);

  const getApartmentResidents = (apartment) => {
    const normalized = normalizeApartmentParts(apartment.buildingBlock, apartment.apartmentNumber);
    const candidateKeys = Array.from(new Set([normalized.canonical, apartment.displayLabel].filter(Boolean)));

    const residentMap = new Map();

    candidateKeys.forEach((key) => {
      (residentsByApartment[key] || []).forEach((resident) => {
        residentMap.set(resident._id, resident);
      });
    });

    return Array.from(residentMap.values());
  };

  const closeModal = () => {
    setEditingApartment(null);
    setFormData(defaultForm);
    setIsOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      if (editingApartment && !editingApartment.synthetic) {
        await api.put(`/apartments/${editingApartment._id}`, formData);
        emitToast('success', 'Apartment updated successfully.');
      } else {
        await api.post('/apartments', formData);
        emitToast(
          'success',
          editingApartment?.synthetic
            ? 'Apartment record created for this resident successfully.'
            : 'Apartment added successfully.'
        );
      }
      closeModal();
      await loadData();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to save apartment.');
    }
  };

  const handleDelete = async (apartmentId) => {
    try {
      await api.delete(`/apartments/${apartmentId}`);
      emitToast('success', 'Apartment deleted successfully.');
      await loadData();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to delete apartment.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[var(--text)]">Manage Apartments</h2>
          <p className="mt-2 text-[var(--text-secondary)]">Create and maintain apartment inventory across blocks.</p>
        </div>
        <button type="button" onClick={() => openModal()} className="gradient-button flex items-center gap-2 px-5 py-3 text-sm font-semibold">
          <Plus size={16} />
          Add Apartment
        </button>
      </div>

      <div className="space-y-4">
        {Object.entries(groupedApartments).map(([block, blockApartments]) => {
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
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{blockApartments.length} units</p>
                </div>
                {isCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
              </button>
              {!isCollapsed && (
                <div className="overflow-x-auto border-t border-white/10">
                  <table className="min-w-full text-left">
                    <thead className="bg-white/5">
                      <tr>
                        {['Apartment Number', 'Floor Number', 'Resident Name(s)', 'Resident Email(s)', 'Contact Number', 'Actions'].map((heading) => (
                          <th key={heading} className="px-5 py-4 text-sm font-semibold text-[var(--text-secondary)]">
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {blockApartments.map((apartment) => {
                        const apartmentResidents = getApartmentResidents(apartment);

                        return (
                          <tr key={apartment._id} className="border-t border-white/10">
                            <td className="px-5 py-4 text-[var(--text)]">{apartment.apartmentNumber}</td>
                            <td className="px-5 py-4 text-[var(--text-secondary)]">{apartment.apartmentFloor || '-'}</td>
                            <td className="px-5 py-4 text-[var(--text-secondary)]">
                              {apartmentResidents.length > 0 ? (
                                <div className="space-y-2">
                                  {apartmentResidents.map((resident) => (
                                    <p key={resident._id} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-[var(--text)]">
                                      {resident.name}
                                    </p>
                                  ))}
                                </div>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="px-5 py-4 text-[var(--text-secondary)]">
                              {apartmentResidents.length > 0 ? (
                                <div className="space-y-1">
                                  {apartmentResidents.map((resident) => (
                                    <p key={resident._id}>{resident.email}</p>
                                  ))}
                                </div>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="px-5 py-4 text-[var(--text-secondary)]">
                              {apartmentResidents.length > 0 ? (
                                <div className="space-y-1">
                                  {apartmentResidents.map((resident) => (
                                    <p key={resident._id}>{resident.contactDetails || '-'}</p>
                                  ))}
                                </div>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex gap-2">
                                <button type="button" onClick={() => openModal(apartment)} className="subtle-button p-2">
                                  <Pencil size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    apartment.synthetic
                                      ? emitToast(
                                          'info',
                                          'This resident does not have an apartment record yet. Use edit first to create it.'
                                        )
                                      : handleDelete(apartment._id)
                                  }
                                  className="subtle-button p-2 text-rose-300"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>

      <Modal isOpen={isOpen} title={editingApartment ? 'Edit Apartment' : 'Add Apartment'} onClose={closeModal}>
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <input className="glass-input" placeholder="Building Block" value={formData.buildingBlock} onChange={(e) => setFormData((c) => ({ ...c, buildingBlock: e.target.value.toUpperCase() }))} required />
          <input className="glass-input" placeholder="Apartment Number" value={formData.apartmentNumber} onChange={(e) => setFormData((c) => ({ ...c, apartmentNumber: e.target.value.replace(/\D/g, '') }))} inputMode="numeric" required />
          <input className="glass-input md:col-span-2" placeholder="Floor Number" value={formData.apartmentFloor} onChange={(e) => setFormData((c) => ({ ...c, apartmentFloor: e.target.value }))} required />
          <button type="submit" className="gradient-button md:col-span-2 px-5 py-3 text-sm font-semibold">
            Save Apartment
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageApartmentsPage;
