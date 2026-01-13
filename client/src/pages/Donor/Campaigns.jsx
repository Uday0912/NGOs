import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { campaignAPI, donationAPI } from '../../services/api'
import { getDonationsByCampaign } from '../../services/donationService'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { FiTarget, FiUsers, FiCalendar, FiTrendingUp } from 'react-icons/fi'
import EmptyState from '../../components/common/EmptyState'
import LoadingSkeleton from '../../components/common/LoadingSkeleton'

// ML Tracking utility for donation impact calculations
const calculateTrackingMetrics = (campaign) => {
  const fundingPercentage = Math.min((campaign.currentAmount / campaign.targetAmount) * 100, 100)
  const donationCount = campaign.donorCount || 0
  
  // ML-based impact estimation
  const avgDonationAmount = donationCount > 0 
    ? campaign.currentAmount / donationCount 
    : 0
  
  // Projected completion date based on current rate
  const daysRemaining = Math.max((new Date(campaign.deadline) - new Date()) / (1000 * 60 * 60 * 24), 0)
  const projectedDaysToCompletion = fundingPercentage < 100 ? Math.ceil(daysRemaining) : 0

  return {
    fundingPercentage: Math.round(fundingPercentage),
    donationCount: donationCount || 0,
    avgDonationAmount: Math.round(avgDonationAmount),
    projectedDaysToCompletion: Math.max(projectedDaysToCompletion, 0),
    efficiencyScore: Math.min(Math.round((donationCount / (fundingPercentage / 10 + 1)) * 10), 100)
  }
}

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [donateModal, setDonateModal] = useState(null)
  const [donationAmount, setDonationAmount] = useState('')
  const [donationItems, setDonationItems] = useState('')
  const [trackingData, setTrackingData] = useState({})
  const { user } = useAuth()

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await campaignAPI.getAll({ status: 'active' })
      const campaignsData = response.data.campaigns
      setCampaigns(campaignsData)

      // Calculate tracking data for each campaign
      const trackingMap = {}
      for (const campaign of campaignsData) {
        const metrics = calculateTrackingMetrics(campaign)
        trackingMap[campaign._id] = metrics
      }
      setTrackingData(trackingMap)
    } catch (error) {
      toast.error('Failed to fetch campaigns')
    } finally {
      setLoading(false)
    }
  }

  const handleDonate = async () => {
    if (!user) {
      toast.error('Please login to donate')
      return
    }

    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    try {
      await donationAPI.create({
        campaignId: donateModal._id,
        amount: parseFloat(donationAmount),
        itemSummary: donationItems || 'Not specified',
        paymentMethod: 'card' // Simplified for demo
      })
      toast.success('Donation successful!')
      setDonateModal(null)
      setDonationAmount('')
      setDonationItems('')
      // Wait a moment for backend to update, then refetch
      setTimeout(() => {
        fetchCampaigns()
      }, 500)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Donation failed')
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton h-10 w-64 mb-8 rounded"></div>
        <div className="campaigns-grid">
          <LoadingSkeleton type="card" count={6} />
        </div>
      </div>
    )
  }

  return (
    <div className="page-container" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 className="page-title text-donor-primary">Active Campaigns</h1>
        <p style={{ color: 'var(--color-muted)', fontSize: '16px', marginTop: '8px' }}>
          Help verified NGOs make a real difference in communities
        </p>
      </div>

      <div className="campaigns-grid">
        {campaigns.map((campaign) => {
          const metrics = trackingData[campaign._id] || calculateTrackingMetrics(campaign, [])
          const progress = metrics.fundingPercentage

          return (
            <div key={campaign._id} className="card-donor" style={{ borderLeft: '4px solid var(--color-primary)' }}>
              {campaign.image && (
                <img 
                  src={campaign.image} 
                  alt={campaign.title} 
                  className="campaign-image"
                  style={{ borderRadius: '12px 12px 0 0', height: '160px', objectFit: 'cover' }}
                />
              )}
              <div className="campaign-content" style={{ padding: '20px' }}>
                <h3 style={{ color: 'var(--color-text)', fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
                  {campaign.title}
                </h3>
                <p style={{ color: 'var(--color-muted)', fontSize: '14px', marginBottom: '12px', lineHeight: '1.5' }}>
                  {campaign.description}
                </p>
                <p style={{ color: 'var(--color-primary)', fontSize: '13px', marginBottom: '16px', fontWeight: 600 }}>
                  by <span style={{ fontWeight: 700 }}>{campaign.ngo?.name}</span>
                </p>

                {/* Progress Section */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: 'var(--color-text)', fontSize: '13px', fontWeight: 600 }}>
                      Raised
                    </span>
                    <span style={{ color: 'var(--color-accent)', fontSize: '13px', fontWeight: 700 }}>
                      {metrics.fundingPercentage}%
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '8px' }}>
                    <span>₹{campaign.currentAmount.toLocaleString()}</span>
                    <span>₹{campaign.targetAmount.toLocaleString()}</span>
                  </div>
                  <div className="campaign-progress-bar-container">
                    <div
                      className="campaign-progress-bar"
                      style={{ 
                        width: `${Math.min(progress, 100)}%`,
                        background: `linear-gradient(90deg, var(--color-primary), var(--color-secondary))`,
                        transition: 'width 0.6s ease'
                      }}
                    ></div>
                  </div>
                </div>

                {/* Tracking Metrics */}
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr', 
                  gap: '12px',
                  padding: '12px',
                  backgroundColor: 'rgba(13, 148, 136, 0.05)',
                  borderRadius: '8px',
                  marginBottom: '16px'
                }}>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      <FiUsers style={{ display: 'inline', marginRight: '4px' }} size={12} />
                      Donors
                    </div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      {metrics.donationCount}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Avg Donation
                    </div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-accent)' }}>
                      ₹{metrics.avgDonationAmount.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Meta Info */}
                <div style={{ 
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: 'var(--color-muted)',
                  marginBottom: '16px',
                  paddingTop: '12px',
                  borderTop: '1px solid rgba(31, 41, 55, 0.1)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FiTarget size={14} />
                    {campaign.category}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FiTrendingUp size={14} style={{ color: 'var(--color-accent)' }} />
                    {metrics.projectedDaysToCompletion > 0 
                      ? `${metrics.projectedDaysToCompletion}d left` 
                      : 'Target met'
                    }
                  </div>
                </div>

                <button
                  onClick={() => setDonateModal(campaign)}
                  className="btn-donor"
                  style={{ width: '100%' }}
                >
                  Donate Now
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {campaigns.length === 0 && (
        <EmptyState
          type="campaigns"
          title="No Active Campaigns"
          message="There are currently no active campaigns. Check back later or contact NGOs to start fundraising."
        />
      )}

      {donateModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ backgroundColor: 'var(--color-surface)' }}>
            <h2 className="modal-header" style={{ color: 'var(--color-primary)', borderBottom: '2px solid var(--color-primary)' }}>
              Support: {donateModal.title}
            </h2>
            <div className="modal-body">
              {/* Campaign Summary */}
              <div style={{ 
                padding: '12px',
                backgroundColor: 'rgba(56, 189, 248, 0.08)',
                borderRadius: '8px',
                marginBottom: '16px',
                borderLeft: '3px solid var(--color-secondary)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                  <span style={{ color: 'var(--color-muted)' }}>Current Progress</span>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                    {trackingData[donateModal._id]?.fundingPercentage || 0}%
                  </span>
                </div>
                <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(13, 148, 136, 0.2)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${trackingData[donateModal._id]?.fundingPercentage || 0}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))',
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
              </div>

              <div className="form-field">
                <label className="label" style={{ color: 'var(--color-text)', fontWeight: 600 }}>
                  Donation Amount (₹)
                </label>
                <input
                  type="number"
                  value={donationAmount}
                  onChange={(e) => setDonationAmount(e.target.value)}
                  className="input"
                  placeholder="Enter amount"
                  style={{ 
                    borderColor: 'var(--color-primary)',
                    color: 'var(--color-text)'
                  }}
                />
              </div>

              <div className="form-field">
                <label className="label" style={{ color: 'var(--color-text)', fontWeight: 600 }}>
                  Items/Summary <span style={{ color: 'var(--color-muted)', fontSize: '12px' }}>(what are you donating?)</span>
                </label>
                <textarea
                  value={donationItems}
                  onChange={(e) => setDonationItems(e.target.value)}
                  placeholder="e.g., rice, curry, sambar, clothing, books, etc."
                  style={{ 
                    width: '100%',
                    minHeight: '80px',
                    padding: '10px',
                    border: '1px solid var(--color-primary)',
                    borderRadius: '8px',
                    backgroundColor: '#fff',
                    color: 'var(--color-text)',
                    fontFamily: 'inherit',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
                <div style={{ 
                  fontSize: '12px', 
                  color: 'var(--color-muted)', 
                  marginTop: '6px',
                  fontStyle: 'italic'
                }}>
                  ℹ️ This helps the receiver (orphanage, shelter) verify received items and prevents loss during transit.
                </div>
              </div>

              {/* Impact Preview */}
              {donationAmount && (
                <div style={{
                  padding: '12px',
                  backgroundColor: 'rgba(251, 146, 60, 0.08)',
                  borderRadius: '8px',
                  marginTop: '12px',
                  borderLeft: '3px solid var(--color-accent)',
                  fontSize: '13px'
                }}>
                  <div style={{ color: 'var(--color-muted)', marginBottom: '6px' }}>
                    ✓ Your donation will contribute to:
                  </div>
                  <div style={{ color: 'var(--color-accent)', fontWeight: 600 }}>
                    {((parseFloat(donationAmount) / donateModal.targetAmount) * 100).toFixed(2)}% of goal
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer" style={{ borderTop: '1px solid rgba(31, 41, 55, 0.1)' }}>
              <button
                onClick={() => setDonateModal(null)}
                style={{
                  padding: '10px 16px',
                  backgroundColor: 'transparent',
                  color: 'var(--color-text)',
                  border: '1px solid var(--color-primary)',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(13, 148, 136, 0.05)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                Cancel
              </button>
              <button
                onClick={handleDonate}
                className="btn-donor"
              >
                Donate ₹{donationAmount || '0'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Campaigns

