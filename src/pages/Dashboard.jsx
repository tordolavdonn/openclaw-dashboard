import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProjects } from '../utils/storage'
import { calculateProjectSpend, calculateMonthlySpend, formatCost } from '../utils/pricing'
import ProjectCard from '../components/ProjectCard'
import SearchBar from '../components/SearchBar'
import CreateProjectModal from '../components/CreateProjectModal'

const Dashboard = () => {
  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    loadProjects()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [projects, activeFilter, searchQuery])

  const loadProjects = () => {
    const loadedProjects = getProjects()
    // Sort by lastUpdated (most recent first)
    const sortedProjects = loadedProjects.sort((a, b) => 
      new Date(b.lastUpdated) - new Date(a.lastUpdated)
    )
    setProjects(sortedProjects)
  }

  const applyFilters = () => {
    let filtered = projects

    // Apply status filter
    if (activeFilter !== 'All') {
      if (activeFilter === 'Active') {
        filtered = filtered.filter(p => p.status === 'In Progress')
      } else {
        filtered = filtered.filter(p => p.status === activeFilter)
      }
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      )
    }

    setFilteredProjects(filtered)
  }

  const calculateGlobalStats = () => {
    const totalProjects = projects.length
    const activeProjects = projects.filter(p => p.status === 'In Progress').length
    
    // Calculate total spend this month across all projects
    const currentMonth = new Date()
    let totalMonthlySpend = 0
    
    projects.forEach(project => {
      if (project.spendEntries) {
        totalMonthlySpend += calculateMonthlySpend(project.spendEntries, currentMonth)
      }
    })

    return {
      totalProjects,
      activeProjects,
      totalMonthlySpend
    }
  }

  const stats = calculateGlobalStats()

  const filters = [
    { name: 'All', count: projects.length },
    { name: 'Active', count: projects.filter(p => p.status === 'In Progress').length },
    { name: 'Completed', count: projects.filter(p => p.status === 'Completed').length },
    { name: 'Paused', count: projects.filter(p => p.status === 'Paused').length }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="mt-2 text-slate-400">Manage your OpenClaw projects and track spending</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="mt-4 sm:mt-0 btn-primary"
        >
          + New Project
        </button>
      </div>

      {/* Global Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="flex items-center">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <span className="text-xl">📁</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Total Projects</p>
              <p className="text-2xl font-bold text-white">{stats.totalProjects}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="flex items-center">
            <div className="p-2 bg-green-600 rounded-lg">
              <span className="text-xl">🚀</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Active Projects</p>
              <p className="text-2xl font-bold text-white">{stats.activeProjects}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-600 rounded-lg">
              <span className="text-xl">💰</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">This Month's Spend</p>
              <p className="text-2xl font-bold text-white">{formatCost(stats.totalMonthlySpend)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search projects..."
        />
        
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.name}
              onClick={() => setActiveFilter(filter.name)}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${activeFilter === filter.name
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }
              `}
            >
              {filter.name} ({filter.count})
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onUpdate={loadProjects}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📁</div>
          <h3 className="text-xl font-medium text-white mb-2">
            {searchQuery || activeFilter !== 'All' ? 'No projects match your criteria' : 'No projects yet'}
          </h3>
          <p className="text-slate-400 mb-6">
            {searchQuery || activeFilter !== 'All' 
              ? 'Try adjusting your search or filters'
              : 'Create your first project to get started'
            }
          </p>
          {(!searchQuery && activeFilter === 'All') && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              Create Your First Project
            </button>
          )}
        </div>
      )}

      {/* Quick Actions */}
      {projects.length > 0 && (
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-medium text-white mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-4">
            <Link to="/projects" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              View All Projects →
            </Link>
            <Link to="/analytics" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              View Analytics →
            </Link>
            <Link to="/settings" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              Manage Settings →
            </Link>
          </div>
        </div>
      )}

      {/* Create Project Modal */}
      {showCreateModal && (
        <CreateProjectModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={loadProjects}
        />
      )}
    </div>
  )
}

export default Dashboard