import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Markets from './pages/Markets';
import Orders from './pages/Orders';
import Microservices from './pages/Microservices';
import Alerts from './pages/Alerts';
import AI from './pages/AI';
import Monitoring from './pages/Monitoring';

// Admin pages
import Users from './pages/Users';
import Settings from './pages/Settings';
import Logs from './pages/Logs';

// Auth pages
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import Layout from './layouts/Layout';
import './index.css';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>Chargement...</div>;
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  // Based on your AuthContext, user.role determines if admin
  return user?.role === 'admin' ? children : <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>

          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Protected Layout Route */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Redirect "/" → "/dashboard" */}
            <Route index element={<Navigate to="/dashboard" replace />} />

            {/* Shared Pages (Opérateur & Admin) */}
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="markets" element={<Markets />} />
            <Route path="orders" element={<Orders />} />
            <Route path="microservices" element={<Microservices />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="ai" element={<AI />} />
            <Route path="monitoring" element={<Monitoring />} />
            <Route path="settings" element={<Settings />} />

            {/* Admin Only Pages */}
            <Route path="users" element={<AdminRoute><Users /></AdminRoute>} />
            <Route path="logs" element={<AdminRoute><Logs /></AdminRoute>} />

          </Route>

          {/* Wrong Route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;