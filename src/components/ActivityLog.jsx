import React, { useState } from 'react'
import { updateProject, generateId } from '../utils/storage'

const ActivityLog = ({ project, onUpdate }) => {
  const [newActivity, setNewActivity] = useState({ action: '', details: '' })
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState('')

  const handleAddActivity = async (e) => {
    e.preventDefault()
    setError('')

    if (!newActivity.action.trim()) {
      setError('Activity action is required')
      return
    }

    const activity = {
      id: generateId(),
      action: newActivity.action.trim(),
      details: newActivity.details.trim(),
      timestamp: new Date().toISOString()
    }

    const updatedProject = updateProject(project.id, {
      activityLog: [...(project.activityLog || []), activity]
    })

    if (updatedProject) {
      setNewActivity({ action: '', details: '' })
      setIsAdding(false)
      onUpdate()
    } else {
      setError('Failed to add activity')
    }
  }

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }

  const getActivityIcon = (action) => {
    if (action.toLowerCase().includes('created')) return '✨'
    if (action.toLowerCase().includes('updated') || action.toLowerCase().includes('edited')) return '✏️'
    if (action.toLowerCase().includes('completed')) return '✅'
    if (action.toLowerCase().includes('deleted')) return '🗑️'
    if (action.toLowerCase().includes('note')) return '📝'
    if (action.toLowerCase().includes('spend') || action.toLowerCase().includes('cost')) return '💰'
    if (action.toLowerCase().includes('file')) return '📁'
    if (action.toLowerCase().includes('status')) return '🏷️'
    return '📋'
  }

  const activities = project.activityLog || []
  const sortedActivities = [...activities].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

  return (
    <div className="space-y-6">
      {/* Add New Activity */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-white">Add Activity</h3>
          {!isAdding && (
            <button
              onClick={() => setIsAdding(true)}
              className="btn-primary text-sm"
            >
              + Add Activity
            </button>
          )}
        </div>

        {isAdding && (
          <form onSubmit={handleAddActivity} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Action *
              </label>
              <input
                type="text"
                value={newActivity.action}
                onChange={(e) => setNewActivity({ ...newActivity, action: e.target.value })}
                placeholder="What happened? (e.g., 'Added new feature', 'Fixed bug', 'Meeting completed')"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Details (Optional)
              </label>
              <textarea
                value={newActivity.details}
                onChange={(e) => setNewActivity({ ...newActivity, details: e.target.value })}
                placeholder="Additional details or context"
                rows="3"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>

            {error && (
              <div className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false)
                  setNewActivity({ action: '', details: '' })
                  setError('')
                }}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newActivity.action.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Activity
              </button>
            </div>
          </form>
        )}

        {!isAdding && activities.length === 0 && (
          <p className="text-slate-400 text-center py-4">
            No activities yet. Add your first activity to start tracking progress.
          </p>
        )}
      </div>

      {/* Activity Timeline */}
      {sortedActivities.length > 0 && (
        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700">
            <h3 className="text-lg font-medium text-white">Activity Timeline</h3>
            <p className="text-sm text-slate-400 mt-1">
              {sortedActivities.length} activities • Most recent first
            </p>
          </div>

          <div className="divide-y divide-slate-700">
            {sortedActivities.map((activity, index) => (
              <div key={activity.id} className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
                      <span className="text-lg">{getActivityIcon(activity.action)}</span>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-white font-medium">
                          {activity.action}
                        </p>
                        {activity.details && (
                          <p className="text-slate-400 text-sm mt-1">
                            {activity.details}
                          </p>
                        )}
                      </div>
                      <span className="text-slate-500 text-xs whitespace-nowrap ml-4">
                        {formatTimestamp(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Timeline connector */}
                {index < sortedActivities.length - 1 && (
                  <div className="ml-5 mt-4">
                    <div className="w-px h-4 bg-slate-600"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Auto-generated Activities Info */}
      <div className="bg-slate-700 rounded-lg p-4 border border-slate-600">
        <div className="flex items-start space-x-3">
          <span className="text-yellow-400 text-lg">💡</span>
          <div>
            <p className="text-white text-sm font-medium">About Activity Log</p>
            <p className="text-slate-300 text-xs mt-1">
              Some activities are automatically logged when you perform actions (like adding notes or spend entries). 
              You can also manually add activities to track meetings, decisions, or other important events.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ActivityLog