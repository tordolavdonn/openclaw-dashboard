import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProject, updateProject, deleteProject } from '../utils/storage'
import { calculateProjectSpend, formatCost } from '../utils/pricing'
import StatusBadge from '../components/StatusBadge'
import SpendChart from '../components/SpendChart'
import ActivityLog from '../components/ActivityLog'
import NotesList from '../components/NotesList'
import SpendEntryForm from '../components/SpendEntryForm'

const ProjectDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    loadProject()
  }, [id])

  const loadProject = () => {
    const loadedProject = getProject(id)
    if (loadedProject) {
      setProject(loadedProject)
      setEditForm(loadedProject)
    } else {
      navigate('/projects')
    }
  }

  const handleSaveEdit = () => {
    const updatedProject = updateProject(id, editForm)
    if (updatedProject) {
      setProject(updatedProject)
      setIsEditing(false)
      addActivity('Project details updated', 'Updated project information')
    }
  }

  const handleDelete = () => {
    if (deleteProject(id)) {
      navigate('/projects')
    }
  }

  const addActivity = (action, details = '') => {
    const newActivity = {
      id: Date.now().toString(),
      action,
      details,
      timestamp: new Date().toISOString()
    }
    
    const updatedProject = updateProject(id, {
      activityLog: [...(project.activityLog || []), newActivity]
    })
    
    if (updatedProject) {
      setProject(updatedProject)
    }
  }

  const handleSpendEntryAdd = () => {
    loadProject() // Reload to get updated spend entries
    addActivity('Spend entry added', 'New token usage recorded')
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading project...</p>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: '📋' },
    { id: 'activity', name: 'Activity Log', icon: '📝' },
    { id: 'notes', name: 'Notes', icon: '📔' },
    { id: 'files', name: 'Files', icon: '📁' },
    { id: 'spend', name: 'Spending', icon: '💰' }
  ]

  const totalSpend = calculateProjectSpend(project.spendEntries)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center space-x-4 mb-2">
            <button
              onClick={() => navigate('/projects')}
              className="text-slate-400 hover:text-white transition-colors"
            >
              ← Back to Projects
            </button>
          </div>
          <h1 className="text-3xl font-bold text-white">{project.name}</h1>
          <div className="flex items-center space-x-4 mt-2">
            <StatusBadge status={project.status} />
            <span className="text-slate-400">Total: {formatCost(totalSpend)}</span>
          </div>
        </div>
        <div className="flex space-x-3 mt-4 sm:mt-0">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="btn-secondary"
          >
            {isEditing ? 'Cancel' : 'Edit Project'}
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="btn-danger"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300 hover:border-slate-300'
                }
              `}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {isEditing ? (
              <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Name</label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                    <textarea
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Status</label>
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Paused">Paused</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                  <div className="flex space-x-3 pt-4">
                    <button onClick={handleSaveEdit} className="btn-primary">
                      Save Changes
                    </button>
                    <button onClick={() => setIsEditing(false)} className="btn-secondary">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                  <h3 className="text-lg font-medium text-white mb-4">Project Details</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-slate-400">Description:</span>
                      <p className="text-white mt-1">{project.description}</p>
                    </div>
                    <div>
                      <span className="text-sm text-slate-400">Started:</span>
                      <p className="text-white mt-1">
                        {new Date(project.dateStarted).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-slate-400">Last Updated:</span>
                      <p className="text-white mt-1">
                        {new Date(project.lastUpdated).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                  <h3 className="text-lg font-medium text-white mb-4">Quick Stats</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Notes:</span>
                      <span className="text-white">{project.notes?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Activities:</span>
                      <span className="text-white">{project.activityLog?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Files:</span>
                      <span className="text-white">{project.filesReferenced?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Spend Entries:</span>
                      <span className="text-white">{project.spendEntries?.length || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'activity' && (
          <ActivityLog
            project={project}
            onUpdate={loadProject}
          />
        )}

        {activeTab === 'notes' && (
          <NotesList
            project={project}
            onUpdate={loadProject}
            onActivity={addActivity}
          />
        )}

        {activeTab === 'files' && (
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-lg font-medium text-white mb-4">Referenced Files</h3>
            {project.filesReferenced && project.filesReferenced.length > 0 ? (
              <div className="space-y-3">
                {project.filesReferenced.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                    <div>
                      <p className="text-white font-medium">{file.name}</p>
                      <p className="text-sm text-slate-400">{file.path}</p>
                    </div>
                    <span className="text-xs text-slate-400">
                      Added {new Date(file.addedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400">No files referenced yet</p>
            )}
          </div>
        )}

        {activeTab === 'spend' && (
          <div className="space-y-6">
            <SpendChart spendEntries={project.spendEntries || []} />
            <SpendEntryForm
              projectId={project.id}
              onSuccess={handleSpendEntryAdd}
            />
            
            {project.spendEntries && project.spendEntries.length > 0 && (
              <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-700">
                  <h3 className="text-lg font-medium text-white">Spending History</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-700">
                    <thead className="bg-slate-900">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">Model</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">Input Tokens</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">Output Tokens</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">Cost</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase">Note</th>
                      </tr>
                    </thead>
                    <tbody className="bg-slate-800 divide-y divide-slate-700">
                      {project.spendEntries.map((entry) => (
                        <tr key={entry.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                            {new Date(entry.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{entry.model}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                            {entry.inputTokens?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                            {entry.outputTokens?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                            {formatCost(entry.cost)}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-300 max-w-xs truncate">
                            {entry.note}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity">
              <div className="absolute inset-0 bg-black opacity-75"></div>
            </div>
            <div className="inline-block align-bottom bg-slate-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-slate-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-600 sm:mx-0 sm:h-10 sm:w-10">
                    <span className="text-white">⚠️</span>
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-white">Delete Project</h3>
                    <div className="mt-2">
                      <p className="text-sm text-slate-400">
                        Are you sure you want to delete "{project.name}"? This action cannot be undone.
                        All project data including notes, activity logs, and spending records will be permanently deleted.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-slate-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={handleDelete}
                  className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Delete Project
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-lg border border-slate-600 shadow-sm px-4 py-2 bg-slate-800 text-base font-medium text-slate-300 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProjectDetail