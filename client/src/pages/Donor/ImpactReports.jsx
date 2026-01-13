import { useEffect, useState } from 'react'
import { donationAPI } from '../../services/api'
import toast from 'react-hot-toast'
import EmptyState from '../../components/common/EmptyState'
import LoadingSkeleton from '../../components/common/LoadingSkeleton'
import { FiTrendingUp, FiAward, FiUsers, FiTarget, FiRefreshCw, FiTrash2 } from 'react-icons/fi'

const ImpactReports = () => {
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDonations()
  }, [])

  const fetchDonations = async () => {
    try {
      const response = await donationAPI.getMyDonations()
      const donationsData = response.data.donations
      
      // Fetch tracking data for each donation to get the actual used amount
      const donationsWithTracking = await Promise.all(
        donationsData.map(async (donation) => {
          try {
            const trackingResponse = await donationAPI.getTracking(donation._id)
            return {
              ...donation,
              usedAmount: trackingResponse.data.tracking.totalUsed || 0
            }
          } catch (error) {
            // If tracking fails, assume no usage
            return {
              ...donation,
              usedAmount: 0
            }
          }
        })
      )
      
      setDonations(donationsWithTracking)
    } catch (error) {
      toast.error('Failed to fetch donations')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    setLoading(true)
    fetchDonations()
  }

  const handleDeleteDonation = async (donationId) => {
    if (window.confirm('Are you sure you want to delete this donation record? This action cannot be undone.')) {
      try {
        await donationAPI.delete(donationId)
        toast.success('Donation deleted successfully')
        setDonations(donations.filter(d => d._id !== donationId))
      } catch (error) {
        toast.error('Failed to delete donation')
      }
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton h-10 w-64 mb-8 rounded"></div>
        <LoadingSkeleton type="card" count={1} />
      </div>
    )
  }

  // Calculate impact statistics
  const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0)
  const totalUsed = donations.reduce((sum, d) => sum + (d.usedAmount || 0), 0)
  const usedPercentage = donations.length > 0 ? Math.round((totalUsed / totalDonated) * 100) || 0 : 0
  
  // Group donations by campaign for distribution chart
  const campaignGroups = donations.reduce((acc, donation) => {
    const campaign = donation.campaign?.title || 'Unknown Campaign'
    const existing = acc.find(g => g.campaign === campaign)
    if (existing) {
      existing.amount += donation.amount
      existing.count += 1
    } else {
      acc.push({ campaign, amount: donation.amount, count: 1 })
    }
    return acc
  }, []).sort((a, b) => b.amount - a.amount)

  const topCampaignAmount = campaignGroups.length > 0 ? campaignGroups[0].amount : 0
  const colors = ['#0D9488', '#38BDF8', '#FB923C', '#10B981', '#8B5CF6']

  return (
    <div className="page-container" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title text-donor-primary">Impact Reports</h1>
          <p style={{ color: 'var(--color-muted)', fontSize: '16px', marginTop: '8px' }}>
            Track your contribution impact across campaigns
          </p>
        </div>
        <button
          onClick={handleRefresh}
          style={{
            padding: '10px 16px',
            backgroundColor: 'var(--color-primary)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <FiRefreshCw size={16} /> Refresh
        </button>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          type="reports"
          title="No Impact Reports Yet"
          message="Make a donation to see your impact reports and track how your contributions are making a difference."
          actionText="Browse Campaigns"
          actionLink="/campaigns"
        />
      ) : (
        <>
          {/* Impact Summary Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '20px',
            marginBottom: '32px'
          }}>
            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid rgba(13, 148, 136, 0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{
                    color: 'var(--color-muted)',
                    fontSize: '13px',
                    fontWeight: 500,
                    marginBottom: '8px'
                  }}>Total Donated</p>
                  <p style={{
                    color: 'var(--color-primary)',
                    fontSize: '32px',
                    fontWeight: 700
                  }}>₹{totalDonated.toLocaleString()}</p>
                </div>
                <FiTrendingUp size={24} style={{ color: 'var(--color-primary)', opacity: 0.3 }} />
              </div>
              <p style={{
                color: 'var(--color-muted)',
                fontSize: '12px',
                marginTop: '12px',
                paddingTop: '12px',
                borderTop: '1px solid rgba(13, 148, 136, 0.1)'
              }}>
                ✓ Across {donations.length} donation{donations.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid rgba(56, 189, 248, 0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{
                    color: 'var(--color-muted)',
                    fontSize: '13px',
                    fontWeight: 500,
                    marginBottom: '8px'
                  }}>Amount Used</p>
                  <p style={{
                    color: 'var(--color-secondary)',
                    fontSize: '32px',
                    fontWeight: 700
                  }}>₹{totalUsed.toLocaleString()}</p>
                </div>
                <FiTarget size={24} style={{ color: 'var(--color-secondary)', opacity: 0.3 }} />
              </div>
              <p style={{
                color: 'var(--color-muted)',
                fontSize: '12px',
                marginTop: '12px',
                paddingTop: '12px',
                borderTop: '1px solid rgba(56, 189, 248, 0.1)'
              }}>
                ✓ {usedPercentage}% utilization rate
              </p>
            </div>

            <div style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid rgba(251, 146, 60, 0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{
                    color: 'var(--color-muted)',
                    fontSize: '13px',
                    fontWeight: 500,
                    marginBottom: '8px'
                  }}>Campaigns Supported</p>
                  <p style={{
                    color: 'var(--color-accent)',
                    fontSize: '32px',
                    fontWeight: 700
                  }}>{campaignGroups.length}</p>
                </div>
                <FiAward size={24} style={{ color: 'var(--color-accent)', opacity: 0.3 }} />
              </div>
              <p style={{
                color: 'var(--color-muted)',
                fontSize: '12px',
                marginTop: '12px',
                paddingTop: '12px',
                borderTop: '1px solid rgba(251, 146, 60, 0.1)'
              }}>
                ✓ Helping different causes
              </p>
            </div>
          </div>

          {/* Donation Distribution Visualization */}
          <div style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: 'var(--shadow-md)',
            border: '1px solid rgba(13, 148, 136, 0.1)',
            marginBottom: '32px'
          }}>
            <h2 style={{
              color: 'var(--color-primary)',
              fontSize: '18px',
              fontWeight: 700,
              marginBottom: '24px',
              borderBottom: '2px solid var(--color-primary)',
              paddingBottom: '12px'
            }}>Donation Distribution by Campaign</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              {campaignGroups.map((group, idx) => {
                const percentage = (group.amount / totalDonated) * 100
                const barColor = colors[idx % colors.length]
                return (
                  <div key={idx}>
                    <div style={{ marginBottom: '8px' }}>
                      <p style={{
                        color: 'var(--color-text)',
                        fontSize: '14px',
                        fontWeight: 600,
                        marginBottom: '4px'
                      }}>
                        {group.campaign}
                      </p>
                      <p style={{
                        color: 'var(--color-muted)',
                        fontSize: '12px'
                      }}>
                        ₹{group.amount.toLocaleString()} ({percentage.toFixed(1)}%) • {group.count} donation{group.count !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '12px',
                      backgroundColor: 'rgba(13, 148, 136, 0.1)',
                      borderRadius: '6px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${percentage}%`,
                        height: '100%',
                        backgroundColor: barColor,
                        transition: 'width 0.4s ease',
                        borderRadius: '6px'
                      }}></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Donation Details Table */}
          <div style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: 'var(--shadow-md)',
            border: '1px solid rgba(13, 148, 136, 0.1)',
            overflowX: 'auto'
          }}>
            <h2 style={{
              color: 'var(--color-primary)',
              fontSize: '18px',
              fontWeight: 700,
              marginBottom: '24px',
              borderBottom: '2px solid var(--color-primary)',
              paddingBottom: '12px'
            }}>Donation History</h2>
            
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid rgba(13, 148, 136, 0.1)' }}>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 0',
                    color: 'var(--color-muted)',
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                  }}>Campaign</th>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 0',
                    color: 'var(--color-muted)',
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                  }}>Amount</th>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 0',
                    color: 'var(--color-muted)',
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                  }}>Items/Summary</th>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 0',
                    color: 'var(--color-muted)',
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                  }}>Status</th>
                  <th style={{
                    textAlign: 'left',
                    padding: '12px 0',
                    color: 'var(--color-muted)',
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                  }}>Date</th>
                  <th style={{
                    textAlign: 'center',
                    padding: '12px 0',
                    color: 'var(--color-muted)',
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                  }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {donations.sort((a, b) => new Date(b.donatedAt) - new Date(a.donatedAt)).map((donation) => (
                  <tr
                    key={donation._id}
                    style={{
                      borderBottom: '1px solid rgba(13, 148, 136, 0.08)',
                      transition: 'background-color 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(13, 148, 136, 0.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{
                      padding: '16px 0',
                      color: 'var(--color-text)',
                      fontSize: '14px',
                      fontWeight: 500
                    }}>
                      {donation.campaign?.title || 'Unknown'}
                    </td>
                    <td style={{
                      padding: '16px 0',
                      color: 'var(--color-primary)',
                      fontSize: '14px',
                      fontWeight: 700
                    }}>
                      ₹{donation.amount.toLocaleString()}
                    </td>
                    <td style={{
                      padding: '16px 0',
                      color: 'var(--color-text)',
                      fontSize: '13px',
                      maxWidth: '200px',
                      wordWrap: 'break-word'
                    }}>
                      <span style={{
                        padding: '6px 12px',
                        backgroundColor: 'rgba(13, 148, 136, 0.1)',
                        borderRadius: '6px',
                        display: 'inline-block'
                      }}>
                        {donation.itemSummary || 'Not specified'}
                      </span>
                    </td>
                    <td style={{
                      padding: '16px 0',
                      fontSize: '13px'
                    }}>
                      <span style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        backgroundColor: donation.status === 'used' ? 'rgba(13, 148, 136, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                        color: donation.status === 'used' ? 'var(--color-primary)' : 'var(--color-secondary)',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        display: 'inline-block'
                      }}>
                        {donation.status}
                      </span>
                    </td>
                    <td style={{
                      padding: '16px 0',
                      color: 'var(--color-muted)',
                      fontSize: '13px'
                    }}>
                      {new Date(donation.donatedAt).toLocaleDateString()}
                    </td>
                    <td style={{
                      padding: '16px 0',
                      textAlign: 'center'
                    }}>
                      <button
                        onClick={() => handleDeleteDonation(donation._id)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          color: '#ef4444',
                          border: 'none',
                          borderRadius: '6px',
                          fontWeight: 600,
                          fontSize: '12px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                          e.currentTarget.style.transform = 'scale(1.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                      >
                        <FiTrash2 size={14} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

export default ImpactReports

