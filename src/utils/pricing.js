// Token pricing and cost calculation utilities

// Default model pricing ($ per million tokens)
export const DEFAULT_PRICING = {
  'Haiku': { input: 0.25, output: 1.25 },
  'Sonnet': { input: 3.00, output: 15.00 },
  'Opus': { input: 15.00, output: 75.00 }
}

/**
 * Calculate cost for token usage
 * @param {string} model - Model name (Haiku, Sonnet, Opus)
 * @param {number} inputTokens - Number of input tokens
 * @param {number} outputTokens - Number of output tokens
 * @param {object} customPricing - Optional custom pricing object
 * @returns {number} Total cost in USD
 */
export const calculateCost = (model, inputTokens, outputTokens, customPricing = null) => {
  const pricing = customPricing || DEFAULT_PRICING
  const modelPricing = pricing[model]
  
  if (!modelPricing) {
    console.warn(`Unknown model: ${model}`)
    return 0
  }

  // Convert to millions of tokens and calculate cost
  const inputCost = (inputTokens / 1_000_000) * modelPricing.input
  const outputCost = (outputTokens / 1_000_000) * modelPricing.output
  
  return inputCost + outputCost
}

/**
 * Format cost as currency
 * @param {number} cost - Cost in USD
 * @returns {string} Formatted cost string
 */
export const formatCost = (cost) => {
  if (cost < 0.01) {
    return `$${(cost * 100).toFixed(3)}¢`
  }
  return `$${cost.toFixed(2)}`
}

/**
 * Calculate total spend for a project
 * @param {array} spendEntries - Array of spend entry objects
 * @returns {number} Total spend in USD
 */
export const calculateProjectSpend = (spendEntries) => {
  if (!spendEntries || !Array.isArray(spendEntries)) {
    return 0
  }
  
  return spendEntries.reduce((total, entry) => {
    return total + (entry.cost || 0)
  }, 0)
}

/**
 * Calculate monthly spend from spend entries
 * @param {array} spendEntries - Array of spend entry objects
 * @param {Date} month - Target month (defaults to current month)
 * @returns {number} Monthly spend in USD
 */
export const calculateMonthlySpend = (spendEntries, month = new Date()) => {
  if (!spendEntries || !Array.isArray(spendEntries)) {
    return 0
  }

  const targetYear = month.getFullYear()
  const targetMonth = month.getMonth()
  
  return spendEntries.reduce((total, entry) => {
    const entryDate = new Date(entry.date)
    if (entryDate.getFullYear() === targetYear && entryDate.getMonth() === targetMonth) {
      return total + (entry.cost || 0)
    }
    return total
  }, 0)
}

/**
 * Get spend by model for analytics
 * @param {array} spendEntries - Array of spend entry objects
 * @returns {object} Spend grouped by model
 */
export const getSpendByModel = (spendEntries) => {
  if (!spendEntries || !Array.isArray(spendEntries)) {
    return {}
  }

  const spendByModel = {}
  
  spendEntries.forEach(entry => {
    const model = entry.model || 'Unknown'
    spendByModel[model] = (spendByModel[model] || 0) + (entry.cost || 0)
  })
  
  return spendByModel
}

/**
 * Get daily spend data for charts
 * @param {array} spendEntries - Array of spend entry objects
 * @param {number} days - Number of days to include (default 30)
 * @returns {array} Array of {date, spend} objects
 */
export const getDailySpendData = (spendEntries, days = 30) => {
  if (!spendEntries || !Array.isArray(spendEntries)) {
    return []
  }

  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(endDate.getDate() - days)

  const dailySpend = {}
  
  // Initialize all days with 0
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateKey = d.toISOString().split('T')[0]
    dailySpend[dateKey] = 0
  }
  
  // Add actual spend data
  spendEntries.forEach(entry => {
    const dateKey = entry.date.split('T')[0]
    if (dailySpend.hasOwnProperty(dateKey)) {
      dailySpend[dateKey] += entry.cost || 0
    }
  })
  
  return Object.entries(dailySpend).map(([date, spend]) => ({
    date,
    spend: parseFloat(spend.toFixed(2))
  }))
}