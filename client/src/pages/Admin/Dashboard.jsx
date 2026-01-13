import { useEffect, useState } from 'react'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FiUsers, FiShield, FiDollarSign, FiAlertCircle } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import LoadingSkeleton from '../../components/common/LoadingSkeleton'

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const response = await adminAPI.getDashboard()
      setDashboard(response.data.dashboard)
    } catch (error) {
      toast.error('Failed to fetch dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton h-10 w-64 mb-8 rounded"></div>
        <div className="dashboard-stats mb-8">
          <LoadingSkeleton type="stat" count={4} />
        </div>
        <div className="dashboard-content">
          <LoadingSkeleton type="card" count={2} />
        </div>
      </div>
    )
  }

  if (!dashboard) {
    return (
      <div className="page-container">
        <EmptyState
          type="default"
          title="No Data Available"
          message="Unable to load dashboard data. Please try refreshing the page."
        />
      </div>
    )
  }

  const { metrics } = dashboard

  return (
    <div className="page-container">
      <h1 className="page-title">Admin Dashboard</h1>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="flex items-center">
            <FiUsers className="stat-icon text-blue-600" />
            <div className="stat-content">
              <p className="stat-label">Total NGOs</p>
              <p className="stat-value">{metrics.totalNGOs}</p>
              <p className="text-small-gray">{metrics.pendingNGOs} pending</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <FiShield className="stat-icon text-green-600" />
            <div className="stat-content">
              <p className="stat-label">Verified NGOs</p>
              <p className="stat-value">{metrics.verifiedNGOs}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <FiDollarSign className="stat-icon text-purple-600" />
            <div className="stat-content">
              <p className="stat-label">Total Donations</p>
              <p className="stat-value">₹{metrics.totalDonationAmount.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <FiAlertCircle className="stat-icon text-red-600" />
            <div className="stat-content">
              <p className="stat-label">Fraud Alerts</p>
              <p className="stat-value">{metrics.pendingAlerts}</p>
              <p className="text-xs text-red-500">Pending review</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">Pending NGOs</h2>
            <Link to="/admin/verify-ngos" className="dashboard-section-link">
              View All
            </Link>
          </div>
          <div className="dashboard-section-content">
            {dashboard.recentNGOs?.length > 0 ? (
              <div className="dashboard-list">
                {dashboard.recentNGOs.slice(0, 5).map((ngo) => (
                  <div key={ngo._id} className="dashboard-list-item">
                    <div>
                      <p className="dashboard-list-title">{ngo.name}</p>
                      <p className="dashboard-list-subtitle">{ngo.status}</p>
                    </div>
                    <Link to={`/admin/verify-ngos`} className="link">
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-state">No pending NGOs</p>
            )}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">Fraud Alerts</h2>
            <Link to="/admin/fraud-alerts" className="dashboard-section-link">
              View All
            </Link>
          </div>
          <div className="dashboard-section-content">
            {dashboard.recentAlerts?.length > 0 ? (
              <div className="dashboard-list">
                {dashboard.recentAlerts.slice(0, 5).map((alert) => (
                  <div key={alert._id} className="dashboard-list-item">
                    <div>
                      <p className="dashboard-list-title">{alert.ngo?.name}</p>
                      <p className="dashboard-list-subtitle">{alert.alertType}</p>
                    </div>
                    <span className={`badge ${
                      alert.riskScore > 70 ? 'badge-danger' :
                      alert.riskScore > 40 ? 'badge-warning' :
                      'badge-gray'
                    }`}>
                      Risk: {alert.riskScore}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-state">No fraud alerts</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard

