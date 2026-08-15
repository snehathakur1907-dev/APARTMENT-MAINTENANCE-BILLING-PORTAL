import { useEffect, useState } from 'react';
import { Edit3, Pin, PinOff, Trash2 } from 'lucide-react';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';
import Modal from '../components/Modal';
import { emitToast, formatDate } from '../utils/helpers';

const defaultForm = { title: '', content: '' };

const ManageNoticesPage = () => {
  const [notices, setNotices] = useState([]);
  const [formData, setFormData] = useState(defaultForm);
  const [editingNotice, setEditingNotice] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadNotices = async () => {
    const response = await api.get('/notices');
    setNotices(response.data.data.notices);
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/notices', formData);
      emitToast('success', 'Notice posted successfully.');
      setFormData(defaultForm);
      await loadNotices();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to post notice.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (noticeId) => {
    try {
      await api.delete(`/notices/${noticeId}`);
      emitToast('success', 'Notice deleted successfully.');
      await loadNotices();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to delete notice.');
    }
  };

  const openEditModal = (notice) => {
    setEditingNotice(notice);
    setFormData({ title: notice.title, content: notice.content });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingNotice(null);
    setFormData(defaultForm);
    setIsModalOpen(false);
  };

  const handleUpdateNotice = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      await api.put(`/notices/${editingNotice._id}`, formData);
      emitToast('success', 'Notice updated successfully.');
      closeModal();
      await loadNotices();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to update notice.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePin = async (notice) => {
    try {
      const response = await api.patch(`/notices/${notice._id}/pin`);
      emitToast('success', response.data.message);
      await loadNotices();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to update pin state.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-[var(--text)]">Manage Notices</h2>
        <p className="mt-2 text-[var(--text-secondary)]">Post community announcements and keep the board up to date.</p>
      </div>

      <GlassCard className="rounded-3xl p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="glass-input" placeholder="Notice title" value={formData.title} onChange={(event) => setFormData((current) => ({ ...current, title: event.target.value }))} required />
          <textarea className="glass-input min-h-32 resize-none" placeholder="Write the notice content" value={formData.content} onChange={(event) => setFormData((current) => ({ ...current, content: event.target.value }))} required />
          <button type="submit" className="gradient-button px-5 py-3 text-sm font-semibold" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Notice'}
          </button>
        </form>
      </GlassCard>

      <div className="grid gap-4">
        {notices.map((notice) => (
          <GlassCard key={notice._id} className={`rounded-3xl p-5 ${notice.isPinned ? 'border-violet-400/35' : ''}`}>
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--text-secondary)]">{formatDate(notice.createdAt)}</p>
                <h3 className="mt-2 text-xl font-semibold text-[var(--text)]">{notice.title}</h3>
                <p className="mt-3 max-w-4xl text-sm leading-7 text-[var(--text-secondary)]">{notice.content}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => openEditModal(notice)} className="subtle-button flex items-center gap-2 px-4 py-3">
                  <Edit3 size={16} />
                  Edit
                </button>
                <button type="button" onClick={() => handleTogglePin(notice)} className={`subtle-button flex items-center gap-2 px-4 py-3 ${notice.isPinned ? 'border-violet-400/35 text-violet-200' : ''}`}>
                  {notice.isPinned ? <PinOff size={16} /> : <Pin size={16} />}
                  {notice.isPinned ? 'Unpin' : 'Pin'}
                </button>
                <button type="button" onClick={() => handleDelete(notice._id)} className="subtle-button flex items-center gap-2 px-4 py-3 text-rose-300">
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      <Modal isOpen={isModalOpen} title="Edit Notice" onClose={closeModal}>
        <form onSubmit={handleUpdateNotice} className="space-y-4">
          <input className="glass-input" value={formData.title} onChange={(event) => setFormData((current) => ({ ...current, title: event.target.value }))} placeholder="Notice title" required />
          <textarea className="glass-input min-h-36 resize-none" value={formData.content} onChange={(event) => setFormData((current) => ({ ...current, content: event.target.value }))} placeholder="Notice content" required />
          <button type="submit" className="gradient-button px-5 py-3 text-sm font-semibold" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageNoticesPage;
