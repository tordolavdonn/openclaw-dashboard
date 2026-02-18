// localStorage helper functions

const STORAGE_KEYS = {
  PROJECTS: 'openclaw_projects',
  SETTINGS: 'openclaw_settings'
}

// Generate unique ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

// Project storage functions
export const getProjects = () => {
  try {
    const projects = localStorage.getItem(STORAGE_KEYS.PROJECTS)
    return projects ? JSON.parse(projects) : []
  } catch (error) {
    console.error('Error loading projects:', error)
    return []
  }
}

export const saveProjects = (projects) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects))
    return true
  } catch (error) {
    console.error('Error saving projects:', error)
    return false
  }
}

export const getProject = (id) => {
  const projects = getProjects()
  return projects.find(project => project.id === id)
}

export const updateProject = (id, updates) => {
  const projects = getProjects()
  const index = projects.findIndex(project => project.id === id)
  
  if (index !== -1) {
    projects[index] = { ...projects[index], ...updates, lastUpdated: new Date().toISOString() }
    saveProjects(projects)
    return projects[index]
  }
  return null
}

export const deleteProject = (id) => {
  const projects = getProjects()
  const filtered = projects.filter(project => project.id !== id)
  return saveProjects(filtered)
}

// Settings storage functions
export const getSettings = () => {
  try {
    const settings = localStorage.getItem(STORAGE_KEYS.SETTINGS)
    return settings ? JSON.parse(settings) : {
      passwordHash: null,
      theme: 'dark',
      monthlyBudget: 100,
      modelPricing: {
        'Haiku': { input: 0.25, output: 1.25 },
        'Sonnet': { input: 3.00, output: 15.00 },
        'Opus': { input: 15.00, output: 75.00 }
      }
    }
  } catch (error) {
    console.error('Error loading settings:', error)
    return {
      passwordHash: null,
      theme: 'dark',
      monthlyBudget: 100,
      modelPricing: {
        'Haiku': { input: 0.25, output: 1.25 },
        'Sonnet': { input: 3.00, output: 15.00 },
        'Opus': { input: 15.00, output: 75.00 }
      }
    }
  }
}

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
    return true
  } catch (error) {
    console.error('Error saving settings:', error)
    return false
  }
}

// Export/Import functions
export const exportData = () => {
  return {
    projects: getProjects(),
    settings: getSettings(),
    exportDate: new Date().toISOString(),
    version: '1.0'
  }
}

export const importData = (data) => {
  try {
    if (data.projects && Array.isArray(data.projects)) {
      saveProjects(data.projects)
    }
    if (data.settings && typeof data.settings === 'object') {
      saveSettings(data.settings)
    }
    return true
  } catch (error) {
    console.error('Error importing data:', error)
    return false
  }
}