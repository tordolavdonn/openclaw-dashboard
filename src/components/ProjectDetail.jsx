import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit3, 
  Plus, 
  Calendar,
  DollarSign,
  Activity,
  FileText,
  AlertCircle,
  PlayCircle,
  CheckCircle,
  PauseCircle,
  Archive
} from 'lucide-react';
import { useData } from '../context/DataContext';
import AddSpendModal from './AddSpendModal';
import AddNoteModal from './AddNoteModal';
import EditProjectModal from './EditProjectModal';

const statusColors = {
  'In Progress': 'bg-green-100 text-green-800 border-green-200',
  'Completed': 'bg-blue-100 text-blue-800 border-blue-200',
  'Paused': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'Archived': 'bg-gray-100 text-gray-800 border-gray-200'
};

const statusIcons = {
  'In Progress': PlayCircle,
  'Completed': CheckCircle,
  'Paused': PauseCircle,
  'Archived': Archive
};

const modelColors = {
  haiku: 'bg-green-100 text-green-800',
  sonnet: 'bg-blue-100 text-blue-800',
  opus: 'bg-purple-100 text-purple-800'
};

export default function ProjectDetail() {
  const { id } = useParams();
  const [showSpendModal, setShowSpendModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  const { getProject } = useData();
  const project = getProject(id);

  if (!project) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto h-12 w-12 bg-slate-800 rounded-lg flex items-center justify-center mb-4">
          <AlertCircle className="h-6 w-6 text-red-400" />
        </div>
        <h3 className="text-lg font-medium text-white mb-2">Project not found</h3>
        <p className="text-slate-400 mb-4">
          The project you're looking for doesn't exist or has been deleted.
        </p>
        <Link
          to="/"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const StatusIcon = statusIcons[project.status];
  const totalSpend = project.spendEntries.reduce((sum, entry) => sum + entry.cost, 0);
  
  const formatCurrency = (amount) => `$${amount.toFixed(4)}`;
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: Activity },
    { id: 'notes', name: `Notes (${project.notes.length})`, icon: FileText },
    { id: 'spend', name: `API Spend (${project.spendEntries.length})`, icon: DollarSign },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center space-x-3">
            <StatusIcon className="h-6 w-6 text-slate-400" />
            <div>
              <h1 className="text-2xl font-bold text-white">{project.name}</h1>
              <div className="flex items-center space-x-2 mt-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                  statusColors[project.status]
                }`}>
                  {project.status}
                </span>
                <span className="text-slate-400 text-sm">
                  Created {formatDate(project.dateStarted)}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex space-x-2 mt-4 sm:mt-0">
          <button
            onClick={() => setShowEditModal(true)}
            className="inline-flex items-center px-3 py-2 border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-700"
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Edit
          </button>
          <button
            onClick={() => setShowNoteModal(true)}
            className="inline-flex items-center px-3 py-2 border border-transparent text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Note
          </button>
          <button
            onClick={() => setShowSpendModal(true)}
            className="inline-flex items-center px-3 py-2 border border-transparent text-white bg-green-600 hover:bg-green-700 rounded-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Spend
          </button>
        </div>
      </div>

      {/* Description */}
      {project.description && (
        <div className="bg-slate-800 rounded-lg p-6">
          <p className="text-slate-300">{project.description}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 rounded-lg p-6">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-green-400" />
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Total API Spend</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(totalSpend)}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-blue-400" />
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Notes</p>
              <p className="text-2xl font-bold text-white">{project.notes.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-lg p-6">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-purple-400" />
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-400">Last Updated</p>
              <p className="text-lg font-bold text-white">
                {new Date(project.lastUpdated).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  isActive
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-slate-400 hover:text-slate-300 hover:border-slate-600'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && (
          <div className="bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Activity Log</h3>
            <div className="space-y-4">
              {project.activityLog
                .slice()
                .reverse()
                .slice(0, 10)
                .map((log) => (
                <div key={log.id} className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-2 w-2 bg-blue-400 rounded-full mt-2"></div>
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium">{log.action}</p>
                    <p className="text-slate-400 text-sm">{log.details}</p>
                    <p className="text-slate-500 text-xs mt-1">{formatDate(log.timestamp)}</p>
                  </div>
                </div>
              ))}
              {project.activityLog.length === 0 && (
                <p className="text-slate-400 text-center py-4">No activity yet</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-4">
            {project.notes
              .slice()
              .reverse()
              .map((note) => (
              <div key={note.id} className="bg-slate-800 rounded-lg p-6">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-slate-400 text-sm">{formatDate(note.timestamp)}</span>
                </div>
                <p className="text-white">{note.text}</p>
              </div>
            ))}
            {project.notes.length === 0 && (
              <div className="bg-slate-800 rounded-lg p-6 text-center">
                <FileText className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-400">No notes added yet</p>
                <button
                  onClick={() => setShowNoteModal(true)}
                  className="mt-2 text-blue-400 hover:text-blue-300 text-sm"
                >
                  Add your first note
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'spend' && (
          <div className="space-y-4">
            {project.spendEntries
              .slice()
              .reverse()
              .map((entry) => (
              <div key={entry.id} className="bg-slate-800 rounded-lg p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        modelColors[entry.model.toLowerCase()] || modelColors.sonnet
                      }`}>
                        {entry.model}
                      </span>
                      <span className="text-slate-400 text-sm">{formatDate(entry.date)}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-slate-400">Input Tokens</p>
                        <p className="text-white font-medium">{entry.inputTokens.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Output Tokens</p>
                        <p className="text-white font-medium">{entry.outputTokens.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Total Tokens</p>
                        <p className="text-white font-medium">{(entry.inputTokens + entry.outputTokens).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Cost</p>
                        <p className="text-white font-semibold">{formatCurrency(entry.cost)}</p>
                      </div>
                    </div>
                    {entry.note && (
                      <p className="text-slate-300 text-sm mt-3 italic">"{entry.note}"</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {project.spendEntries.length === 0 && (
              <div className="bg-slate-800 rounded-lg p-6 text-center">
                <DollarSign className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-400">No API spend recorded yet</p>
                <button
                  onClick={() => setShowSpendModal(true)}
                  className="mt-2 text-blue-400 hover:text-blue-300 text-sm"
                >
                  Record your first spend entry
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {showSpendModal && (
        <AddSpendModal
          isOpen={showSpendModal}
          onClose={() => setShowSpendModal(false)}
          projectId={project.id}
        />
      )}

      {showNoteModal && (
        <AddNoteModal
          isOpen={showNoteModal}
          onClose={() => setShowNoteModal(false)}
          projectId={project.id}
        />
      )}

      {showEditModal && (
        <EditProjectModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          project={project}
        />
      )}
    </div>
  );
}