import { useEffect, useState } from 'react'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'
import EmptyState from '../../components/common/EmptyState'
import LoadingSkeleton from '../../components/common/LoadingSkeleton'

const FraudAlerts = () => {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      const response = await adminAPI.getFraudAlerts()
      setAlerts(response.data.alerts)
    } catch (error) {
      toast.error('Failed to fetch fraud alerts')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateAlert = async (alertId, status) => {
    try {
      await adminAPI.updateFraudAlert(alertId, { status })
      toast.success('Alert updated successfully')
      fetchAlerts()
    } catch (error) {
      toast.error('Failed to update alert')
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton h-10 w-64 mb-8 rounded"></div>
        <LoadingSkeleton type="table" />
      </div>
    )
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Fraud Alerts</h1>

      <div className="card overflow-hidden">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>NGO</th>
              <th>Alert Type</th>
              <th>Risk Score</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((alert) => (
              <tr key={alert._id}>
                <td>
                  <div className="font-medium text-gray-900">{alert.ngo?.name}</div>
                </td>
                <td className="text-gray-500">
                  {alert.alertType.replace(/_/g, ' ')}
                </td>
                <td>
                  <span className={`badge ${
                    alert.riskScore > 70 ? 'badge-danger' :
                    alert.riskScore > 40 ? 'badge-warning' :
                    'badge-gray'
                  }`}>
                    {alert.riskScore}
                  </span>
                </td>
                <td className="text-gray-500">
                  {alert.description}
                </td>
                <td>
                  <span className={`badge ${
                    alert.status === 'confirmed' ? 'badge-danger' :
                    alert.status === 'false_positive' ? 'badge-success' :
                    alert.status === 'reviewed' ? 'badge-info' :
                    'badge-warning'
                  }`}>
                    {alert.status}
                  </span>
                </td>
                <td className="font-medium space-x-2">
                  {alert.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleUpdateAlert(alert._id, 'confirmed')}
                        className="text-red-600 hover:text-red-900"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => handleUpdateAlert(alert._id, 'false_positive')}
                        className="text-green-600 hover:text-green-900"
                      >
                        False Positive
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {alerts.length === 0 && (
          <EmptyState
            type="alerts"
            title="No Fraud Alerts"
            message="Great news! There are currently no fraud alerts. The system is monitoring all transactions automatically."
          />
        )}
      </div>
    </div>
  )
}

export default FraudAlerts

