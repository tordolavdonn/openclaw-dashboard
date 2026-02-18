import React, { useState, useEffect } from 'react'
import { getSettings, saveSettings, exportData, importData } from '../utils/storage'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_PRICING } from '../utils/pricing'
import Toast from '../components/Toast'

const Settings = () => {
  const { changePassword } = useAuth()
  const [settings, setSettings] = useState({})
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [budgetForm, setBudgetForm] = useState({ monthlyBudget: 100 })
  const [pricingForm, setPricingForm] = useState(DEFAULT_PRICING)
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' })
  const [activeTab, setActiveTab] = useState('password')

  useEffect(() => {
    const loadedSettings = getSettings()
    setSettings(loadedSettings)
    setBudgetForm({ monthlyBudget: loadedSettings.monthlyBudget || 100 })
    setPricingForm(loadedSettings.modelPricing || DEFAULT_PRICING)
  }, [])

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 5000)
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New passwords do not match', 'error')
      return
    }

    try {
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      showToast('Password changed successfully')
    } catch (error) {
      showToast(error.message, 'error')
    }
  }

  const handleBudgetSave = () => {
    const updatedSettings = { ...settings, monthlyBudget: budgetForm.monthlyBudget }
    if (saveSettings(updatedSettings)) {
      setSettings(updatedSettings)
      showToast('Budget settings saved')
    } else {
      showToast('Failed to save budget settings', 'error')
    }
  }

  const handlePricingSave = () => {
    const updatedSettings = { ...settings, modelPricing: pricingForm }
    if (saveSettings(updatedSettings)) {
      setSettings(updatedSettings)
      showToast('Pricing settings saved')
    } else {
      showToast('Failed to save pricing settings', 'error')
    }
  }

  const handleExport = () => {
    try {
      const data = exportData()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `openclaw-dashboard-export-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      showToast('Data exported successfully')
    } catch (error) {
      showToast('Failed to export data', 'error')
    }
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result)
        if (importData(data)) {
          showToast('Data imported successfully - page will reload')
          setTimeout(() => window.location.reload(), 2000)
        } else {
          showToast('Failed to import data', 'error')
        }
      } catch (error) {
        showToast('Invalid file format', 'error')
      }
    }
    reader.readAsText(file)
  }

  const resetPricing = () => {
    setPricingForm(DEFAULT_PRICING)
  }

  const tabs = [
    { id: 'password', name: 'Security', icon: '🔒' },
    { id: 'budget', name: 'Budget', icon: '💰' },
    { id: 'pricing', name: 'Model Pricing', icon: '⚙️' },
    { id: 'data', name: 'Data Management', icon: '📦' }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="mt-2 text-slate-400">Manage your dashboard preferences and configuration</p>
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
        {activeTab === 'password' && (
          <div className="max-w-lg">
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h3 className="text-lg font-medium text-white mb-4">Change Password</h3>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <button type="submit" className="btn-primary">
                  Change Password
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'budget' && (
          <div className="max-w-lg">
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <h3 className="text-lg font-medium text-white mb-4">Monthly Budget Alert</h3>
              <p className="text-slate-400 text-sm mb-4">
                Set a monthly spending limit to receive alerts when you approach or exceed your budget.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Monthly Budget ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={budgetForm.monthlyBudget}
                    onChange={(e) => setBudgetForm({ monthlyBudget: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <button onClick={handleBudgetSave} className="btn-primary">
                  Save Budget Settings
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pricing' && (
          <div className="max-w-2xl">
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-white">Model Pricing Configuration</h3>
                <button onClick={resetPricing} className="btn-secondary text-sm">
                  Reset to Defaults
                </button>
              </div>
              <p className="text-slate-400 text-sm mb-6">
                Configure pricing for different AI models ($ per million tokens).
              </p>
              <div className="space-y-6">
                {Object.entries(pricingForm).map(([model, prices]) => (
                  <div key={model} className="p-4 bg-slate-700 rounded-lg">
                    <h4 className="text-white font-medium mb-3">{model}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Input Tokens ($/M)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={prices.input}
                          onChange={(e) => setPricingForm({
                            ...pricingForm,
                            [model]: { ...prices, input: parseFloat(e.target.value) || 0 }
                          })}
                          className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Output Tokens ($/M)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={prices.output}
                          onChange={(e) => setPricingForm({
                            ...pricingForm,
                            [model]: { ...prices, output: parseFloat(e.target.value) || 0 }
                          })}
                          className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <button onClick={handlePricingSave} className="btn-primary">
                  Save Pricing Configuration
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="max-w-lg">
            <div className="space-y-6">
              <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                <h3 className="text-lg font-medium text-white mb-4">Export Data</h3>
                <p className="text-slate-400 text-sm mb-4">
                  Download all your projects, settings, and spending data as a JSON file for backup or transfer.
                </p>
                <button onClick={handleExport} className="btn-primary">
                  Export All Data
                </button>
              </div>

              <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                <h3 className="text-lg font-medium text-white mb-4">Import Data</h3>
                <p className="text-slate-400 text-sm mb-4">
                  Import data from a previously exported JSON file. This will replace all current data.
                </p>
                <div className="space-y-4">
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="block w-full text-sm text-slate-400
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-medium
                      file:bg-indigo-600 file:text-white
                      hover:file:bg-indigo-700
                      file:cursor-pointer cursor-pointer"
                  />
                  <div className="bg-yellow-900/50 border border-yellow-600 rounded-lg p-3">
                    <p className="text-yellow-200 text-sm">
                      ⚠️ Warning: Importing will replace all existing data including projects, notes, and spending records.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
                <h3 className="text-lg font-medium text-white mb-4">Data Storage</h3>
                <p className="text-slate-400 text-sm mb-4">
                  All data is stored locally in your browser's localStorage. No data is sent to external servers.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Storage Location:</span>
                    <span className="text-white">Browser LocalStorage</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Data Encryption:</span>
                    <span className="text-white">Password Protected UI</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Backup:</span>
                    <span className="text-white">Manual Export/Import</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Toast Notifications */}
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ show: false, message: '', type: 'success' })}
      />
    </div>
  )
}

export default Settings