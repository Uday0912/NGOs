import { Link } from 'react-router-dom'
import { FiInbox, FiPackage, FiTrendingUp, FiBarChart2, FiAlertCircle } from 'react-icons/fi'

const EmptyState = ({ 
  type = 'default', 
  title, 
  message, 
  actionText, 
  actionLink,
  icon: CustomIcon 
}) => {
  const icons = {
    donations: FiTrendingUp,
    campaigns: FiPackage,
    reports: FiBarChart2,
    alerts: FiAlertCircle,
    default: FiInbox
  }

  const Icon = CustomIcon || icons[type] || icons.default

  return (
    <div className="empty-state-container fade-in">
      <div className="empty-state-icon">
        <Icon />
      </div>
      <h3 className="empty-state-title">
        {title || 'No data available'}
      </h3>
      <p className="empty-state-text">
        {message || 'Get started by creating your first item'}
      </p>
      {actionLink && actionText && actionLink !== '#' && (
        <Link to={actionLink} className="empty-state-cta">
          {actionText}
        </Link>
      )}
      {actionLink === '#' && actionText && (
        <button onClick={() => window.location.reload()} className="empty-state-cta">
          {actionText}
        </button>
      )}
    </div>
  )
}

export default EmptyState

