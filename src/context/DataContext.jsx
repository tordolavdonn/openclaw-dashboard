import { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const DataContext = createContext();

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

export function DataProvider({ children }) {
  const [projects, setProjects] = useState([]);
  const [settings, setSettings] = useState(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const storedProjects = localStorage.getItem('openclaw_projects');
    const storedSettings = localStorage.getItem('openclaw_settings');
    
    if (storedProjects) {
      setProjects(JSON.parse(storedProjects));
    }
    
    if (storedSettings) {
      setSettings(JSON.parse(storedSettings));
    }
  }, []);

  // Save projects to localStorage whenever projects change
  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem('openclaw_projects', JSON.stringify(projects));
    }
  }, [projects]);

  // Save settings to localStorage whenever settings change
  useEffect(() => {
    if (settings) {
      localStorage.setItem('openclaw_settings', JSON.stringify(settings));
    }
  }, [settings]);

  // Create a new project
  const createProject = (projectData) => {
    const newProject = {
      id: uuidv4(),
      ...projectData,
      dateStarted: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      notes: [],
      activityLog: [{
        id: uuidv4(),
        action: 'Project Created',
        timestamp: new Date().toISOString(),
        details: `Project "${projectData.name}" was created`
      }],
      filesReferenced: [],
      spendEntries: [],
      spendAlertThreshold: null
    };

    setProjects(prev => [newProject, ...prev]);
    return newProject;
  };

  // Update project
  const updateProject = (projectId, updates) => {
    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        const updatedProject = {
          ...project,
          ...updates,
          lastUpdated: new Date().toISOString()
        };

        // Add activity log entry
        updatedProject.activityLog = [...project.activityLog, {
          id: uuidv4(),
          action: 'Project Updated',
          timestamp: new Date().toISOString(),
          details: `Project updated: ${Object.keys(updates).join(', ')}`
        }];

        return updatedProject;
      }
      return project;
    }));
  };

  // Add note to project
  const addNote = (projectId, noteText) => {
    const note = {
      id: uuidv4(),
      text: noteText,
      timestamp: new Date().toISOString()
    };

    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          notes: [...project.notes, note],
          lastUpdated: new Date().toISOString(),
          activityLog: [...project.activityLog, {
            id: uuidv4(),
            action: 'Note Added',
            timestamp: new Date().toISOString(),
            details: `Note added: ${noteText.substring(0, 50)}${noteText.length > 50 ? '...' : ''}`
          }]
        };
      }
      return project;
    }));
  };

  // Add spend entry to project
  const addSpendEntry = (projectId, spendData) => {
    const { model, inputTokens, outputTokens, note } = spendData;
    const pricing = settings?.pricing || {
      haiku: { input: 0.25, output: 1.25 },
      sonnet: { input: 3, output: 15 },
      opus: { input: 15, output: 75 }
    };

    const modelPricing = pricing[model.toLowerCase()] || pricing.sonnet;
    const cost = ((inputTokens / 1000000) * modelPricing.input) + ((outputTokens / 1000000) * modelPricing.output);

    const spendEntry = {
      id: uuidv4(),
      date: new Date().toISOString(),
      model,
      inputTokens: parseInt(inputTokens),
      outputTokens: parseInt(outputTokens),
      cost: parseFloat(cost.toFixed(4)),
      note: note || ''
    };

    setProjects(prev => prev.map(project => {
      if (project.id === projectId) {
        const updatedProject = {
          ...project,
          spendEntries: [...project.spendEntries, spendEntry],
          lastUpdated: new Date().toISOString(),
          activityLog: [...project.activityLog, {
            id: uuidv4(),
            action: 'Spend Entry Added',
            timestamp: new Date().toISOString(),
            details: `API spend recorded: $${cost.toFixed(4)} (${model})`
          }]
        };

        // Check alert threshold
        const totalSpend = updatedProject.spendEntries.reduce((sum, entry) => sum + entry.cost, 0);
        if (project.spendAlertThreshold && totalSpend > project.spendAlertThreshold) {
          // You could add a toast notification here
          console.warn(`Project "${project.name}" has exceeded spend threshold: $${totalSpend.toFixed(2)} > $${project.spendAlertThreshold}`);
        }

        return updatedProject;
      }
      return project;
    }));
  };

  // Get project by ID
  const getProject = (projectId) => {
    return projects.find(project => project.id === projectId);
  };

  // Filter and search projects
  const filterProjects = (status = 'all', searchTerm = '') => {
    let filtered = projects;

    if (status !== 'all') {
      const statusFilter = status === 'active' ? ['In Progress'] : [status];
      filtered = filtered.filter(project => statusFilter.includes(project.status));
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(project => 
        project.name.toLowerCase().includes(term) ||
        project.description?.toLowerCase().includes(term)
      );
    }

    return filtered.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));
  };

  // Calculate total spend across all projects
  const getTotalSpend = () => {
    return projects.reduce((total, project) => 
      total + project.spendEntries.reduce((sum, entry) => sum + entry.cost, 0), 0
    );
  };

  // Get spend for current month
  const getMonthlySpend = () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    return projects.reduce((total, project) => {
      const monthlyEntries = project.spendEntries.filter(entry => 
        new Date(entry.date) >= startOfMonth
      );
      return total + monthlyEntries.reduce((sum, entry) => sum + entry.cost, 0);
    }, 0);
  };

  const value = {
    projects,
    settings,
    setSettings,
    createProject,
    updateProject,
    addNote,
    addSpendEntry,
    getProject,
    filterProjects,
    getTotalSpend,
    getMonthlySpend
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}