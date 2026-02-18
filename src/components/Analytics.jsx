import { useState, useMemo } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  Zap,
  PieChart,
  BarChart3
} from 'lucide-react';
import { useData } from '../context/DataContext';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Cell
} from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4'];

export default function Analytics() {
  const [dateRange, setDateRange] = useState('30'); // days
  const { projects, getTotalSpend, getMonthlySpend } = useData();

  // Calculate analytics data
  const analyticsData = useMemo(() => {
    const now = new Date();
    const daysAgo = parseInt(dateRange);
    const startDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    // Filter spend entries within date range
    const allSpendEntries = projects.flatMap(project =>
      project.spendEntries
        .filter(entry => new Date(entry.date) >= startDate)
        .map(entry => ({ ...entry, projectName: project.name, projectId: project.id }))
    );

    // Group by date for time series
    const spendByDate = allSpendEntries.reduce((acc, entry) => {
      const date = new Date(entry.date).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + entry.cost;
      return acc;
    }, {});

    const timeSeriesData = Object.entries(spendByDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, cost]) => ({
        date,
        cost: parseFloat(cost.toFixed(4)),
        formattedDate: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }));

    // Group by project
    const spendByProject = projects
      .map(project => ({
        name: project.name,
        cost: project.spendEntries
          .filter(entry => new Date(entry.date) >= startDate)
          .reduce((sum, entry) => sum + entry.cost, 0),
        entries: project.spendEntries.filter(entry => new Date(entry.date) >= startDate).length
      }))
      .filter(project => project.cost > 0)
      .sort((a, b) => b.cost - a.cost);

    // Group by model
    const spendByModel = allSpendEntries.reduce((acc, entry) => {
      const model = entry.model.toLowerCase();
      if (!acc[model]) {
        acc[model] = { model, cost: 0, tokens: 0, calls: 0 };
      }
      acc[model].cost += entry.cost;
      acc[model].tokens += entry.inputTokens + entry.outputTokens;
      acc[model].calls += 1;
      return acc;
    }, {});

    const modelData = Object.values(spendByModel).sort((a, b) => b.cost - a.cost);

    // Calculate totals
    const totalSpend = allSpendEntries.reduce((sum, entry) => sum + entry.cost, 0);
    const totalTokens = allSpendEntries.reduce((sum, entry) => sum + entry.inputTokens + entry.outputTokens, 0);
    const totalCalls = allSpendEntries.length;

    return {
      timeSeriesData,
      spendByProject,
      modelData,
      totalSpend,
      totalTokens,
      totalCalls
    };
  }, [projects, dateRange]);

  const formatCurrency = (amount) => `$${amount.toFixed(4)}`;
  const formatNumber = (num) => num.toLocaleString();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="mt-1 text-slate-400">Track your API spending across projects</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="border border-slate-700 rounded-lg bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-800 rounded-lg p-6">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-green-400" />
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Total Spend</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(analyticsData.totalSpend)}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6">
          <div className="flex items-center">
            <Zap className="h-8 w-8 text-blue-400" />
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Total Tokens</p>
              <p className="text-2xl font-bold text-white">{formatNumber(analyticsData.totalTokens)}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-purple-400" />
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">API Calls</p>
              <p className="text-2xl font-bold text-white">{formatNumber(analyticsData.totalCalls)}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-yellow-400" />
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Avg per Day</p>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(analyticsData.totalSpend / parseInt(dateRange))}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Spend Over Time Chart */}
      <div className="bg-slate-800 rounded-lg p-6">
        <div className="flex items-center mb-4">
          <BarChart3 className="h-5 w-5 text-slate-400 mr-2" />
          <h2 className="text-lg font-semibold text-white">Spend Over Time</h2>
        </div>
        {analyticsData.timeSeriesData.length > 0 ? (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analyticsData.timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="formattedDate" 
                  stroke="#9CA3AF"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                  tickFormatter={(value) => `$${value.toFixed(2)}`}
                />
                <Tooltip 
                  formatter={(value) => [formatCurrency(value), 'Cost']}
                  labelFormatter={(label) => `Date: ${label}`}
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#F9FAFB'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="cost" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-80 flex items-center justify-center text-slate-400">
            No data available for the selected period
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spend by Project */}
        <div className="bg-slate-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <PieChart className="h-5 w-5 text-slate-400 mr-2" />
            <h2 className="text-lg font-semibold text-white">Spend by Project</h2>
          </div>
          {analyticsData.spendByProject.length > 0 ? (
            <div className="space-y-3">
              {analyticsData.spendByProject.slice(0, 8).map((project, index) => (
                <div key={project.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-white text-sm truncate max-w-40">
                      {project.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-medium">{formatCurrency(project.cost)}</div>
                    <div className="text-slate-400 text-xs">{project.entries} entries</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-slate-400 py-8">
              No project data available
            </div>
          )}
        </div>

        {/* Spend by Model */}
        <div className="bg-slate-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Zap className="h-5 w-5 text-slate-400 mr-2" />
            <h2 className="text-lg font-semibold text-white">Spend by Model</h2>
          </div>
          {analyticsData.modelData.length > 0 ? (
            <div className="space-y-4">
              {analyticsData.modelData.map((model, index) => (
                <div key={model.model} className="bg-slate-900 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium capitalize">
                      Claude 3 {model.model}
                    </span>
                    <span className="text-green-400 font-semibold">
                      {formatCurrency(model.cost)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-slate-400">
                    <div>
                      <span className="block">Tokens: {formatNumber(model.tokens)}</span>
                    </div>
                    <div>
                      <span className="block">Calls: {formatNumber(model.calls)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-slate-400 py-8">
              No model data available
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-slate-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Recent API Calls</h2>
        {projects.some(p => p.spendEntries.length > 0) ? (
          <div className="space-y-3">
            {projects
              .flatMap(project => 
                project.spendEntries
                  .slice(-10)
                  .map(entry => ({ ...entry, projectName: project.name }))
              )
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .slice(0, 10)
              .map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-3 bg-slate-900 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`px-2 py-1 rounded text-xs font-medium ${
                      entry.model.toLowerCase() === 'haiku' ? 'bg-green-100 text-green-800' :
                      entry.model.toLowerCase() === 'sonnet' ? 'bg-blue-100 text-blue-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {entry.model}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{entry.projectName}</p>
                      <p className="text-slate-400 text-xs">
                        {formatNumber(entry.inputTokens + entry.outputTokens)} tokens
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-medium">{formatCurrency(entry.cost)}</div>
                    <div className="text-slate-400 text-xs">
                      {new Date(entry.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="text-center text-slate-400 py-8">
            No API calls recorded yet
          </div>
        )}
      </div>
    </div>
  );
}