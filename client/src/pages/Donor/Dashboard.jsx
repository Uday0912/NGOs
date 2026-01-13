import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { donationAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { FiDollarSign, FiTrendingUp, FiEye } from 'react-icons/fi'
import EmptyState from '../../components/common/EmptyState'
import LoadingSkeleton from '../../components/common/LoadingSkeleton'

const DonorDashboard = () => {
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalDonated: 0,
    totalDonations: 0,
    activeCampaigns: 0
  })

  useEffect(() => {
    fetchDonations()
  }, [])

  const fetchDonations = async () => {
    try {
      const response = await donationAPI.getMyDonations()
      const donationsData = response.data.donations
      setDonations(donationsData)

      const total = donationsData.reduce((sum, d) => sum + d.amount, 0)
      
      setStats({
        totalDonated: total,
        totalDonations: donationsData.length,
        activeCampaigns: new Set(donationsData.map(d => d.campaign?._id)).size
      })
    } catch (error) {
      toast.error('Failed to fetch donations')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton h-10 w-64 mb-8 rounded"></div>
        <div className="dashboard-stats mb-8">
          <LoadingSkeleton type="stat" count={3} />
        </div>
        <LoadingSkeleton type="table" />
      </div>
    )
  }

  return (
    <div className="page-container" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ 
          color: 'var(--color-primary)',
          fontSize: '32px',
          fontWeight: 800,
          marginBottom: '4px'
        }}>
          My Dashboard
        </h1>
        <p style={{ color: 'var(--color-muted)', fontSize: '14px' }}>
          Track your donations and their impact
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {/* Total Donated Card */}
        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid rgba(13, 148, 136, 0.1)',
          transition: 'all 0.3s ease'
        }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              backgroundColor: 'rgba(13, 148, 136, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <FiDollarSign style={{ fontSize: '24px', color: 'var(--color-primary)', fontWeight: 700 }} />
            </div>
            <div>
              <p style={{ 
                color: 'var(--color-muted)',
                fontSize: '13px',
                fontWeight: 500,
                marginBottom: '4px'
              }}>
                Total Donated
              </p>
              <p style={{
                color: 'var(--color-primary)',
                fontSize: '24px',
                fontWeight: 700
              }}>
                ₹{stats.totalDonated.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Total Donations Card */}
        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid rgba(56, 189, 248, 0.1)',
          transition: 'all 0.3s ease'
        }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              backgroundColor: 'rgba(56, 189, 248, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <FiTrendingUp style={{ fontSize: '24px', color: 'var(--color-secondary)', fontWeight: 700 }} />
            </div>
            <div>
              <p style={{ 
                color: 'var(--color-muted)',
                fontSize: '13px',
                fontWeight: 500,
                marginBottom: '4px'
              }}>
                Total Donations
              </p>
              <p style={{
                color: 'var(--color-secondary)',
                fontSize: '24px',
                fontWeight: 700
              }}>
                {stats.totalDonations}
              </p>
            </div>
          </div>
        </div>

        {/* Active Campaigns Card */}
        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid rgba(251, 146, 60, 0.1)',
          transition: 'all 0.3s ease'
        }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              backgroundColor: 'rgba(251, 146, 60, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <FiEye style={{ fontSize: '24px', color: 'var(--color-accent)', fontWeight: 700 }} />
            </div>
            <div>
              <p style={{ 
                color: 'var(--color-muted)',
                fontSize: '13px',
                fontWeight: 500,
                marginBottom: '4px'
              }}>
                Active Campaigns
              </p>
              <p style={{
                color: 'var(--color-accent)',
                fontSize: '24px',
                fontWeight: 700
              }}>
                {stats.activeCampaigns}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* My Donations Table */}
      <div style={{
        backgroundColor: 'var(--color-surface)',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: 'var(--shadow-md)',
        border: '1px solid rgba(13, 148, 136, 0.1)',
        overflowX: 'auto'
      }}>
        <h2 style={{
          color: 'var(--color-text)',
          fontSize: '18px',
          fontWeight: 700,
          marginBottom: '20px'
        }}>
          My Donations
        </h2>
        
        {donations.length > 0 ? (
          <table style={{
            width: '100%',
            borderCollapse: 'collapse'
          }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-primary)' }}>
                <th style={{ 
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>Campaign</th>
                <th style={{ 
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>NGO</th>
                <th style={{ 
                  padding: '12px 16px',
                  textAlign: 'right',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>Amount</th>
                <th style={{ 
                  padding: '12px 16px',
                  textAlign: 'center',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>Status</th>
                <th style={{ 
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>Date</th>
                <th style={{ 
                  padding: '12px 16px',
                  textAlign: 'center',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((donation) => (
                <tr key={donation._id} style={{
                  borderBottom: '1px solid rgba(31, 41, 55, 0.08)',
                  transition: 'background-color 0.2s'
                }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(13, 148, 136, 0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ 
                    padding: '16px',
                    color: 'var(--color-text)',
                    fontWeight: 500,
                    fontSize: '14px'
                  }}>
                    {donation.campaign?.title || 'N/A'}
                  </td>
                  <td style={{ 
                    padding: '16px',
                    color: 'var(--color-muted)',
                    fontSize: '14px'
                  }}>
                    {donation.ngo?.name || 'N/A'}
                  </td>
                  <td style={{ 
                    padding: '16px',
                    color: 'var(--color-accent)',
                    fontWeight: 700,
                    fontSize: '14px',
                    textAlign: 'right'
                  }}>
                    ₹{donation.amount.toLocaleString()}
                  </td>
                  <td style={{ 
                    padding: '16px',
                    textAlign: 'center'
                  }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 600,
                      backgroundColor: donation.status === 'used' 
                        ? 'rgba(13, 148, 136, 0.15)' 
                        : donation.status === 'allocated' 
                        ? 'rgba(56, 189, 248, 0.15)'
                        : 'rgba(100, 116, 139, 0.15)',
                      color: donation.status === 'used'
                        ? 'var(--color-primary)'
                        : donation.status === 'allocated'
                        ? 'var(--color-secondary)'
                        : 'var(--color-muted)'
                    }}>
                      {donation.status}
                    </span>
                  </td>
                  <td style={{ 
                    padding: '16px',
                    color: 'var(--color-muted)',
                    fontSize: '14px'
                  }}>
                    {new Date(donation.donatedAt).toLocaleDateString()}
                  </td>
                  <td style={{ 
                    padding: '16px',
                    textAlign: 'center'
                  }}>
                    <Link
                      to={`/donor/tracking/${donation._id}`}
                      style={{
                        color: 'var(--color-primary)',
                        fontWeight: 600,
                        textDecoration: 'none',
                        fontSize: '14px',
                        transition: 'opacity 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.opacity = '0.7'}
                      onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                    >
                      Track
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            type="donations"
            title="No Donations Yet"
            message="Start making a difference! Browse active campaigns and support causes you care about."
            actionText="Browse Campaigns"
            actionLink="/campaigns"
          />
        )}
      </div>
    </div>
  )
}

export default DonorDashboard

