import { useState, useEffect } from 'react';
import { Save, DollarSign, Palette, Key, AlertTriangle } from 'lucide-react';
import { useData } from '../context/DataContext';
import CryptoJS from 'crypto-js';

export default function Settings() {
  const { settings, setSettings } = useData();
  const [formData, setFormData] = useState({
    monthlyBudget: '',
    pricing: {
      haiku: { input: 0.25, output: 1.25 },
      sonnet: { input: 3, output: 15 },
      opus: { input: 15, output: 75 }
    },
    theme: 'dark'
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Initialize form data with settings
  useEffect(() => {
    if (settings) {
      setFormData({
        monthlyBudget: settings.monthlyBudget || '',
        pricing: settings.pricing || {
          haiku: { input: 0.25, output: 1.25 },
          sonnet: { input: 3, output: 15 },
          opus: { input: 15, output: 75 }
        },
        theme: settings.theme || 'dark'
      });
    }
  }, [settings]);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const updatedSettings = {
        ...settings,
        monthlyBudget: formData.monthlyBudget ? parseFloat(formData.monthlyBudget) : null,
        pricing: formData.pricing,
        theme: formData.theme
      };

      setSettings(updatedSettings);
      showMessage('success', 'Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      showMessage('error', 'Failed to save settings. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Verify current password
      const currentHash = CryptoJS.SHA256(passwordData.currentPassword).toString();
      if (currentHash !== settings.password_hash) {
        showMessage('error', 'Current password is incorrect.');
        setIsLoading(false);
        return;
      }

      // Validate new password
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        showMessage('error', 'New passwords do not match.');
        setIsLoading(false);
        return;
      }

      if (passwordData.newPassword.length < 6) {
        showMessage('error', 'New password must be at least 6 characters long.');
        setIsLoading(false);
        return;
      }

      // Update password
      const newHash = CryptoJS.SHA256(passwordData.newPassword).toString();
      const updatedSettings = {
        ...settings,
        password_hash: newHash
      };

      setSettings(updatedSettings);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showMessage('success', 'Password updated successfully!');
    } catch (error) {
      console.error('Error changing password:', error);
      showMessage('error', 'Failed to update password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (section, field, value) => {
    if (section === 'pricing') {
      setFormData(prev => ({
        ...prev,
        pricing: {
          ...prev.pricing,
          [field.model]: {
            ...prev.pricing[field.model],
            [field.type]: parseFloat(value) || 0
          }
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-slate-400">Manage your dashboard preferences and API pricing</p>
      </div>

      {/* Message */}
      {message.text && (
        <div className={`rounded-lg p-4 ${
          message.type === 'success' 
            ? 'bg-green-900/50 border border-green-700 text-green-300'
            : 'bg-red-900/50 border border-red-700 text-red-300'
        }`}>
          {message.text}
        </div>
      )}

      {/* General Settings */}
      <div className="bg-slate-800 rounded-lg p-6">
        <div className="flex items-center mb-4">
          <Palette className="h-5 w-5 text-slate-400 mr-2" />
          <h2 className="text-lg font-semibold text-white">General Settings</h2>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div>
            <label htmlFor="monthlyBudget" className="block text-sm font-medium text-slate-200 mb-2">
              Monthly Budget ($)
            </label>
            <input
              type="number"
              id="monthlyBudget"
              min="0"
              step="0.01"
              value={formData.monthlyBudget}
              onChange={(e) => handleFormChange('general', 'monthlyBudget', e.target.value)}
              className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-900 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. 100.00"
            />
            <p className="mt-1 text-xs text-slate-400">
              Set a monthly spending limit for all projects
            </p>
          </div>

          <div>
            <label htmlFor="theme" className="block text-sm font-medium text-slate-200 mb-2">
              Theme
            </label>
            <select
              id="theme"
              value={formData.theme}
              onChange={(e) => handleFormChange('general', 'theme', e.target.value)}
              className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-900 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="h-4 w-4 mr-2" />
            {isLoading ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>

      {/* API Pricing */}
      <div className="bg-slate-800 rounded-lg p-6">
        <div className="flex items-center mb-4">
          <DollarSign className="h-5 w-5 text-slate-400 mr-2" />
          <h2 className="text-lg font-semibold text-white">API Pricing Configuration</h2>
        </div>

        <div className="space-y-4">
          <p className="text-slate-400 text-sm">
            Configure the pricing for different Claude models (per million tokens):
          </p>

          {Object.entries(formData.pricing).map(([model, prices]) => (
            <div key={model} className="bg-slate-900 rounded-lg p-4">
              <h3 className="text-white font-medium mb-3 capitalize">
                Claude 3 {model}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">
                    Input Price ($/MTok)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={prices.input}
                    onChange={(e) => handleFormChange('pricing', { model, type: 'input' }, e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">
                    Output Price ($/MTok)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={prices.output}
                    onChange={(e) => handleFormChange('pricing', { model, type: 'output' }, e.target.value)}
                    className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={handleSaveSettings}
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="h-4 w-4 mr-2" />
            {isLoading ? 'Saving...' : 'Save Pricing'}
          </button>
        </div>
      </div>

      {/* Security */}
      <div className="bg-slate-800 rounded-lg p-6">
        <div className="flex items-center mb-4">
          <Key className="h-5 w-5 text-slate-400 mr-2" />
          <h2 className="text-lg font-semibold text-white">Security</h2>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="bg-amber-900/20 border border-amber-700 rounded-lg p-4">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5 mr-3" />
              <div>
                <p className="text-amber-300 text-sm font-medium">Change Password</p>
                <p className="text-amber-200 text-xs mt-1">
                  Your password is stored locally and encrypted. Make sure to remember your new password as it cannot be recovered.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-slate-200 mb-2">
              Current Password
            </label>
            <input
              type="password"
              id="currentPassword"
              value={passwordData.currentPassword}
              onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
              className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-900 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter current password"
            />
          </div>

          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-slate-200 mb-2">
              New Password
            </label>
            <input
              type="password"
              id="newPassword"
              value={passwordData.newPassword}
              onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
              className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-900 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter new password"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-200 mb-2">
              Confirm New Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
              className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-900 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Confirm new password"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Key className="h-4 w-4 mr-2" />
            {isLoading ? 'Updating...' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}