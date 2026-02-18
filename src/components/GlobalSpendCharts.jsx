import React from 'react'
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts'
import { getDailySpendData, getSpendByModel, formatCost, calculateProjectSpend } from '../utils/pricing'

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4']

const GlobalSpendCharts = ({ spendEntries, projects, period = '30d' }) => {
  const getDaysFromPeriod = (period) => {
    switch (period) {
      case '7d': return 7
      case '30d': return 30
      case '90d': return 90
      case '365d': return 365
      default: return 30
    }
  }

  const days = getDaysFromPeriod(period)
  const timeSeriesData = getDailySpendData(spendEntries, days)
  const modelData = getSpendByModel(spendEntries)
  
  // Prepare data for charts
  const pieData = Object.entries(modelData).map(([model, spend]) => ({
    name: model,
    value: spend,
    formattedValue: formatCost(spend)
  }))

  const projectSpendData = projects
    .map(project => ({
      name: project.name.length > 20 ? project.name.substring(0, 20) + '...' : project.name,
      fullName: project.name,
      spend: calculateProjectSpend(project.spendEntries),
      entries: project.spendEntries?.length || 0
    }))
    .filter(p => p.spend > 0)
    .sort((a, b) => b.spend - a.spend)
    .slice(0, 10)

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-700 border border-slate-600 rounded-lg p-3 shadow-lg">
          <p className="text-white font-medium">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              <span className="font-medium">{entry.dataKey}: </span>
              {formatCost(entry.value)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const PieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-slate-700 border border-slate-600 rounded-lg p-3 shadow-lg">
          <p className="text-white font-medium">{data.name}</p>
          <p className="text-indigo-400">{data.formattedValue}</p>
        </div>
      )
    }
    return null
  }

  const ProjectTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-slate-700 border border-slate-600 rounded-lg p-3 shadow-lg">
          <p className="text-white font-medium">{data.fullName}</p>
          <p className="text-indigo-400">
            <span className="font-medium">Spend: </span>
            {formatCost(data.spend)}
          </p>
          <p className="text-slate-300 text-sm">
            {data.entries} entries
          </p>
        </div>
      )
    }
    return null
  }

  if (!spendEntries || spendEntries.length === 0) {
    return (
      <div className="space-y-6">
        <div className="bg-slate-800 rounded-lg p-8 border border-slate-700 text-center">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-medium text-white mb-2">No Analytics Data</h3>
          <p className="text-slate-400">
            Add some spending data to your projects to see detailed analytics and charts
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Spending Over Time */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-medium text-white mb-4">Spending Over Time</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.5} />
              <XAxis 
                dataKey="date"
                tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                stroke="#9CA3AF"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                tickFormatter={(value) => value < 1 ? `${(value * 100).toFixed(0)}¢` : `$${value.toFixed(2)}`}
                stroke="#9CA3AF"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="spend"
                stroke="#6366F1"
                strokeWidth={2}
                dot={{ fill: '#6366F1', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, stroke: '#6366F1', strokeWidth: 2, fill: '#1E293B' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Model (Pie Chart) */}
        {pieData.length > 0 && (
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-lg font-medium text-white mb-4">Spending by Model</h3>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                  <Legend 
                    wrapperStyle={{ color: '#E5E7EB', fontSize: '14px' }}
                    formatter={(value) => <span style={{ color: '#E5E7EB' }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Top Projects by Spending */}
        {projectSpendData.length > 0 && (
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-lg font-medium text-white mb-4">Top Projects by Spending</h3>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={projectSpendData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" strokeOpacity={0.5} />
                  <XAxis 
                    type="number"
                    tickFormatter={(value) => formatCost(value)}
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    type="category"
                    dataKey="name"
                    stroke="#9CA3AF"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={120}
                  />
                  <Tooltip content={<ProjectTooltip />} />
                  <Bar
                    dataKey="spend"
                    fill="#6366F1"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <div className="text-center">
            <div className="text-2xl mb-2">📈</div>
            <p className="text-sm text-slate-400 mb-1">Highest Day</p>
            <p className="text-lg font-semibold text-white">
              {timeSeriesData.length > 0 ? 
                formatCost(Math.max(...timeSeriesData.map(d => d.spend))) : 
                formatCost(0)
              }
            </p>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <div className="text-center">
            <div className="text-2xl mb-2">📊</div>
            <p className="text-sm text-slate-400 mb-1">Daily Average</p>
            <p className="text-lg font-semibold text-white">
              {timeSeriesData.length > 0 ? 
                formatCost(timeSeriesData.reduce((sum, d) => sum + d.spend, 0) / timeSeriesData.length) : 
                formatCost(0)
              }
            </p>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <div className="text-center">
            <div className="text-2xl mb-2">🏆</div>
            <p className="text-sm text-slate-400 mb-1">Top Model</p>
            <p className="text-lg font-semibold text-white">
              {pieData.length > 0 ? 
                pieData.reduce((max, model) => model.value > max.value ? model : max, pieData[0]).name :
                'N/A'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GlobalSpendCharts