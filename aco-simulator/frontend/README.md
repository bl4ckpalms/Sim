# ACO Simulator Frontend

A comprehensive React TypeScript application for Monte Carlo simulation of Accountable Care Organization (ACO) contract evaluation. This frontend provides an intuitive interface for healthcare organizations to model and compare different ACO contract types.

## Features

### 🏥 ACO Configuration
- **Enhanced ACO Form**: Complete configuration for ACO name, contract type, and county selection
- **Population Input Interface**: Interactive sliders for beneficiary category breakdown
- **Real-time validation** with healthcare-specific constraints

### 📊 Simulation Results
- **Results Dashboard**: Comprehensive visualization with Recharts
- **Financial Projections**: ROI, savings, and risk analysis
- **Quality Impact Metrics**: Quality scores and bonus eligibility
- **Monte Carlo Simulation**: 10,000+ iterations for statistical accuracy

### 🔍 Model Comparison
- **Side-by-side comparison** of ACO contract models
- **MSSP Basic E, MSSP Enhanced, REACH Professional, REACH Global**
- **Recommendation engine** based on population characteristics
- **Interactive selection** with detailed analysis

### 📄 Export Capabilities
- **PDF Export**: Professional reports with charts and data
- **CSV Export**: Raw data for further analysis
- **Print-friendly** layouts for stakeholder presentations

## Technology Stack

- **React 18+** with TypeScript in strict mode
- **Material-UI v5+** for healthcare-focused design
- **Recharts** for data visualization
- **Axios** for API communication
- **Responsive design** for desktop/tablet optimization

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Backend API running on http://localhost:8000

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

### Environment Configuration
Create `.env` file in frontend root:
```
REACT_APP_API_URL=http://localhost:8000
```

## Project Structure

```
aco-simulator/frontend/
├── public/
│   ├── index.html
│   ├── manifest.json
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── forms/
│   │   │   ├── EnhancedACOForm.tsx
│   │   │   └── PopulationInputInterface.tsx
│   │   └── charts/
│   │       ├── ResultsDashboard.tsx
│   │       └── ModelComparisonInterface.tsx
│   ├── pages/
│   │   └── Simulation/
│   │       └── SimulationPage.tsx
│   ├── services/
│   │   └── api/
│   │       └── simulationService.ts
│   ├── types/
│   │   └── aco/
│   │       └── index.ts
│   ├── utils/
│   │   └── pdfExport.ts
│   ├── theme.ts
│   ├── App.tsx
│   └── index.tsx
├── package.json
└── README.md
```

## Component Overview

### EnhancedACOForm
- **Purpose**: Primary ACO configuration form
- **Features**: Contract type selection, county FIPS lookup, validation
- **Props**: `onSubmit`, `initialData`, `loading`

### PopulationInputInterface
- **Purpose**: Interactive population breakdown
- **Features**: Sliders for beneficiary categories, real-time totals
- **Props**: `population`, `onChange`, `disabled`

### ResultsDashboard
- **Purpose**: Display simulation results
- **Features**: Charts, metrics, financial projections
- **Props**: `results`, `loading`

### ModelComparisonInterface
- **Purpose**: Compare ACO contract models
- **Features**: Side-by-side analysis, recommendations
- **Props**: `recommendations`, `onSelectModel`, `selectedModel`

## API Integration

The frontend connects to the FastAPI backend through the `simulationService`:
- **POST /api/simulations**: Create new simulation
- **GET /api/simulations/{id}**: Retrieve simulation results
- **GET /api/simulations**: List recent simulations

## Usage Guide

1. **Configure ACO**: Enter organization details and select contract type
2. **Population Details**: Adjust beneficiary categories with interactive sliders
3. **Run Simulation**: Execute Monte Carlo analysis with 10,000+ iterations
4. **View Results**: Analyze financial projections and quality metrics
5. **Compare Models**: Evaluate different ACO contract options
6. **Export Reports**: Generate PDF or CSV for stakeholder review

## Development

### Available Scripts
- `npm start` - Development server with hot reload
- `npm test` - Run test suite
- `npm run build` - Production build
- `npm run lint` - Code linting

### Type Safety
- Full TypeScript support with strict mode
- Comprehensive type definitions for ACO models
- API response validation

### Styling
- Material-UI theme with healthcare color palette
- Responsive design for desktop/tablet
- Accessibility compliance (WCAG 2.1)

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

## Deployment

### Build Commands
```bash
# Production build
npm run build

# Serve production build
serve -s build
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npx", "serve", "-s", "build"]
```

## Contributing

1. Follow TypeScript strict mode guidelines
2. Use Material-UI components for consistency
3. Add comprehensive tests for new features
4. Update documentation for API changes
5. Ensure accessibility compliance

## License

Healthcare-focused open source project for ACO contract evaluation.