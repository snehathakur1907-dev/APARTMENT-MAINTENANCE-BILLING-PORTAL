import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import GlassCard from '../components/GlassCard';
import AnimatedBackground from '../components/AnimatedBackground';
import { emitToast } from '../utils/helpers';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    buildingBlock: '',
    apartmentUnit: '',
    contactDetails: '',
    password: '',
  });
  const [blocks, setBlocks] = useState(['A', 'B', 'C', 'D']);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadBlocks = async () => {
      try {
        const response = await api.get('/apartments/blocks');
        const apiBlocks = response.data.data.blocks;
        if (Array.isArray(apiBlocks) && apiBlocks.length > 0) {
          setBlocks(apiBlocks);
          setFormData((current) => ({
            ...current,
            buildingBlock: current.buildingBlock || apiBlocks[0],
          }));
          return;
        }
      } catch (_error) {
        setBlocks(['A', 'B', 'C', 'D']);
      }

      setFormData((current) => ({
        ...current,
        buildingBlock: current.buildingBlock || 'A',
      }));
    };

    loadBlocks();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/auth/register', {
        ...formData,
        apartmentNumber: `${formData.buildingBlock}-${formData.apartmentUnit}`,
      });
      emitToast('success', 'Registration successful. Please login with your new account.');
      navigate('/login');
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to register right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <AnimatedBackground />
      <GlassCard className="relative z-10 w-full max-w-xl rounded-[28px] p-8">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[var(--text-secondary)]">Resident Registration</p>
        <h1 className="text-3xl font-bold text-[var(--text)]">Create your portal access</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
          Register as a resident to view invoices, raise complaints, and stay updated on society notices.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">Full Name</label>
            <input className="glass-input" name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">Email</label>
            <input className="glass-input" type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">Building Block</label>
            <select className="glass-input" name="buildingBlock" value={formData.buildingBlock} onChange={handleChange} required>
              {blocks.map((block) => (
                <option key={block} value={block}>
                  Block {block}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">Apartment Number</label>
            <input className="glass-input" name="apartmentUnit" value={formData.apartmentUnit} onChange={(event) => setFormData((current) => ({ ...current, apartmentUnit: event.target.value.replace(/\D/g, '') }))} inputMode="numeric" pattern="[0-9]*" placeholder="101" required />
          </div>
          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">Contact</label>
            <input className="glass-input" name="contactDetails" value={formData.contactDetails} onChange={handleChange} />
          </div>
          <div>
            <label className="mb-2 block text-sm text-[var(--text-secondary)]">Password</label>
            <input
              className="glass-input"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          <div className="md:col-span-2">
            <button type="submit" className="gradient-button w-full px-5 py-3 text-sm font-semibold" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Register'}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--secondary)]">
            Go to login
          </Link>
        </p>
      </GlassCard>
    </div>
  );
};

export default RegisterPage;
