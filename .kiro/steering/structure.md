# Project Structure & Organization

## Repository Layout

This repository contains multiple related projects for ACO (Accountable Care Organization) simulation and healthcare value-based care modeling.

```
/
├── .kiro/                          # Kiro AI assistant configuration
│   └── steering/                   # AI guidance documents
├── aco/                           # Core simulation engine (TypeScript)
│   ├── simulationEngine.ts       # Main ACO simulation logic
│   ├── dataProcessor.ts          # CMS data processing utilities
│   └── testData.ts               # Test data and validation
├── aco-simulator/                 # Full-stack web application
│   ├── backend/                   # Python FastAPI server
│   │   ├── app/                   # Main application code
│   │   └── requirements.txt       # Python dependencies
│   ├── frontend/                  # React web application
│   ├── data/                      # Sample datasets and schemas
│   ├── docs/                      # Documentation
│   └── README.md                  # Web app documentation
├── aco-simulator.tsx              # React Native mobile interface
├── _layout.tsx                    # Mobile app layout configuration
├── Performance Year Financial and Quality Results/ # CMS data archives
├── Advance Investment Payment Spend Plan/          # AIP data archives
└── Documentation files            # Project guides and references
    ├── ACO_SIMULATOR_README.md    # Comprehensive project documentation
    ├── vbc_simulator_guide.md     # Development guide
    ├── TODO.md                    # Development status
    └── CLAUDE.md                  # AI assistant context
```

## Core Components

### Mobile Application (Primary Interface)
- **Entry Point**: `aco-simulator.tsx` - Main React Native interface
- **Layout**: `_layout.tsx` - Tab navigation and app structure
- **Styling**: Retro-futuristic design system with dark theme

### Simulation Engine (`/aco/`)
- **Core Logic**: `simulationEngine.ts` - ACOSimulationEngine class with comprehensive modeling
- **Data Processing**: `dataProcessor.ts` - CMS data parsing and analysis utilities
- **Test Support**: `testData.ts` - Validation data and test scenarios

### Web Application (`/aco-simulator/`)
- **Backend**: Python FastAPI with healthcare-specific data models
- **Frontend**: React TypeScript with Material-UI components
- **Architecture**: Microservices approach with separate frontend/backend

## File Naming Conventions

### TypeScript Files
- Use camelCase for file names: `simulationEngine.ts`, `dataProcessor.ts`
- Interface files use descriptive names: `index.ts` for type definitions
- React components use PascalCase: `AcoSimulator.tsx`

### Data Files
- CMS data files maintain original naming conventions
- CSV files use descriptive names with underscores: `record-layout-aco-ssp-bene.xlsx`
- Documentation uses UPPERCASE for prominence: `README.md`, `TODO.md`

## Directory Organization Principles

### Separation of Concerns
- **Core Logic** (`/aco/`): Pure TypeScript business logic, no UI dependencies
- **Mobile UI** (root level): React Native interface files
- **Web Application** (`/aco-simulator/`): Complete full-stack application
- **Data** (various directories): CMS datasets and reference materials

### Shared Resources
- Type definitions in `/types/aco/index.ts` (referenced but not present in current structure)
- Utility functions can be shared between mobile and web applications
- Common styling patterns and design system elements

## Import Patterns

### Mobile Application
```typescript
// Core simulation engine
import { acoSimulator } from '@/utils/aco/simulationEngine';
import { processPerformanceData } from '@/utils/aco/dataProcessor';

// Type definitions
import { ACOConfig, SimulationResults } from '@/types/aco';
```

### Web Application
```python
# Backend imports
from app.models.aco import ACOConfig, SimulationResults
from app.services.simulation import ACOSimulationService
```

## Data Flow Architecture

### Input Sources
1. **User Configuration**: ACO parameters via mobile/web interface
2. **CMS Data**: Historical performance data from PUF files
3. **Market Data**: Economic factors and regional adjustments

### Processing Pipeline
1. **Validation**: Input sanitization and business rule validation
2. **Simulation**: Monte Carlo modeling with 10,000+ iterations
3. **Analysis**: Statistical analysis and benchmarking
4. **Presentation**: Formatted results with recommendations

### Output Formats
- **Mobile**: Native React Native components with charts
- **Web**: Material-UI components with Recharts visualizations
- **Data**: JSON/CSV exports for further analysis

## Development Workflow

### Adding New Features
1. **Core Logic**: Implement in `/aco/simulationEngine.ts`
2. **Types**: Update interfaces in type definition files
3. **UI**: Add interface elements in mobile or web applications
4. **Testing**: Add test cases and validation data
5. **Documentation**: Update relevant README and guide files

### Data Integration
1. **Source Files**: Place in appropriate data directories
2. **Processing**: Add parsing logic to `dataProcessor.ts`
3. **Validation**: Include sample data in test files
4. **Integration**: Connect to simulation engine workflows