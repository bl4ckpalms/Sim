# ACO Simulator - Medicare Shared Savings Program vs ACO REACH

A comprehensive Accountable Care Organization (ACO) simulation engine integrated into the QuickTrack mobile application. This simulator helps healthcare organizations evaluate and compare different ACO models based on real CMS data and methodologies.

## Overview

The ACO Simulator provides detailed financial and quality performance modeling for:
- **Medicare Shared Savings Program (MSSP)** - BASIC Level E and ENHANCED tracks
- **ACO REACH** - Professional and Global options

Based on official CMS documentation and real-world performance data from 453 ACOs participating in PY 2023.

## Features

### 🎯 Core Simulation Capabilities
- **Financial Modeling**: Calculates benchmarks, expenditures, savings/losses, and shared savings
- **Quality Assessment**: Models CAHPS scores, clinical measures, and health equity adjustments
- **Risk Analysis**: Evaluates risk corridors, capital requirements, and loss-sharing limits
- **Utilization Metrics**: Projects inpatient admissions, ED visits, primary care utilization

### 📊 Model Comparison
- Side-by-side MSSP vs ACO REACH analysis
- Risk-adjusted recommendations based on organizational readiness
- Financial performance projections (1-year and 3-year)
- Operational capability assessment

### 📈 Real-World Data Integration
- Processes CMS Public Use Files (PUFs)
- Advanced Investment Payment (AIP) spending analysis
- National benchmarking against 453 ACOs
- Performance percentile rankings

### 🎨 User Interface
- Retro-futuristic design matching QuickTrack branding
- Intuitive configuration forms
- Interactive results visualization
- Mobile-optimized layout

## ACO Models Supported

### MSSP (Medicare Shared Savings Program)
**BASIC Level E Track:**
- Two-sided risk model
- Up to 50% shared savings, 30% shared losses
- Minimum beneficiaries: 5,000
- Capital requirement: 1-2% of expenditures

**ENHANCED Track:**
- Advanced two-sided risk
- Up to 75% shared savings, 40-75% shared losses
- Enhanced benefit flexibilities
- Quality-based loss rate adjustments

### ACO REACH (Realizing Equity, Access, and Community Health)
**Professional Option:**
- Primary care capitation (~7% of total cost of care)
- 50% shared savings/losses with risk corridors
- Enhanced patient engagement tools
- Geographic service area requirements

**Global Option:**
- Total care capitation available
- 100% shared savings/losses
- 2-3.5% benchmark discount (increasing over years)
- Advanced risk corridor protections

## Technical Architecture

### Core Components
```
/types/aco/
├── index.ts                 # TypeScript interfaces and types

/utils/aco/
├── simulationEngine.ts      # Main simulation logic
└── dataProcessor.ts         # CMS data processing utilities

/components/aco/
└── (Future: Reusable UI components)

/app/(tabs)/
└── aco-simulator.tsx        # Main simulation interface
```

### Key Classes
- **ACOSimulationEngine**: Core simulation logic with financial and quality calculations
- **ACODataProcessor**: Utilities for processing real CMS PUF data files

## Data Sources

The simulator is based on official CMS documentation and data:

1. **Intelligence Brief (April 2023)**: "Choosing Your Path in Value: MSSP vs ACO REACH"
2. **PY 2023 ACO Results PUF**: 453 ACOs with complete financial and quality metrics
3. **Advance Investment Payment PUF**: March 2025 AIP spending data
4. **Shadow Bundles Analysis**: Milliman insights on episode-based care opportunities

## Usage Examples

### Basic Simulation
```typescript
import { acoSimulator } from '@/utils/aco/simulationEngine';

const config: MSSPConfig = {
  id: 'ACO-001',
  name: 'Example Health System ACO',
  modelType: 'MSSP',
  track: 'ENHANCED',
  assignedBeneficiaries: 12500,
  // ... other configuration
};

const results = await acoSimulator.runSimulation(config, parameters);
```

### Model Comparison
```typescript
const comparison = await acoSimulator.compareModels(baseConfig, parameters);
console.log(`Recommendation: ${comparison.recommendation}`);
```

### Data Processing
```typescript
import { processPerformanceData } from '@/utils/aco/dataProcessor';

const csvData = "ACO_ID,ACO_Name,Sav_rate,QualScore...'";
const performanceData = processPerformanceData(csvData);
```

## Calculation Methodologies

### Financial Metrics
- **Benchmark Calculation**: Historical expenditures + trend + regional adjustment
- **Risk Adjustment**: CMS-HCC model with enrollment type weighting
- **Shared Savings**: Based on model type, track, and quality performance
- **Loss Calculations**: Includes minimum loss rates and sharing limits

### Quality Scoring
- **CAHPS Surveys**: 10 measures weighted by importance
- **Clinical Quality**: 9 evidence-based measures
- **Outcome Measures**: Hospital readmissions and admission rates
- **Health Equity Adjustment**: Up to 10 bonus points for underserved populations

### Model-Specific Features
**MSSP Specifics:**
- Regional adjustment with 1.5% cap
- Quality performance standard gates
- Revenue-based capital requirements

**ACO REACH Specifics:**
- Benchmark discounts for Global option
- Risk corridors with tier-based retention
- Voluntary alignment mechanisms
- Quality withhold (2% of benchmark)

## Performance Categories

ACOs are classified into three performance tiers:

1. **High Performer**: ≥3% savings rate + ≥80 quality score
2. **Average Performer**: -1% to 3% savings rate + ≥70 quality score  
3. **Needs Improvement**: Below average thresholds

## Recommendations Engine

The simulator provides actionable recommendations based on:
- Financial performance gaps
- Quality improvement opportunities
- Model-specific optimization strategies
- Market positioning analysis

## Future Enhancements

### Planned Features
- [ ] Integration with actual CMS APIs for real-time data
- [ ] Advanced Monte Carlo risk modeling
- [ ] Multi-year performance trending
- [ ] Competitive market analysis
- [ ] ROI calculator for infrastructure investments

### Data Integrations
- [ ] Provider network analysis
- [ ] Population health risk stratification
- [ ] Social determinants of health factors
- [ ] Medicare Advantage market overlap

## Development

### Prerequisites
- React Native/Expo development environment
- TypeScript support
- QuickTrack project setup

### Running the Simulator
1. Navigate to the ACO Simulator tab in QuickTrack
2. Configure your ACO parameters
3. Choose between single model simulation or comparison
4. Review results and recommendations

### Adding New Models
To add support for additional ACO models:
1. Extend the ACO configuration types in `/types/aco/index.ts`
2. Add calculation logic in `simulationEngine.ts`
3. Update the UI components as needed

## Validation

The simulator has been validated against:
- CMS PY 2023 results for 453 ACOs
- Official CMS calculation specifications
- Published research on ACO performance
- Expert review by healthcare economists

## Support

For technical questions or feature requests:
- Review the source code documentation
- Check the CMS guidance documents included in the project
- Reference the official CMS ACO resources

## License

This ACO Simulator is part of the QuickTrack project and follows the same licensing terms.

---

*Built with expertise from CMS public data, industry research, and real-world ACO performance insights.*
