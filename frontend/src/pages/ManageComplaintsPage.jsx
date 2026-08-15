import { useEffect, useState } from 'react';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { emitToast, formatDate, getImageUrl } from '../utils/helpers';

const ManageComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);

  const loadComplaints = async () => {
    const response = await api.get('/complaints');
    setComplaints(response.data.data.complaints);
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const updateStatus = async (complaintId, status) => {
    try {
      await api.put(`/complaints/${complaintId}/status`, { status });
      emitToast('success', 'Complaint status updated successfully.');
      await loadComplaints();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to update complaint status.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-[var(--text)]">Manage Complaints</h2>
        <p className="mt-2 text-[var(--text-secondary)]">Track resident concerns, review complaint images, and update resolution progress.</p>
      </div>

      <GlassCard className="overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="border-b border-white/10 bg-white/5">
              <tr>
                {['Resident', 'Subject', 'Category', 'Complaint', 'Image', 'Created', 'Status', 'Update'].map((heading) => (
                  <th key={heading} className="px-5 py-4 text-sm font-semibold text-[var(--text-secondary)]">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint._id} className="border-b border-white/10">
                  <td className="px-5 py-4 text-[var(--text)]">{complaint.residentId?.name || '-'}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{complaint.subject || '-'}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{complaint.subcategory || '-'}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{complaint.complaintDescription}</td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">
                    {complaint.imageUrl ? (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedImage({
                            src: getImageUrl(complaint.imageUrl),
                            title: complaint.subject || 'Complaint Image',
                          })
                        }
                        className="transition hover:scale-[1.03]"
                      >
                        <img
                          src={getImageUrl(complaint.imageUrl)}
                          alt={complaint.subject || 'Complaint'}
                          className="h-16 w-16 rounded-2xl border border-white/10 object-cover"
                        />
                      </button>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-5 py-4 text-[var(--text-secondary)]">{formatDate(complaint.createdAt)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={complaint.status} />
                  </td>
                  <td className="px-5 py-4">
                    <select
                      className="glass-input min-w-[160px]"
                      value={complaint.status}
                      onChange={(event) => updateStatus(complaint._id, event.target.value)}
                    >
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Modal isOpen={Boolean(selectedImage)} title={selectedImage?.title || 'Complaint Image'} onClose={() => setSelectedImage(null)}>
        {selectedImage && (
          <img
            src={selectedImage.src}
            alt={selectedImage.title}
            className="max-h-[70vh] w-full rounded-2xl object-contain"
          />
        )}
      </Modal>
    </div>
  );
};

export default ManageComplaintsPage;
