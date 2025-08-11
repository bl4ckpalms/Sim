# ACO Contract Simulator

A comprehensive Monte Carlo simulation tool for evaluating Medicare Shared Savings Program (MSSP) and ACO REACH contract opportunities.

## Project Overview

This simulator helps healthcare practices make data-driven decisions about value-based care contracts by modeling financial outcomes using real CMS data and advanced statistical methods.

## Supported Models

### Medicare Shared Savings Program (MSSP)
- **BASIC Level E**: 50% shared savings, 30% shared losses
- **ENHANCED**: 75% shared savings, 40-75% shared losses

### ACO REACH Models
- **Professional**: 50% shared savings/losses with primary care capitation
- **Global**: 100% shared savings/losses with total care capitation

## Key Features

- **Monte Carlo Simulation**: 10,000+ iterations per scenario
- **Real CMS Data Integration**: Uses actual performance year data
- **Quality Performance Impact**: Models quality score effects on payments
- **Risk Analysis**: VaR calculations and probability distributions
- **Scenario Comparison**: Side-by-side contract evaluation

## Project Structure

```
aco-simulator/
├── backend/              # Python FastAPI server
│   ├── app/             # Main application code
│   ├── models/          # Data models and schemas
│   ├── services/        # Business logic and simulation engine
│   └── requirements.txt # Python dependencies
├── frontend/            # React web application
│   ├── src/            # Source code
│   ├── public/         # Static assets
│   └── package.json    # Node.js dependencies
├── data/               # Sample datasets and schemas
└── docs/               # Documentation
```

## Development Setup

### Backend (Python FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

## Data Sources

This simulator uses real Medicare data from:
- PY 2023 ACO Results PUF (453 ACOs)
- Advance Investment Payment Spend Plans
- County-level FFS expenditure data

## Technology Stack

**Backend:**
- Python 3.11+
- FastAPI for API framework
- Pandas/NumPy for data processing
- SciPy for statistical analysis
- Scikit-learn for predictive modeling

**Frontend:**
- React 18+ with TypeScript
- Material-UI for components
- Recharts for data visualization
- React Query for API state management

**Database:**
- PostgreSQL for production
- SQLite for development

## License

MIT License - See LICENSE file for details

## Contributing

Please read CONTRIBUTING.md for development guidelines and coding standards.
