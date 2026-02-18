import React from 'react'
import { Link } from 'react-router-dom'
import { calculateProjectSpend, formatCost } from '../utils/pricing'
import StatusBadge from './StatusBadge'

const ProjectCard = ({ project, onUpdate }) => {
  const totalSpend = calculateProjectSpend(project.spendEntries)
  const lastActivity = project.lastUpdated ? new Date(project.lastUpdated) : new Date(project.dateStarted)
  
  const getLastActivityText = () => {
    const now = new Date()
    const diffMs = now - lastActivity
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffMinutes = Math.floor(diffMs / (1000 * 60))

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    } else if (diffMinutes > 0) {
      return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`
    } else {
      return 'Just now'
    }
  }

  const getActivityCount = () => {
    const counts = {
      notes: project.notes?.length || 0,
      activities: project.activityLog?.length || 0,
      files: project.filesReferenced?.length || 0,
      spendEntries: project.spendEntries?.length || 0
    }
    
    const totalItems = counts.notes + counts.activities + counts.files + counts.spendEntries
    return totalItems
  }

  return (
    <Link to={`/projects/${project.id}`} className="block group">
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-slate-600 transition-all duration-200 group-hover:bg-slate-750">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors truncate">
              {project.name}
            </h3>
            <p className="text-slate-400 text-sm mt-1 line-clamp-2">
              {project.description}
            </p>
          </div>
          <StatusBadge status={project.status} />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-slate-700 rounded-lg">
            <div className="text-2xl font-bold text-white">{formatCost(totalSpend)}</div>
            <div className="text-xs text-slate-400">Total Spend</div>
          </div>
          <div className="text-center p-3 bg-slate-700 rounded-lg">
            <div className="text-2xl font-bold text-white">{getActivityCount()}</div>
            <div className="text-xs text-slate-400">Total Items</div>
          </div>
        </div>

        {/* Activity Summary */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4 text-slate-400">
            {project.notes?.length > 0 && (
              <span className="flex items-center">
                <span className="mr-1">📔</span>
                {project.notes.length}
              </span>
            )}
            {project.spendEntries?.length > 0 && (
              <span className="flex items-center">
                <span className="mr-1">💰</span>
                {project.spendEntries.length}
              </span>
            )}
            {project.filesReferenced?.length > 0 && (
              <span className="flex items-center">
                <span className="mr-1">📁</span>
                {project.filesReferenced.length}
              </span>
            )}
          </div>
          <span className="text-slate-500 text-xs">
            {getLastActivityText()}
          </span>
        </div>

        {/* Progress indicator for active projects */}
        {project.status === 'In Progress' && (
          <div className="mt-4 pt-4 border-t border-slate-600">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
              <span className="text-xs text-green-400 font-medium">Active</span>
            </div>
          </div>
        )}

        {/* Hover indicator */}
        <div className="mt-4 pt-4 border-t border-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Click to view details</span>
            <span className="text-indigo-400">→</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default ProjectCard