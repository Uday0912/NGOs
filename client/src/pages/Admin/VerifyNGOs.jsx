import { useEffect, useState } from 'react'
import { adminAPI } from '../../services/api'
import toast from 'react-hot-toast'
import EmptyState from '../../components/common/EmptyState'
import LoadingSkeleton from '../../components/common/LoadingSkeleton'

const VerifyNGOs = () => {
  const [ngos, setNGOs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNGOs()
  }, [])

  const fetchNGOs = async () => {
    try {
      const response = await adminAPI.getPendingNGOs()
      setNGOs(response.data.ngos)
    } catch (error) {
      toast.error('Failed to fetch NGOs')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (ngoId, status) => {
    try {
      await adminAPI.verifyNGO(ngoId, { status })
      toast.success(`NGO ${status === 'verified' ? 'verified' : 'rejected'} successfully`)
      fetchNGOs()
    } catch (error) {
      toast.error('Failed to update NGO status')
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
      <h1 className="page-title">Verify NGOs</h1>

      <div className="card overflow-hidden">
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>NGO Name</th>
              <th>Registration</th>
              <th>PAN</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ngos.map((ngo) => (
              <tr key={ngo._id}>
                <td>
                  <div>
                    <div className="font-medium text-gray-900">{ngo.name}</div>
                    <div className="text-subtitle">{ngo.address}</div>
                  </div>
                </td>
                <td className="text-gray-500">
                  {ngo.registrationNumber}
                </td>
                <td className="text-gray-500">
                  {ngo.panNumber}
                </td>
                <td>
                  <span className={`badge ${
                    ngo.status === 'verified' ? 'badge-success' :
                    ngo.status === 'rejected' ? 'badge-danger' :
                    'badge-warning'
                  }`}>
                    {ngo.status}
                  </span>
                </td>
                <td className="font-medium space-x-2">
                  <button
                    onClick={() => handleVerify(ngo._id, 'verified')}
                    className="text-green-600 hover:text-green-900"
                  >
                    Verify
                  </button>
                  <button
                    onClick={() => handleVerify(ngo._id, 'rejected')}
                    className="text-red-600 hover:text-red-900"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {ngos.length === 0 && (
          <EmptyState
            type="default"
            title="No Pending NGOs"
            message="All NGO verification requests have been processed. Check back later for new submissions."
          />
        )}
      </div>
    </div>
  )
}

export default VerifyNGOs

