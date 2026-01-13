import { useEffect, useState } from 'react'
import { ngoAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FiDollarSign, FiTrendingUp, FiUsers, FiShield } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import LoadingSkeleton from '../../components/common/LoadingSkeleton'

const NGODashboard = () => {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const response = await ngoAPI.getDashboard()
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

  const { ngo, metrics } = dashboard

  return (
    <div className="page-container">
      <h1 className="page-title">NGO Dashboard</h1>

      {ngo.status !== 'verified' && (
        <div className="alert alert-warning">
          <p className="alert-text">Your NGO is pending verification. Please wait for admin approval.</p>
        </div>
      )}

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="flex items-center">
            <FiDollarSign className="stat-icon text-green-600" />
            <div className="stat-content">
              <p className="stat-label">Funds Received</p>
              <p className="stat-value">₹{metrics.totalFundsReceived.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <FiTrendingUp className="stat-icon text-blue-600" />
            <div className="stat-content">
              <p className="stat-label">Funds Used</p>
              <p className="stat-value">₹{metrics.totalFundsUsed.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <FiShield className="stat-icon text-purple-600" />
            <div className="stat-content">
              <p className="stat-label">Transparency Score</p>
              <p className="stat-value">{metrics.transparencyScore}</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center">
            <FiUsers className="stat-icon text-orange-600" />
            <div className="stat-content">
              <p className="stat-label">Active Campaigns</p>
              <p className="stat-value">{metrics.activeCampaigns}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">Recent Donations</h2>
          </div>
          <div className="dashboard-section-content">
            {dashboard.recentDonations?.length > 0 ? (
              <div className="dashboard-list">
                {dashboard.recentDonations.map((donation) => (
                  <div key={donation._id} className="dashboard-list-item">
                    <div>
                      <p className="dashboard-list-title">₹{donation.amount.toLocaleString()}</p>
                      <p className="dashboard-list-subtitle">{new Date(donation.donatedAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`badge ${
                      donation.status === 'used' ? 'badge-success' :
                      donation.status === 'allocated' ? 'badge-info' :
                      'badge-gray'
                    }`}>
                      {donation.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8">
                <p className="empty-state text-center">No recent donations</p>
              </div>
            )}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="dashboard-section-header">
            <h2 className="dashboard-section-title">Recent Transactions</h2>
          </div>
          <div className="dashboard-section-content">
            {dashboard.recentTransactions?.length > 0 ? (
              <div className="dashboard-list">
                {dashboard.recentTransactions.map((txn) => (
                  <div key={txn._id} className="dashboard-list-item">
                    <div>
                      <p className="dashboard-list-title">{txn.description}</p>
                      <p className="dashboard-list-subtitle">{txn.category} • {new Date(txn.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p className="font-semibold">₹{txn.amount.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8">
                <p className="empty-state text-center">No recent transactions</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Link to="/ngo/fund-usage" className="btn-link">
          Update Fund Usage
        </Link>
      </div>
    </div>
  )
}

export default NGODashboard

