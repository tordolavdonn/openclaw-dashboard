import React, { useState, useEffect } from 'react'
import { updateProject, generateId, getSettings } from '../utils/storage'
import { calculateCost, formatCost } from '../utils/pricing'

const SpendEntryForm = ({ projectId, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    model: 'Sonnet',
    inputTokens: '',
    outputTokens: '',
    note: ''
  })
  const [calculatedCost, setCalculatedCost] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [settings, setSettings] = useState({})

  useEffect(() => {
    const loadedSettings = getSettings()
    setSettings(loadedSettings)
  }, [])

  useEffect(() => {
    // Auto-calculate cost when tokens change
    if (formData.inputTokens && formData.outputTokens) {
      const inputTokens = parseInt(formData.inputTokens) || 0
      const outputTokens = parseInt(formData.outputTokens) || 0
      const cost = calculateCost(formData.model, inputTokens, outputTokens, settings.modelPricing)
      setCalculatedCost(cost)
    } else {
      setCalculatedCost(0)
    }
  }, [formData.inputTokens, formData.outputTokens, formData.model, settings.modelPricing])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      // Validate form
      if (!formData.inputTokens || !formData.outputTokens) {
        throw new Error('Input and output tokens are required')
      }

      const inputTokens = parseInt(formData.inputTokens)
      const outputTokens = parseInt(formData.outputTokens)

      if (inputTokens < 0 || outputTokens < 0) {
        throw new Error('Token counts must be positive numbers')
      }

      // Create spend entry
      const spendEntry = {
        id: generateId(),
        date: new Date(formData.date).toISOString(),
        model: formData.model,
        inputTokens,
        outputTokens,
        cost: calculatedCost,
        note: formData.note.trim()
      }

      // Update project with new spend entry
      const result = updateProject(projectId, {
        spendEntries: (project) => [...(project.spendEntries || []), spendEntry]
      })

      if (result) {
        // Reset form
        setFormData({
          date: new Date().toISOString().split('T')[0],
          model: 'Sonnet',
          inputTokens: '',
          outputTokens: '',
          note: ''
        })
        onSuccess()
      } else {
        throw new Error('Failed to save spend entry')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const models = ['Haiku', 'Sonnet', 'Opus']

  const handleTokensChange = (field, value) => {
    // Only allow positive integers
    const cleanValue = value.replace(/[^\d]/g, '')
    setFormData({ ...formData, [field]: cleanValue })
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      <h3 className="text-lg font-medium text-white mb-4">Add Spending Entry</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Model
            </label>
            <select
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {models.map(model => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Input Tokens
            </label>
            <input
              type="text"
              value={formData.inputTokens}
              onChange={(e) => handleTokensChange('inputTokens', e.target.value)}
              placeholder="e.g., 1500"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Output Tokens
            </label>
            <input
              type="text"
              value={formData.outputTokens}
              onChange={(e) => handleTokensChange('outputTokens', e.target.value)}
              placeholder="e.g., 800"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Note (Optional)
          </label>
          <input
            type="text"
            value={formData.note}
            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
            placeholder="Brief description of what this was used for"
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Cost Preview */}
        {calculatedCost > 0 && (
          <div className="bg-slate-700 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Calculated Cost:</span>
              <span className="text-white font-semibold text-lg">{formatCost(calculatedCost)}</span>
            </div>
            {settings.modelPricing && settings.modelPricing[formData.model] && (
              <div className="mt-2 text-xs text-slate-400">
                Based on ${settings.modelPricing[formData.model].input}/M input, ${settings.modelPricing[formData.model].output}/M output
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting || !formData.inputTokens || !formData.outputTokens}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Adding...
              </span>
            ) : (
              'Add Entry'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default SpendEntryForm