import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { FiUser, FiLogOut, FiTrendingUp, FiChevronDown } from 'react-icons/fi'
import { useState } from 'react'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar" style={{ backgroundColor: 'var(--color-surface)', borderBottom: '1px solid rgba(13, 148, 136, 0.1)' }}>
      <div className="navbar-container">
        <div className="navbar-content" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px' }}>
          
          {/* Left: Brand */}
          <Link to="/" className="navbar-brand" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <FiTrendingUp style={{ color: 'var(--color-primary)', fontSize: '24px', fontWeight: 700 }} />
            <span style={{ 
              color: 'var(--color-primary)', 
              fontSize: '18px', 
              fontWeight: 700,
              letterSpacing: '-0.5px'
            }}>
              Donation Platform
            </span>
          </Link>

          {/* Center/Right: Menu Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
            
            {/* Navigation Links */}
            <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
              <Link to="/campaigns" style={{ 
                color: 'var(--color-text)',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: 500,
                transition: 'color 0.2s'
              }} onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--color-text)'}>
                Campaigns
              </Link>

              {user && user.role === 'donor' && (
                <>
                  <Link to="/donor" style={{ 
                    color: 'var(--color-text)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: 500,
                    transition: 'color 0.2s'
                  }} onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--color-text)'}>
                    Dashboard
                  </Link>
                  <Link to="/donor/reports" style={{ 
                    color: 'var(--color-text)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: 500,
                    transition: 'color 0.2s'
                  }} onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--color-text)'}>
                    Reports
                  </Link>
                </>
              )}

              {user && user.role === 'ngo' && (
                <>
                  <Link to="/ngo/dashboard" style={{ 
                    color: 'var(--color-text)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: 500,
                    transition: 'color 0.2s'
                  }} onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--color-text)'}>
                    Dashboard
                  </Link>
                  <Link to="/ngo/campaigns" style={{ 
                    color: 'var(--color-text)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: 500,
                    transition: 'color 0.2s'
                  }} onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--color-text)'}>
                    My Campaigns
                  </Link>
                </>
              )}

              {user && user.role === 'admin' && (
                <>
                  <Link to="/admin/dashboard" style={{ 
                    color: 'var(--color-text)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: 500,
                    transition: 'color 0.2s'
                  }} onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--color-text)'}>
                    Dashboard
                  </Link>
                  <Link to="/admin/verify-ngos" style={{ 
                    color: 'var(--color-text)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: 500,
                    transition: 'color 0.2s'
                  }} onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--color-text)'}>
                    Verify NGOs
                  </Link>
                  <Link to="/admin/fraud-alerts" style={{ 
                    color: 'var(--color-text)',
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: 500,
                    transition: 'color 0.2s'
                  }} onMouseEnter={(e) => e.target.style.color = 'var(--color-primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--color-text)'}>
                    Fraud Alerts
                  </Link>
                </>
              )}
            </div>

            {/* Right: User Profile/Auth */}
            {user ? (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: 'rgba(13, 148, 136, 0.08)',
                    color: 'var(--color-primary)',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 500,
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(13, 148, 136, 0.15)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(13, 148, 136, 0.08)'}
                >
                  <FiUser size={16} />
                  {user.name}
                  <FiChevronDown size={14} style={{ transition: 'transform 0.2s', transform: profileOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
                </button>

                {/* Profile Dropdown */}
                {profileOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '8px',
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-lg)',
                    minWidth: '200px',
                    zIndex: 1000,
                    border: '1px solid rgba(13, 148, 136, 0.1)'
                  }}>
                    <div style={{ padding: '8px' }}>
                      <div style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(31, 41, 55, 0.1)',
                        fontSize: '12px',
                        color: 'var(--color-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        {user.role} Account
                      </div>
                      <button
                        onClick={handleLogout}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          margin: '4px 0',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          backgroundColor: 'transparent',
                          border: 'none',
                          color: '#dc2626',
                          cursor: 'pointer',
                          fontSize: '14px',
                          fontWeight: 500,
                          borderRadius: '8px',
                          transition: 'background-color 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(220, 38, 38, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <FiLogOut size={16} />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <Link to="/login" style={{
                  color: 'var(--color-primary)',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: 500
                }}>
                  Login
                </Link>
                <Link to="/register" className="btn-donor">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

