// App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Markets from './pages/Markets';
import Orders from './pages/Orders';
import Microservices from './pages/Microservices';
import Alerts from './pages/Alerts';
import AI from './pages/AI';

import Layout from './layouts/Layout';
import './index.css';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        Chargement...
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>

          {/* Public Route */}
          <Route path="/login" element={<Login />} />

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

            {/* All Pages */}
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="markets" element={<Markets />} />
            <Route path="orders" element={<Orders />} />
            <Route path="microservices" element={<Microservices />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="ai" element={<AI />} />
          </Route>

          {/* Wrong Route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;