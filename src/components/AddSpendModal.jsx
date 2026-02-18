import { useState } from 'react';
import { X } from 'lucide-react';
import { useData } from '../context/DataContext';

export default function AddSpendModal({ isOpen, onClose, projectId }) {
  const [formData, setFormData] = useState({
    model: 'sonnet',
    inputTokens: '',
    outputTokens: '',
    note: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  
  const { addSpendEntry, settings } = useData();

  const pricing = settings?.pricing || {
    haiku: { input: 0.25, output: 1.25 },
    sonnet: { input: 3, output: 15 },
    opus: { input: 15, output: 75 }
  };

  const calculateCost = () => {
    const { model, inputTokens, outputTokens } = formData;
    if (!inputTokens || !outputTokens) return 0;
    
    const modelPricing = pricing[model.toLowerCase()] || pricing.sonnet;
    const cost = ((parseInt(inputTokens) / 1000000) * modelPricing.input) + 
                 ((parseInt(outputTokens) / 1000000) * modelPricing.output);
    return cost;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await addSpendEntry(projectId, formData);
      onClose();
      setFormData({
        model: 'sonnet',
        inputTokens: '',
        outputTokens: '',
        note: ''
      });
    } catch (error) {
      console.error('Error adding spend entry:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  const estimatedCost = calculateCost();

  return (
    <div className="fixed inset-0 bg-slate-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Add API Spend Entry</h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="model" className="block text-sm font-medium text-slate-200 mb-2">
              Model *
            </label>
            <select
              id="model"
              name="model"
              required
              value={formData.model}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-900 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="haiku">Claude 3 Haiku</option>
              <option value="sonnet">Claude 3.5 Sonnet</option>
              <option value="opus">Claude 3 Opus</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="inputTokens" className="block text-sm font-medium text-slate-200 mb-2">
                Input Tokens *
              </label>
              <input
                type="number"
                id="inputTokens"
                name="inputTokens"
                required
                min="0"
                value={formData.inputTokens}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-900 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0"
              />
            </div>

            <div>
              <label htmlFor="outputTokens" className="block text-sm font-medium text-slate-200 mb-2">
                Output Tokens *
              </label>
              <input
                type="number"
                id="outputTokens"
                name="outputTokens"
                required
                min="0"
                value={formData.outputTokens}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-900 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0"
              />
            </div>
          </div>

          {/* Cost Preview */}
          {formData.inputTokens && formData.outputTokens && (
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
              <div className="text-sm text-slate-400 mb-1">Estimated Cost:</div>
              <div className="text-lg font-semibold text-green-400">${estimatedCost.toFixed(4)}</div>
              <div className="text-xs text-slate-500 mt-1">
                Based on current pricing: ${pricing[formData.model].input}/MTok input, ${pricing[formData.model].output}/MTok output
              </div>
            </div>
          )}

          <div>
            <label htmlFor="note" className="block text-sm font-medium text-slate-200 mb-2">
              Note (Optional)
            </label>
            <input
              type="text"
              id="note"
              name="note"
              value={formData.note}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-slate-700 rounded-lg bg-slate-900 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Add a note about this API call"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !formData.inputTokens || !formData.outputTokens}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Adding...' : 'Add Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}