import { useEffect, useState } from 'react';
import api from '../api/axios';
import ComplaintCard from '../components/ComplaintCard';
import GlassCard from '../components/GlassCard';
import { emitToast } from '../utils/helpers';

const complaintGroups = {
  Plumbing: 'Plumbing',
  Electrical: 'Electrical',
  Carpentry: 'Carpentry',
  'HVAC / AC': 'HVAC / AC',
  'Fire & Safety': 'Fire & Safety',
  'Common Areas': 'Common Areas',
  Other: 'Other',
};

const ComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [form, setForm] = useState({
    subject: '',
    category: '',
    complaintDescription: '',
    image: null,
  });
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadComplaints = async () => {
    const response = await api.get('/complaints');
    setComplaints(response.data.data.complaints);
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('subject', form.subject);
      formData.append('category', form.category);
      formData.append('complaintDescription', form.complaintDescription);
      if (form.image) {
        formData.append('image', form.image);
      }
      await api.post('/complaints', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setForm({
        subject: '',
        category: '',
        complaintDescription: '',
        image: null,
      });
      setPreviewUrl('');
      emitToast('success', 'Complaint submitted successfully.');
      await loadComplaints();
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setForm((current) => ({ ...current, image: null }));
      setPreviewUrl('');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      emitToast('error', 'Image exceeds 5MB limit.');
      event.target.value = '';
      setForm((current) => ({ ...current, image: null }));
      setPreviewUrl('');
      return;
    }

    setForm((current) => ({ ...current, image: file }));
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(URL.createObjectURL(file));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-[var(--text)]">Complaints</h2>
        <p className="mt-2 text-[var(--text-secondary)]">Report issues quickly and track resolution progress.</p>
      </div>

      <GlassCard className="rounded-3xl p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm text-[var(--text-secondary)]">Submit a Complaint</label>
          <input className="glass-input" placeholder="Subject" maxLength={100} value={form.subject} onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))} required />
          <select className="glass-input" value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} required>
            <option value="">Select category</option>
            {Object.entries(complaintGroups).map(([group, value]) => (
              <option key={group} value={value}>
                {group}
              </option>
            ))}
          </select>
          <textarea
            className="glass-input min-h-36 resize-none"
            value={form.complaintDescription}
            maxLength={500}
            onChange={(event) => setForm((current) => ({ ...current, complaintDescription: event.target.value }))}
            placeholder="Describe the maintenance issue or concern..."
            required
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-[var(--text-secondary)]">Upload Image (optional)</p>
            <p className="text-xs text-[var(--text-secondary)]">{form.complaintDescription.length}/500</p>
          </div>
          <input className="glass-input file:mr-4 file:rounded-xl file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-[var(--text)]" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} />
          {form.image && <p className="text-sm text-[var(--text-secondary)]">Selected: {form.image.name}</p>}
          {previewUrl && <img src={previewUrl} alt="Complaint preview" className="h-32 w-32 rounded-2xl border border-white/10 object-cover" />}
          <button type="submit" className="gradient-button px-5 py-3 text-sm font-semibold" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </GlassCard>

      <div className="grid gap-4">
        {complaints.map((complaint) => (
          <ComplaintCard key={complaint._id} complaint={complaint} />
        ))}
      </div>
    </div>
  );
};

export default ComplaintsPage;
