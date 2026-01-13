const LoadingSkeleton = ({ type = 'card', count = 1 }) => {
  const CardSkeleton = () => (
    <div className="card p-6 animate-pulse">
      <div className="skeleton h-4 w-3/4 mb-4 rounded"></div>
      <div className="skeleton h-4 w-1/2 rounded"></div>
    </div>
  )

  const StatSkeleton = () => (
    <div className="stat-card animate-pulse">
      <div className="flex items-center">
        <div className="skeleton w-14 h-14 rounded-xl"></div>
        <div className="ml-4 flex-1">
          <div className="skeleton h-4 w-24 mb-2 rounded"></div>
          <div className="skeleton h-8 w-32 rounded"></div>
        </div>
      </div>
    </div>
  )

  const TableSkeleton = () => (
    <div className="card animate-pulse">
      <div className="card-header">
        <div className="skeleton h-6 w-32 rounded"></div>
      </div>
      <div className="p-6 space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="skeleton h-12 w-full rounded"></div>
        ))}
      </div>
    </div>
  )

  if (type === 'stat') {
    return (
      <>
        {[...Array(count)].map((_, i) => (
          <StatSkeleton key={i} />
        ))}
      </>
    )
  }

  if (type === 'table') {
    return <TableSkeleton />
  }

  return (
    <>
      {[...Array(count)].map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </>
  )
}

export default LoadingSkeleton


