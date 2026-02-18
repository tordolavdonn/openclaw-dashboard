import React, { useState, useEffect } from 'react'
import { getProjects, getSettings } from '../utils/storage'
import { calculateProjectSpend, calculateMonthlySpend, formatCost, getSpendByModel, getDailySpendData } from '../utils/pricing'
import GlobalSpendCharts from '../components/GlobalSpendCharts'

const Analytics = () => {
  const [projects, setProjects] = useState([])
  const [settings, setSettings] = useState({})
  const [selectedPeriod, setSelectedPeriod] = useState('30d')

  useEffect(() => {
    const loadedProjects = getProjects()
    const loadedSettings = getSettings()
    setProjects(loadedProjects)
    setSettings(loadedSettings)
  }, [])

  const calculateGlobalStats = () => {
    let totalAllTime = 0
    let totalThisMonth = 0
    const currentMonth = new Date()
    
    const allSpendEntries = []
    
    projects.forEach(project => {
      if (project.spendEntries) {
        const projectTotal = calculateProjectSpend(project.spendEntries)
        totalAllTime += projectTotal
        
        const monthlySpend = calculateMonthlySpend(project.spendEntries, currentMonth)
        totalThisMonth += monthlySpend
        
        allSpendEntries.push(...project.spendEntries)
      }
    })

    const spendByModel = getSpendByModel(allSpendEntries)
    
    return {
      totalAllTime,
      totalThisMonth,
      spendByModel,
      allSpendEntries
    }
  }

  const getTopSpendingProjects = (limit = 5) => {
    return projects
      .map(project => ({
        ...project,
        totalSpend: calculateProjectSpend(project.spendEntries)
      }))
      .filter(project => project.totalSpend > 0)
      .sort((a, b) => b.totalSpend - a.totalSpend)
      .slice(0, limit)
  }

  const stats = calculateGlobalStats()
  const topProjects = getTopSpendingProjects()
  
  const budgetProgress = settings.monthlyBudget ? 
    (stats.totalThisMonth / settings.monthlyBudget) * 100 : 0

  const getBudgetStatusColor = () => {
    if (budgetProgress >= 100) return 'text-red-400'
    if (budgetProgress >= 80) return 'text-yellow-400'
    return 'text-green-400'
  }

  const periods = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 3 months' },
    { value: '365d', label: 'Last year' }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="mt-2 text-slate-400">Global spending analytics and insights</p>
        </div>
        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="mt-4 sm:mt-0 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {periods.map(period => (
            <option key={period.value} value={period.value}>{period.label}</option>
          ))}
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="flex items-center">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <span className="text-xl">💰</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Total All-Time</p>
              <p className="text-2xl font-bold text-white">{formatCost(stats.totalAllTime)}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="flex items-center">
            <div className="p-2 bg-green-600 rounded-lg">
              <span className="text-xl">📅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">This Month</p>
              <p className="text-2xl font-bold text-white">{formatCost(stats.totalThisMonth)}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-600 rounded-lg">
              <span className="text-xl">🎯</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Monthly Budget</p>
              <p className="text-2xl font-bold text-white">{formatCost(settings.monthlyBudget || 0)}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="flex items-center">
            <div className="p-2 bg-purple-600 rounded-lg">
              <span className="text-xl">📊</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Budget Used</p>
              <p className={`text-2xl font-bold ${getBudgetStatusColor()}`}>
                {budgetProgress.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Progress Bar */}
      {settings.monthlyBudget && (
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-medium text-white">Monthly Budget Progress</h3>
            <span className={`text-sm font-medium ${getBudgetStatusColor()}`}>
              {formatCost(stats.totalThisMonth)} / {formatCost(settings.monthlyBudget)}
            </span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                budgetProgress >= 100 ? 'bg-red-500' : 
                budgetProgress >= 80 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(budgetProgress, 100)}%` }}
            />
          </div>
          {budgetProgress >= 90 && (
            <div className="mt-3 p-3 bg-yellow-900/50 border border-yellow-600 rounded-lg">
              <p className="text-yellow-200 text-sm">
                ⚠️ {budgetProgress >= 100 ? 'Budget exceeded!' : 'Approaching budget limit!'}
                {budgetProgress >= 100 && ` You've gone over by ${formatCost(stats.totalThisMonth - settings.monthlyBudget)}.`}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Charts */}
      <GlobalSpendCharts 
        spendEntries={stats.allSpendEntries}
        projects={projects}
        period={selectedPeriod}
      />

      {/* Top Spending Projects */}
      {topProjects.length > 0 && (
        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700">
            <h3 className="text-lg font-medium text-white">Top Spending Projects</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {topProjects.map((project, index) => (
                <div key={project.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm font-medium text-white">
                      {index + 1}
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-white">{project.name}</p>
                      <p className="text-xs text-slate-400">{project.status}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-white">{formatCost(project.totalSpend)}</p>
                    <p className="text-xs text-slate-400">
                      {project.spendEntries?.length || 0} entries
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Model Usage Breakdown */}
      {Object.keys(stats.spendByModel).length > 0 && (
        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700">
            <h3 className="text-lg font-medium text-white">Spending by Model</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {Object.entries(stats.spendByModel)
                .sort(([, a], [, b]) => b - a)
                .map(([model, spend]) => {
                  const percentage = (spend / stats.totalAllTime) * 100
                  return (
                    <div key={model}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-white">{model}</span>
                        <span className="text-sm text-slate-400">
                          {formatCost(spend)} ({percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div
                          className="h-2 bg-indigo-600 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 text-center">
          <div className="text-3xl mb-2">📈</div>
          <p className="text-sm text-slate-400 mb-1">Average per Project</p>
          <p className="text-lg font-semibold text-white">
            {formatCost(projects.length > 0 ? stats.totalAllTime / projects.length : 0)}
          </p>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 text-center">
          <div className="text-3xl mb-2">🏆</div>
          <p className="text-sm text-slate-400 mb-1">Most Expensive Project</p>
          <p className="text-lg font-semibold text-white">
            {topProjects.length > 0 ? formatCost(topProjects[0].totalSpend) : formatCost(0)}
          </p>
        </div>

        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 text-center">
          <div className="text-3xl mb-2">📊</div>
          <p className="text-sm text-slate-400 mb-1">Total Spend Entries</p>
          <p className="text-lg font-semibold text-white">
            {stats.allSpendEntries.length}
          </p>
        </div>
      </div>

      {/* No Data Message */}
      {projects.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-medium text-white mb-2">No Analytics Data</h3>
          <p className="text-slate-400 mb-6">
            Create some projects and add spending data to see analytics
          </p>
        </div>
      )}
    </div>
  )
}

export default Analytics