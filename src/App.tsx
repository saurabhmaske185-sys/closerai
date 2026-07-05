import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { motion } from 'motion/react';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import AISalesEmployee from './pages/AISalesEmployee';
import LeadIntelligence from './pages/LeadIntelligence';
import Billing from './pages/Billing';
import { AuthProvider } from './context/AuthContext';
import { LeadsProvider } from './context/LeadsContext';
import { ProtectedRoute } from './components/ProtectedRoute';

import Campaigns from './pages/Campaigns';

export default function App() {
  return (
    <AuthProvider>
      <LeadsProvider>
        <BrowserRouter>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="min-h-screen bg-brand-dark text-white selection:bg-neutral-800"
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/leads" element={
              <ProtectedRoute>
                <Leads />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/ai-sales-employee" element={
              <ProtectedRoute>
                <AISalesEmployee />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/lead-intelligence" element={
              <ProtectedRoute>
                <LeadIntelligence />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/campaigns" element={
              <ProtectedRoute>
                <Campaigns />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/billing" element={
              <ProtectedRoute>
                <Billing />
              </ProtectedRoute>
            } />
          </Routes>
        </motion.div>
        </BrowserRouter>
      </LeadsProvider>
    </AuthProvider>
  );
}
