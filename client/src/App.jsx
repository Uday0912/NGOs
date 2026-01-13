import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/common/PrivateRoute'
import Navbar from './components/common/Navbar'

// Auth Pages
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'

// Donor Pages
import DonorDashboard from './pages/Donor/Dashboard'
import Campaigns from './pages/Donor/Campaigns'
import DonationTracking from './pages/Donor/DonationTracking'
import ImpactReports from './pages/Donor/ImpactReports'

// NGO Pages
import NGODashboard from './pages/NGO/Dashboard'
import NGOCampaigns from './pages/NGO/Campaigns'
import FundUsage from './pages/NGO/FundUsage'

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard'
import VerifyNGOs from './pages/Admin/VerifyNGOs'
import FraudAlerts from './pages/Admin/FraudAlerts'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%)' }}>
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Donor Routes */}
            <Route path="/donor" element={<PrivateRoute><DonorDashboard /></PrivateRoute>} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/donor/tracking/:id" element={<PrivateRoute><DonationTracking /></PrivateRoute>} />
            <Route path="/donor/reports" element={<PrivateRoute><ImpactReports /></PrivateRoute>} />
            
            {/* NGO Routes */}
            <Route path="/ngo/dashboard" element={<PrivateRoute role="ngo"><NGODashboard /></PrivateRoute>} />
            <Route path="/ngo/campaigns" element={<PrivateRoute role="ngo"><NGOCampaigns /></PrivateRoute>} />
            <Route path="/ngo/fund-usage" element={<PrivateRoute role="ngo"><FundUsage /></PrivateRoute>} />
            
            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
            <Route path="/admin/verify-ngos" element={<PrivateRoute role="admin"><VerifyNGOs /></PrivateRoute>} />
            <Route path="/admin/fraud-alerts" element={<PrivateRoute role="admin"><FraudAlerts /></PrivateRoute>} />
            
            <Route path="/" element={<Navigate to="/campaigns" replace />} />
          </Routes>
          <Toaster position="top-right" />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App

