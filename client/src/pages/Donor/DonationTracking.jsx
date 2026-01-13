import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { donationAPI, reportAPI } from '../../services/api'
import toast from 'react-hot-toast'
import LoadingSkeleton from '../../components/common/LoadingSkeleton'
import { FiDownload, FiRefreshCw, FiTrash2 } from 'react-icons/fi'

const DonationTracking = () => {
  const { id } = useParams()
  const [tracking, setTracking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTracking()
  }, [id])

  const fetchTracking = async () => {
    try {
      const response = await donationAPI.getTracking(id)
      setTracking(response.data)
    } catch (error) {
      toast.error('Failed to fetch tracking data')
    } finally {
      setLoading(false)
    }
  }

  const downloadPDF = async () => {
    try {
      const response = await reportAPI.generatePDF(id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `donation-report-${id}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('PDF downloaded')
    } catch (error) {
      toast.error('Failed to generate PDF')
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton h-6 w-32 mb-6 rounded"></div>
        <div className="skeleton h-10 w-64 mb-8 rounded"></div>
        <LoadingSkeleton type="stat" count={3} />
      </div>
    )
  }

  if (!tracking) {
    return <div className="page-container" style={{ textAlign: 'center', paddingTop: '60px' }}>Tracking data not found</div>
  }

  const { donation, tracking: trackingData } = tracking
  const usagePercentage = trackingData.usagePercentage || 0

  const handleRefresh = () => {
    setLoading(true)
    fetchTracking()
  }

  return (
    <div className="page-container" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div style={{ marginBottom: '24px' }}>
        <Link to="/donor" style={{
          color: 'var(--color-primary)',
          textDecoration: 'none',
          fontSize: '14px',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          marginBottom: '16px'
        }}>
          ← Back to Dashboard
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ 
              color: 'var(--color-primary)',
              fontSize: '32px',
              fontWeight: 800,
              marginBottom: '4px'
            }}>
              Donation Tracking
            </h1>
            <p style={{ color: 'var(--color-muted)', fontSize: '14px' }}>
              Campaign: <strong>{donation.campaign?.title}</strong> by <strong>{donation.ngo?.name}</strong>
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
            <FiRefreshCw size={16} /> Refresh Data
          </button>
        </div>
      </div>

      {/* Stats Cards */}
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
          <p style={{ 
            color: 'var(--color-muted)',
            fontSize: '13px',
            fontWeight: 500,
            marginBottom: '8px'
          }}>Donated Amount</p>
          <p style={{
            color: 'var(--color-primary)',
            fontSize: '28px',
            fontWeight: 700
          }}>₹{donation.amount.toLocaleString()}</p>
        </div>

        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid rgba(56, 189, 248, 0.1)'
        }}>
          <p style={{ 
            color: 'var(--color-muted)',
            fontSize: '13px',
            fontWeight: 500,
            marginBottom: '8px'
          }}>Used Amount</p>
          <p style={{
            color: 'var(--color-secondary)',
            fontSize: '28px',
            fontWeight: 700
          }}>₹{trackingData.totalUsed.toLocaleString()}</p>
        </div>

        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid rgba(251, 146, 60, 0.1)'
        }}>
          <p style={{ 
            color: 'var(--color-muted)',
            fontSize: '13px',
            fontWeight: 500,
            marginBottom: '8px'
          }}>Usage Percentage</p>
          <p style={{
            color: 'var(--color-accent)',
            fontSize: '28px',
            fontWeight: 700
          }}>{usagePercentage}%</p>
          <div style={{
            width: '100%',
            height: '6px',
            backgroundColor: 'rgba(13, 148, 136, 0.15)',
            borderRadius: '3px',
            marginTop: '12px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${usagePercentage}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))',
              transition: 'width 0.4s ease'
            }}></div>
          </div>
        </div>
      </div>

      {/* Campaign Info & Donor Notes */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {/* Campaign Info */}
        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid rgba(13, 148, 136, 0.1)'
        }}>
          <h2 style={{
            color: 'var(--color-primary)',
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '16px',
            borderBottom: '2px solid var(--color-primary)',
            paddingBottom: '12px'
          }}>Campaign Details</h2>
          <div style={{ space: '12px' }}>
            <p style={{ marginBottom: '12px' }}>
              <span style={{ color: 'var(--color-muted)', fontSize: '13px', fontWeight: 500 }}>Campaign</span>
              <br />
              <span style={{ color: 'var(--color-text)', fontSize: '14px', fontWeight: 600 }}>{donation.campaign?.title}</span>
            </p>
            <p style={{ marginBottom: '12px' }}>
              <span style={{ color: 'var(--color-muted)', fontSize: '13px', fontWeight: 500 }}>NGO</span>
              <br />
              <span style={{ color: 'var(--color-text)', fontSize: '14px', fontWeight: 600 }}>{donation.ngo?.name}</span>
            </p>
            <p style={{ marginBottom: '12px' }}>
              <span style={{ color: 'var(--color-muted)', fontSize: '13px', fontWeight: 500 }}>Status</span>
              <br />
              <span style={{
                display: 'inline-block',
                padding: '6px 12px',
                borderRadius: '6px',
                backgroundColor: donation.status === 'used' ? 'rgba(13, 148, 136, 0.15)' : 'rgba(56, 189, 248, 0.15)',
                color: donation.status === 'used' ? 'var(--color-primary)' : 'var(--color-secondary)',
                fontSize: '12px',
                fontWeight: 600,
                textTransform: 'capitalize',
                marginTop: '4px'
              }}>
                {donation.status}
              </span>
            </p>
            <p style={{ marginBottom: '12px' }}>
              <span style={{ color: 'var(--color-muted)', fontSize: '13px', fontWeight: 500 }}>Items/Summary</span>
              <br />
              <span style={{ 
                color: 'var(--color-text)', 
                fontSize: '14px', 
                fontWeight: 600,
                padding: '8px 12px',
                backgroundColor: 'rgba(13, 148, 136, 0.08)',
                borderRadius: '6px',
                display: 'inline-block',
                marginTop: '4px',
                maxWidth: '100%',
                wordWrap: 'break-word'
              }}>
                {donation.itemSummary || 'Not specified'}
              </span>
            </p>
            <p>
              <span style={{ color: 'var(--color-muted)', fontSize: '13px', fontWeight: 500 }}>Donated On</span>
              <br />
              <span style={{ color: 'var(--color-text)', fontSize: '14px', fontWeight: 600 }}>{new Date(donation.donatedAt).toLocaleDateString()}</span>
            </p>
          </div>
          <button
            onClick={downloadPDF}
            style={{
              width: '100%',
              marginTop: '16px',
              padding: '10px 16px',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <FiDownload size={16} /> Download Report
          </button>
        </div>

        {/* Usage Percentage Pie Chart */}
        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid rgba(251, 146, 60, 0.1)'
        }}>
          <h2 style={{
            color: 'var(--color-accent)',
            fontSize: '16px',
            fontWeight: 700,
            marginBottom: '24px',
            borderBottom: '2px solid var(--color-accent)',
            paddingBottom: '12px'
          }}>Usage Distribution</h2>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '24px'
          }}>
            {/* SVG Pie Chart */}
            <svg width="200" height="200" viewBox="0 0 200 200" style={{ maxWidth: '100%' }}>
              {/* Background circle */}
              <circle cx="100" cy="100" r="90" fill="rgba(13, 148, 136, 0.05)" stroke="none" />
              
              {/* Used amount arc */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="20"
                strokeDasharray={`${(usagePercentage / 100) * 565.5} 565.5`}
                strokeDashoffset="0"
                strokeLinecap="round"
                transform="rotate(-90 100 100)"
              />
              
              {/* Remaining arc */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="rgba(13, 148, 136, 0.15)"
                strokeWidth="20"
                strokeDasharray={`${((100 - usagePercentage) / 100) * 565.5} 565.5`}
                strokeDashoffset={`-${(usagePercentage / 100) * 565.5}`}
                strokeLinecap="round"
                transform="rotate(-90 100 100)"
              />

              {/* Center circle and text */}
              <circle cx="100" cy="100" r="60" fill="var(--color-surface)" />
              <text
                x="100"
                y="95"
                textAnchor="middle"
                fontSize="32"
                fontWeight="700"
                fill="var(--color-primary)"
              >
                {usagePercentage}%
              </text>
              <text
                x="100"
                y="115"
                textAnchor="middle"
                fontSize="13"
                fill="var(--color-muted)"
              >
                Used
              </text>
            </svg>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            width: '100%'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px',
              backgroundColor: 'rgba(13, 148, 136, 0.08)',
              borderRadius: '8px'
            }}>
              <div style={{
                width: '16px',
                height: '16px',
                borderRadius: '4px',
                backgroundColor: 'var(--color-primary)'
              }}></div>
              <div>
                <p style={{ color: 'var(--color-muted)', fontSize: '12px', marginBottom: '2px' }}>Campaign Usage</p>
                <p style={{ color: 'var(--color-primary)', fontSize: '14px', fontWeight: 700 }}>
                  ₹{trackingData.totalUsed.toLocaleString()}
                </p>
              </div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px',
              backgroundColor: 'rgba(56, 189, 248, 0.08)',
              borderRadius: '8px'
            }}>
              <div style={{
                width: '16px',
                height: '16px',
                borderRadius: '4px',
                backgroundColor: 'var(--color-secondary)'
              }}></div>
              <div>
                <p style={{ color: 'var(--color-muted)', fontSize: '12px', marginBottom: '2px' }}>Yet to Use</p>
                <p style={{ color: 'var(--color-secondary)', fontSize: '14px', fontWeight: 700 }}>
                  ₹{(donation.campaign.currentAmount - trackingData.totalUsed).toLocaleString()}
                </p>
              </div>
            </div>
            <div style={{
              padding: '12px',
              backgroundColor: 'rgba(100, 116, 139, 0.08)',
              borderRadius: '8px',
              fontSize: '12px',
              color: 'var(--color-muted)',
              lineHeight: '1.5'
            }}>
              ℹ️ This shows the overall campaign usage. Your ₹{donation.amount.toLocaleString()} contribution is part of the pooled funds for this campaign.
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* Transaction History Table */}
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
          marginBottom: '20px',
          borderBottom: '2px solid var(--color-primary)',
          paddingBottom: '12px'
        }}>
          Transaction History
        </h2>

        {trackingData.transactions && trackingData.transactions.length > 0 ? (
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
                }}>Date</th>
                <th style={{ 
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>Description</th>
                <th style={{ 
                  padding: '12px 16px',
                  textAlign: 'left',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>Category</th>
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
                }}>People Helped</th>
              </tr>
            </thead>
            <tbody>
              {trackingData.transactions.map((txn) => (
                <tr key={txn._id} style={{
                  borderBottom: '1px solid rgba(31, 41, 55, 0.08)',
                  transition: 'background-color 0.2s'
                }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(13, 148, 136, 0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ 
                    padding: '16px',
                    color: 'var(--color-muted)',
                    fontSize: '14px'
                  }}>
                    {new Date(txn.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ 
                    padding: '16px',
                    color: 'var(--color-text)',
                    fontWeight: 500,
                    fontSize: '14px'
                  }}>
                    {txn.description}
                  </td>
                  <td style={{ 
                    padding: '16px',
                    color: 'var(--color-muted)',
                    fontSize: '14px'
                  }}>
                    {txn.category}
                  </td>
                  <td style={{ 
                    padding: '16px',
                    color: 'var(--color-accent)',
                    fontWeight: 700,
                    fontSize: '14px',
                    textAlign: 'right'
                  }}>
                    ₹{txn.amount.toLocaleString()}
                  </td>
                  <td style={{ 
                    padding: '16px',
                    color: 'var(--color-muted)',
                    fontSize: '14px',
                    textAlign: 'center'
                  }}>
                    {txn.peopleHelped || 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: 'var(--color-muted)'
          }}>
            <p style={{ fontSize: '14px' }}>No transactions recorded yet</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default DonationTracking

