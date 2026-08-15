import { Link, NavLink } from 'react-router-dom';
import { Building2, LogOut, MoonStar, SunMedium } from 'lucide-react';
import GlassCard from './GlassCard';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();

  const residentLinks = [
    { to: '/resident/dashboard', label: 'Dashboard' },
    { to: '/resident/invoices', label: 'Invoices' },
    { to: '/resident/complaints', label: 'Complaints' },
    { to: '/resident/notices', label: 'Notices' },
    { to: '/resident/payments/history', label: 'Payments' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/residents', label: 'Residents' },
    { to: '/admin/apartments', label: 'Apartments' },
    { to: '/admin/invoices', label: 'Invoices' },
    { to: '/admin/complaints', label: 'Complaints' },
    { to: '/admin/notices', label: 'Notices' },
  ];

  const links = user?.role === 'admin' ? adminLinks : residentLinks;

  return (
    <div className="sticky top-0 z-40 px-4 pb-4 pt-4 md:px-8">
      <GlassCard className="rounded-3xl px-4 py-4 md:px-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-gradient-to-br from-violet-500 to-sky-500 p-3 text-white">
              <Building2 size={22} />
            </div>
            <div>
              <Link to={user?.role === 'admin' ? '/admin/dashboard' : '/resident/dashboard'}>
                <h1 className="text-lg font-bold tracking-tight text-[var(--text)]">
                  Apartment Maintenance & Billing Portal
                </h1>
              </Link>
              <p className="text-sm text-[var(--text-secondary)]">
                Signed in as {user?.name} ({user?.role})
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
            <nav className="flex flex-wrap gap-2">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-white/15 text-[var(--text)] shadow-lg'
                        : 'text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text)]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2 self-end xl:self-auto">
              <button type="button" onClick={toggle} className="subtle-button p-3" aria-label="Toggle theme">
                {theme === 'dark' ? <SunMedium size={18} /> : <MoonStar size={18} />}
              </button>
              <button type="button" onClick={logout} className="subtle-button flex items-center gap-2 px-4 py-3">
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default Navbar;
