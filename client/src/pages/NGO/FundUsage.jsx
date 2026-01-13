import { useState, useEffect } from 'react'
import { ngoAPI, campaignAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const FundUsage = () => {
  const [campaigns, setCampaigns] = useState([])
  const [formData, setFormData] = useState({
    campaignId: '',
    amount: '',
    description: '',
    category: 'Food',
    peopleHelped: '',
    location: ''
  })
  const [bill, setBill] = useState(null)
  const [proof, setProof] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await campaignAPI.getAll()
      setCampaigns(response.data.campaigns.filter(c => c.status === 'active'))
    } catch (error) {
      toast.error('Failed to fetch campaigns')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const data = new FormData()
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          data.append(key, formData[key])
        }
      })
      if (bill) data.append('bill', bill)
      if (proof) data.append('proof', proof)

      await ngoAPI.updateFundUsage(data)
      toast.success('Fund usage updated successfully')
      navigate('/ngo/dashboard')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update fund usage')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container form-container-narrow">
      <h1 className="page-title">Update Fund Usage</h1>

      <form onSubmit={handleSubmit} className="form-container">
        <div className="form-field">
          <label className="label">Campaign</label>
          <select
            required
            value={formData.campaignId}
            onChange={(e) => setFormData({ ...formData, campaignId: e.target.value })}
            className="input"
          >
            <option value="">Select Campaign</option>
            {campaigns.map(campaign => (
              <option key={campaign._id} value={campaign._id}>
                {campaign.title} (₹{campaign.currentAmount} / ₹{campaign.targetAmount})
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="label">Amount Used</label>
          <input
            type="number"
            required
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            className="input"
            placeholder="Enter amount"
          />
        </div>

        <div className="form-field">
          <label className="label">Description</label>
          <textarea
            required
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="input"
            placeholder="Describe how the funds were used"
          />
        </div>

        <div className="form-field">
          <label className="label">Category</label>
          <select
            required
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="input"
          >
            <option value="Food">Food</option>
            <option value="Medical">Medical</option>
            <option value="Education">Education</option>
            <option value="Shelter">Shelter</option>
            <option value="Administrative">Administrative</option>
            <option value="Transport">Transport</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-field">
          <label className="label">People Helped</label>
          <input
            type="number"
            value={formData.peopleHelped}
            onChange={(e) => setFormData({ ...formData, peopleHelped: e.target.value })}
            className="input"
            placeholder="Number of people helped"
          />
        </div>

        <div className="form-field">
          <label className="label">Location</label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            className="input"
            placeholder="Location where funds were used"
          />
        </div>

        <div className="form-field">
          <label className="label">Bill/Invoice (Optional)</label>
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={(e) => setBill(e.target.files[0])}
            className="input"
          />
        </div>

        <div className="form-field">
          <label className="label">Proof Photo (Optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setProof(e.target.files[0])}
            className="input"
          />
        </div>

        <div className="modal-footer">
          <button
            type="button"
            onClick={() => navigate('/ngo/dashboard')}
            className="modal-btn btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="modal-btn btn btn-primary disabled:opacity-50"
          >
            {loading ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default FundUsage

