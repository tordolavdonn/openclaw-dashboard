import React from 'react'

const StatusBadge = ({ status, size = 'md' }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'In Progress':
        return {
          color: 'bg-green-600 text-green-100',
          icon: '🚀',
          label: 'In Progress'
        }
      case 'Completed':
        return {
          color: 'bg-blue-600 text-blue-100',
          icon: '✅',
          label: 'Completed'
        }
      case 'Paused':
        return {
          color: 'bg-yellow-600 text-yellow-100',
          icon: '⏸️',
          label: 'Paused'
        }
      case 'Archived':
        return {
          color: 'bg-gray-600 text-gray-100',
          icon: '📦',
          label: 'Archived'
        }
      default:
        return {
          color: 'bg-slate-600 text-slate-100',
          icon: '❓',
          label: status || 'Unknown'
        }
    }
  }

  const getSizeClasses = (size) => {
    switch (size) {
      case 'sm':
        return 'px-2 py-1 text-xs'
      case 'lg':
        return 'px-4 py-2 text-base'
      default: // md
        return 'px-3 py-1 text-sm'
    }
  }

  const config = getStatusConfig(status)
  const sizeClasses = getSizeClasses(size)

  return (
    <span className={`
      inline-flex items-center font-medium rounded-full
      ${config.color} ${sizeClasses}
    `}>
      <span className="mr-1">{config.icon}</span>
      {config.label}
    </span>
  )
}

export default StatusBadge