import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getDailySpendData, formatCost } from '../utils/pricing'

const SpendChart = ({ spendEntries, title = "Spending Over Time", height = 300 }) => {
  const chartData = getDailySpendData(spendEntries, 30)

  if (!spendEntries || spendEntries.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <h3 className="text-lg font-medium text-white mb-4">{title}</h3>
        <div className="flex items-center justify-center h-64 text-slate-400">
          <div className="text-center">
            <div className="text-4xl mb-4">📈</div>
            <p className="text-lg">No spending data available</p>
            <p className="text-sm">Add some spend entries to see the chart</p>
          </div>
        </div>
      </div>
    )
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const date = new Date(label)
      const formattedDate = date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric'
      })
      
      return (
        <div className="bg-slate-700 border border-slate-600 rounded-lg p-3 shadow-lg">
          <p className="text-white font-medium">{formattedDate}</p>
          <p className="text-indigo-400">
            <span className="font-medium">Spend: </span>
            {formatCost(payload[0].value)}
          </p>
        </div>
      )
    }
    return null
  }

  const formatXAxisTick = (tickItem) => {
    const date = new Date(tickItem)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const formatYAxisTick = (value) => {
    if (value === 0) return '$0'
    if (value < 1) return `$${(value * 100).toFixed(0)}¢`
    return `$${value.toFixed(value < 10 ? 2 : 0)}`
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      <h3 className="text-lg font-medium text-white mb-4">{title}</h3>
      
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#374151"
              strokeOpacity={0.5}
            />
            <XAxis 
              dataKey="date"
              tickFormatter={formatXAxisTick}
              stroke="#9CA3AF"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis 
              tickFormatter={formatYAxisTick}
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
              dot={{ fill: '#6366F1', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#6366F1', strokeWidth: 2, fill: '#1E293B' }}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Summary stats */}
      <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between text-sm">
        <div>
          <span className="text-slate-400">Total Entries: </span>
          <span className="text-white font-medium">{spendEntries.length}</span>
        </div>
        <div>
          <span className="text-slate-400">Period: </span>
          <span className="text-white font-medium">Last 30 days</span>
        </div>
      </div>
    </div>
  )
}

export default SpendChart