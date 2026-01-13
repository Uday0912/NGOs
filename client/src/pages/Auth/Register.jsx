import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'donor',
    phone: '',
    address: '',
    // NGO specific fields
    ngoName: '',
    registrationNumber: '',
    panNumber: '',
    licenseNumber: '',
    description: '',
    city: '',
    state: '',
    pincode: '',
    website: ''
  })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      await register(formData)
      toast.success('Registration successful!')
      navigate(formData.role === 'ngo' ? '/ngo/dashboard' : '/donor')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-box-wide">
        <div>
          <h2 className="auth-header">
            Create your account
          </h2>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="label">Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="input"
              >
                <option value="donor">Donor</option>
                <option value="ngo">NGO</option>
              </select>
            </div>
            <div className="form-field">
              <label className="label">Name</label>
              <input
                name="name"
                type="text"
                required
                className="input"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
            <div className="form-field">
              <label className="label">Email</label>
              <input
                name="email"
                type="email"
                required
                className="input"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div className="form-field">
              <label className="label">Phone</label>
              <input
                name="phone"
                type="tel"
                required
                className="input"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
            <div className="form-field md:col-span-2">
              <label className="label">Address</label>
              <input
                name="address"
                type="text"
                required
                className="input"
                value={formData.address}
                onChange={handleChange}
              />
            </div>
            <div className="form-field">
              <label className="label">Password</label>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                className="input"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            <div className="form-field">
              <label className="label">Confirm Password</label>
              <input
                name="confirmPassword"
                type="password"
                required
                className="input"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          {formData.role === 'ngo' && (
            <div className="form-section">
              <h3 className="form-section-title">NGO Details</h3>
              <div className="form-grid">
                <div className="form-field md:col-span-2">
                  <label className="label">NGO Name</label>
                  <input
                    name="ngoName"
                    type="text"
                    required={formData.role === 'ngo'}
                    className="input"
                    value={formData.ngoName}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label className="label">Registration Number</label>
                  <input
                    name="registrationNumber"
                    type="text"
                    required={formData.role === 'ngo'}
                    className="input"
                    value={formData.registrationNumber}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label className="label">PAN Number</label>
                  <input
                    name="panNumber"
                    type="text"
                    required={formData.role === 'ngo'}
                    className="input"
                    value={formData.panNumber}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label className="label">License Number</label>
                  <input
                    name="licenseNumber"
                    type="text"
                    required={formData.role === 'ngo'}
                    className="input"
                    value={formData.licenseNumber}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field md:col-span-2">
                  <label className="label">Description</label>
                  <textarea
                    name="description"
                    required={formData.role === 'ngo'}
                    rows={3}
                    className="input"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label className="label">City</label>
                  <input
                    name="city"
                    type="text"
                    required={formData.role === 'ngo'}
                    className="input"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label className="label">State</label>
                  <input
                    name="state"
                    type="text"
                    required={formData.role === 'ngo'}
                    className="input"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label className="label">Pincode</label>
                  <input
                    name="pincode"
                    type="text"
                    required={formData.role === 'ngo'}
                    className="input"
                    value={formData.pincode}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label className="label">Website</label>
                  <input
                    name="website"
                    type="url"
                    className="input"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="auth-submit-btn"
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>

          <div className="auth-link">
            <Link to="/login" className="auth-link-text">
              Already have an account? Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Register

