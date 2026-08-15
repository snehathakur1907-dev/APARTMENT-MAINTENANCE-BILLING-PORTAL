import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ResidentDashboard from './pages/ResidentDashboard';
import InvoicesPage from './pages/InvoicesPage';
import PaymentPage from './pages/PaymentPage';
import ComplaintsPage from './pages/ComplaintsPage';
import NoticeBoardPage from './pages/NoticeBoardPage';
import AdminDashboard from './pages/AdminDashboard';
import ManageResidentsPage from './pages/ManageResidentsPage';
import ManageApartmentsPage from './pages/ManageApartmentsPage';
import ManageInvoicesPage from './pages/ManageInvoicesPage';
import ManageComplaintsPage from './pages/ManageComplaintsPage';
import ManageNoticesPage from './pages/ManageNoticesPage';
import PaymentHistoryPage from './pages/PaymentHistoryPage';

const AppLayout = ({ children }) => (
  <div className="app-shell min-h-screen">
    <Navbar />
    <main className="px-4 pb-10 md:px-8">{children}</main>
  </div>
);

const HomeRedirect = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/resident/dashboard'} replace />;
};

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute allowedRoles={['resident']} />}>
          <Route
            path="/resident/dashboard"
            element={
              <AppLayout>
                <ResidentDashboard />
              </AppLayout>
            }
          />
          <Route
            path="/resident/invoices"
            element={
              <AppLayout>
                <InvoicesPage />
              </AppLayout>
            }
          />
          <Route
            path="/resident/payments/:invoiceId"
            element={
              <AppLayout>
                <PaymentPage />
              </AppLayout>
            }
          />
          <Route
            path="/resident/complaints"
            element={
              <AppLayout>
                <ComplaintsPage />
              </AppLayout>
            }
          />
          <Route
            path="/resident/notices"
            element={
              <AppLayout>
                <NoticeBoardPage />
              </AppLayout>
            }
          />
          <Route
            path="/resident/payments/history"
            element={
              <AppLayout>
                <PaymentHistoryPage />
              </AppLayout>
            }
          />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route
            path="/admin/dashboard"
            element={
              <AppLayout>
                <AdminDashboard />
              </AppLayout>
            }
          />
          <Route
            path="/admin/residents"
            element={
              <AppLayout>
                <ManageResidentsPage />
              </AppLayout>
            }
          />
          <Route
            path="/admin/apartments"
            element={
              <AppLayout>
                <ManageApartmentsPage />
              </AppLayout>
            }
          />
          <Route
            path="/admin/invoices"
            element={
              <AppLayout>
                <ManageInvoicesPage />
              </AppLayout>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <AppLayout>
                <ManageComplaintsPage />
              </AppLayout>
            }
          />
          <Route
            path="/admin/notices"
            element={
              <AppLayout>
                <ManageNoticesPage />
              </AppLayout>
            }
          />
          <Route
            path="/admin/payments/history"
            element={
              <AppLayout>
                <PaymentHistoryPage />
              </AppLayout>
            }
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;
