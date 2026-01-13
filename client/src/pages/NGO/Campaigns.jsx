import { useEffect, useState } from 'react'
import { campaignAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { FiTrash2, FiEdit2 } from 'react-icons/fi'

const NGOCampaigns = () => {
  const { user } = useAuth()
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetAmount: '',
    endDate: '',
    category: 'Education'
  })

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await campaignAPI.getAll({ ngo: user?.ngo?.id || user?.ngoId })
      setCampaigns(response.data.campaigns)
    } catch (error) {
      toast.error('Failed to fetch campaigns')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await campaignAPI.create({
        ...formData,
        targetAmount: parseFloat(formData.targetAmount)
      })
      toast.success('Campaign created successfully')
      setShowModal(false)
      setFormData({
        title: '',
        description: '',
        targetAmount: '',
        endDate: '',
        category: 'Education'
      })
      fetchCampaigns()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create campaign')
    }
  }

  const handleDelete = async (campaignId) => {
    try {
      await campaignAPI.delete(campaignId)
      toast.success('Campaign deleted successfully')
      setDeleteModal(null)
      fetchCampaigns()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete campaign')
    }
  }

  if (loading) {
    return <div className="loading-spinner">Loading...</div>
  }

  return (
    <div className="page-container" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div style={{ 
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px'
      }}>
        <div>
          <h1 style={{ 
            color: 'var(--color-primary)',
            fontSize: '32px',
            fontWeight: 800,
            marginBottom: '4px'
          }}>
            My Campaigns
          </h1>
          <p style={{ color: 'var(--color-muted)', fontSize: '14px' }}>
            Manage your fundraising campaigns
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-donor"
        >
          + Create Campaign
        </button>
      </div>

      <div style={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '24px'
      }}>
        {campaigns.map((campaign) => {
          const progress = (campaign.currentAmount / campaign.targetAmount) * 100
          return (
            <div key={campaign._id} style={{
              backgroundColor: 'var(--color-surface)',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid rgba(13, 148, 136, 0.1)',
              transition: 'all 0.3s ease',
              display: 'flex',
              flexDirection: 'column'
            }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{
                  color: 'var(--color-primary)',
                  fontSize: '18px',
                  fontWeight: 700,
                  marginBottom: '8px'
                }}>
                  {campaign.title}
                </h3>
                <p style={{
                  color: 'var(--color-muted)',
                  fontSize: '14px',
                  lineHeight: '1.5',
                  marginBottom: '12px'
                }}>
                  {campaign.description}
                </p>
                <p style={{
                  color: 'var(--color-text)',
                  fontSize: '13px',
                  fontWeight: 600,
                  marginBottom: '12px'
                }}>
                  Category: <span style={{ color: 'var(--color-accent)' }}>{campaign.category}</span>
                </p>
              </div>

              {/* Progress Bar */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ 
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                  fontSize: '13px'
                }}>
                  <span style={{ color: 'var(--color-muted)', fontWeight: 500 }}>Raised</span>
                  <span style={{ color: 'var(--color-accent)', fontWeight: 700 }}>{Math.round(progress)}%</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: 'rgba(13, 148, 136, 0.1)',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${Math.min(progress, 100)}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))',
                    transition: 'width 0.6s ease'
                  }}></div>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '8px',
                  fontSize: '12px',
                  color: 'var(--color-muted)'
                }}>
                  <span>₹{campaign.currentAmount.toLocaleString()}</span>
                  <span>₹{campaign.targetAmount.toLocaleString()}</span>
                </div>
              </div>

              {/* Status & Actions */}
              <div style={{
                marginTop: 'auto',
                paddingTop: '16px',
                borderTop: '1px solid rgba(31, 41, 55, 0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{
                  display: 'inline-block',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  backgroundColor: campaign.status === 'active' ? 'rgba(13, 148, 136, 0.15)' : 'rgba(100, 116, 139, 0.15)',
                  color: campaign.status === 'active' ? 'var(--color-primary)' : 'var(--color-muted)',
                  textTransform: 'capitalize'
                }}>
                  {campaign.status}
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setDeleteModal(campaign._id)}
                    style={{
                      padding: '8px 12px',
                      backgroundColor: 'transparent',
                      border: '1px solid rgba(220, 38, 38, 0.3)',
                      color: '#dc2626',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '13px',
                      fontWeight: 600,
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(220, 38, 38, 0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <FiTrash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {campaigns.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: 'var(--color-surface)',
          borderRadius: '16px',
          border: '1px solid rgba(13, 148, 136, 0.1)'
        }}>
          <p style={{ color: 'var(--color-muted)', marginBottom: '16px' }}>
            No campaigns yet. Create one to start fundraising!
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="btn-donor"
          >
            Create Your First Campaign
          </button>
        </div>
      )}

      {/* Create Campaign Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ backgroundColor: 'var(--color-surface)' }}>
            <h2 style={{
              color: 'var(--color-primary)',
              fontSize: '22px',
              fontWeight: 700,
              marginBottom: '20px',
              borderBottom: '2px solid var(--color-primary)',
              paddingBottom: '12px'
            }}>
              Create Campaign
            </h2>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-field">
                <label style={{ 
                  color: 'var(--color-text)',
                  fontWeight: 600,
                  marginBottom: '6px',
                  display: 'block'
                }}>Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid rgba(13, 148, 136, 0.2)',
                    borderRadius: '8px',
                    color: 'var(--color-text)',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div className="form-field">
                <label style={{ 
                  color: 'var(--color-text)',
                  fontWeight: 600,
                  marginBottom: '6px',
                  display: 'block'
                }}>Description</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid rgba(13, 148, 136, 0.2)',
                    borderRadius: '8px',
                    color: 'var(--color-text)',
                    fontSize: '14px',
                    fontFamily: 'inherit'
                  }}
                />
              </div>
              <div className="form-field">
                <label style={{ 
                  color: 'var(--color-text)',
                  fontWeight: 600,
                  marginBottom: '6px',
                  display: 'block'
                }}>Target Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={formData.targetAmount}
                  onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid rgba(13, 148, 136, 0.2)',
                    borderRadius: '8px',
                    color: 'var(--color-text)',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div className="form-field">
                <label style={{ 
                  color: 'var(--color-text)',
                  fontWeight: 600,
                  marginBottom: '6px',
                  display: 'block'
                }}>Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid rgba(13, 148, 136, 0.2)',
                    borderRadius: '8px',
                    color: 'var(--color-text)',
                    fontSize: '14px'
                  }}
                >
                  <option value="Education">Education</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Food">Food</option>
                  <option value="Shelter">Shelter</option>
                  <option value="Environment">Environment</option>
                  <option value="Women Empowerment">Women Empowerment</option>
                  <option value="Disaster Relief">Disaster Relief</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-field">
                <label style={{ 
                  color: 'var(--color-text)',
                  fontWeight: 600,
                  marginBottom: '6px',
                  display: 'block'
                }}>End Date</label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid rgba(13, 148, 136, 0.2)',
                    borderRadius: '8px',
                    color: 'var(--color-text)',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    flex: 1,
                    padding: '10px 16px',
                    backgroundColor: 'transparent',
                    color: 'var(--color-text)',
                    border: '1px solid rgba(13, 148, 136, 0.2)',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-donor"
                  style={{ flex: 1 }}
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ backgroundColor: 'var(--color-surface)', maxWidth: '400px' }}>
            <h2 style={{
              color: '#dc2626',
              fontSize: '20px',
              fontWeight: 700,
              marginBottom: '12px'
            }}>
              Delete Campaign?
            </h2>
            <p style={{
              color: 'var(--color-muted)',
              marginBottom: '24px',
              lineHeight: '1.6'
            }}>
              Are you sure you want to delete this campaign? This action cannot be undone. All donations and transaction history will be preserved for record-keeping.
            </p>
            <div style={{
              display: 'flex',
              gap: '12px'
            }}>
              <button
                onClick={() => setDeleteModal(null)}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: 'transparent',
                  color: 'var(--color-text)',
                  border: '1px solid rgba(13, 148, 136, 0.2)',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteModal)}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default NGOCampaigns

