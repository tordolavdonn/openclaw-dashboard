# OpenClaw Dashboard

A React-based dashboard for managing OpenClaw projects with spending analytics and activity tracking.

## Features

- Project management with status tracking
- Token spend analytics with cost calculations
- Activity logging and notes
- File references per project
- Global analytics with charts
- Dark theme design
- Password authentication
- Budget alerts and notifications

## Tech Stack

- React 18 + Vite 5
- Tailwind CSS for styling
- Recharts for data visualization
- React Router for navigation
- LocalStorage for data persistence

## Getting Started

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Data Models

### Project Object
- id, name, description, status
- dateStarted, lastUpdated
- notes, activityLog, filesReferenced
- spendEntries with token usage and costs

### Settings Object
- passwordHash, theme, monthlyBudget
- modelPricing configuration

All data is persisted in localStorage.