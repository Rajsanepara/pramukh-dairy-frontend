import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import ClientsPage from './pages/ClientsPage.jsx';
import DailyEntryPage from './pages/DailyEntryPage.jsx';
import MonthlyBillingPage from './pages/MonthlyBillingPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import Layout from './components/Layout.jsx';
import { useAuth } from './services/AuthContext.jsx';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-xl">
        લોડ થઇ રહ્યું છે...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/daily" replace />} />
        <Route path="daily" element={<DailyEntryPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="billing" element={<MonthlyBillingPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;