import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LockKeyhole, Mail } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import AnimatedBackground from '../components/AnimatedBackground';
import { useAuth } from '../context/AuthContext';
import { emitToast } from '../utils/helpers';

const LoginPage = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      await login(formData);
    } catch (error) {
      emitToast('error', error.response?.data?.message || 'Unable to login right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <AnimatedBackground />
      <GlassCard className="relative z-10 w-full max-w-md rounded-[28px] p-8">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[var(--text-secondary)]">Welcome Back</p>
        <h1 className="text-3xl font-bold text-[var(--text)]">Sign in to your portal</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
          Manage maintenance billing, complaints, and notices from a single secure dashboard.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <Mail size={16} />
              Email
            </label>
            <input
              className="glass-input"
              type="email"
              value={formData.email}
              onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
              placeholder="admin@portal.com"
              required
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <LockKeyhole size={16} />
              Password
            </label>
            <input
              className="glass-input"
              type="password"
              value={formData.password}
              onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="gradient-button w-full px-5 py-3 text-sm font-semibold" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          New resident?{' '}
          <Link to="/register" className="font-semibold text-[var(--secondary)]">
            Create an account
          </Link>
        </p>
      </GlassCard>
    </div>
  );
};

export default LoginPage;
