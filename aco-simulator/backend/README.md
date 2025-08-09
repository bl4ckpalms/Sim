# ACO Contract Simulator - Backend

## Overview
This backend provides a comprehensive Monte Carlo simulation engine for ACO (Accountable Care Organization) contracts, supporting both MSSP (Medicare Shared Savings Program) and ACO REACH programs.

## Architecture
- **Framework**: FastAPI with Python 3.8+
- **Simulation Engine**: Monte Carlo with 10,000+ iterations
- **Risk Adjustment**: CMS HCC (Hierarchical Condition Categories)
- **Quality Scoring**: CMS quality measures with health equity adjustments
- **Financial Calculator**: Shared savings/loss calculations by contract type

## Core Components

### 1. Monte Carlo Simulation Engine (`simulation_engine.py`)
- **ACOSimulationEngine**: Main simulation class
- **Monte Carlo iterations**: Configurable (1,000 - 100,000)
- **Risk metrics**: Value at Risk (VaR), Conditional VaR
- **Summary statistics**: Mean, median, percentiles, probability distributions

### 2. Risk Adjustment Engine (`risk_adjustment.py`)
- **HCC Risk Scores**: CMS hierarchical condition categories
- **Demographic adjustments**: Age, sex, eligibility categories
- **Disease burden**: ICD-10 diagnosis mapping
- **Normalization factors**: CMS model year adjustments

### 3. Quality Scoring Engine (`quality_scoring.py`)
- **CMS Quality Measures**: Patient experience, care coordination, safety
- **Health Equity Adjustments**: Dual eligible, disability, ESRD, rural
- **Performance tiers**: Exceptional, high, acceptable, needs improvement, poor
- **Contract-specific adjustments**: MSSP vs ACO REACH scoring

### 4. Financial Calculator (`financial_calculator.py`)
- **Shared Savings Calculations**: MSSP Basic/E, Enhanced, ACO REACH
- **Quality Adjustments**: Performance-based sharing rates
- **Risk Corridors**: Minimum savings/loss thresholds
- **Multi-year Projections**: Trend analysis and efficiency improvements

### 5. Data Processor (`data_processor.py`)
- **Synthetic Population Generation**: CMS-based distributions
- **Benchmark Calculations**: County-level FFS expenditures
- **CMS Data Ingestion**: CSV/JSON format support
- **Regional Adjustments**: Geographic benchmark variations

## API Endpoints

### Core Endpoints
- `POST /api/simulate` - Run Monte Carlo simulation
- `GET /api/benchmarks` - Get CMS benchmark data
- `POST /api/upload` - Upload CMS data files
- `GET /api/validate` - Validate all models

### Example Usage

#### Run Simulation
```bash
curl -X POST "http://localhost:8000/api/simulate" \
  -H "Content-Type: application/json" \
  -d '{
    "aco_name": "Sample ACO",
    "contract_type": "mssp_enhanced",
    "simulation_years": 3,
    "monte_carlo_iterations": 10000,
    "population": {
      "total_beneficiaries": 8500,
      "aged_dual": 2500,
      "aged_non_dual": 4500,
      "disabled": 1200,
      "esrd": 300,
      "average_risk_score": 1.15
    },
    "benchmark": {
      "historical_benchmark": 11500,
      "updated_benchmark": 11750,
      "regional_adjustment": 0.025,
      "national_trend": 0.035
    },
    "quality_score": {
      "total_score": 85.5,
      "meets_quality_standard": true,
      "quality_bonus_eligible": true
    }
  }'
```

#### Get Benchmark Data
```bash
curl "http://localhost:8000/api/benchmarks?county_fips=01001&contract_type=mssp_enhanced"
```

## Installation & Setup

1. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run Tests**
   ```bash
   python test_simulation.py
   ```

3. **Start Server**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

4. **Access Documentation**
   - Swagger UI: http://localhost:8000/docs
   - ReDoc: http://localhost:8000/redoc

## Configuration

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `CMS_DATA_PATH`: Path to CMS benchmark data
- `MODEL_YEAR`: CMS model year (default: 2024)

### Simulation Parameters
- `iterations`: Monte Carlo iterations (1000-100000)
- `confidence_level`: Statistical confidence (0.90-0.99)
- `random_seed`: Reproducible results

## Validation

All models include validation against known CMS benchmarks:
- Risk adjustment: HCC score validation
- Quality scoring: Performance tier validation
- Financial calculations: Shared savings validation
- Data processing: Population distribution validation

## Performance

- **Simulation Speed**: ~1000 iterations/second for 10,000 beneficiaries
- **Memory Usage**: ~50MB for 10,000 iterations
- **Scalability**: Linear scaling with population size

## Next Steps

1. **Database Integration**: PostgreSQL for persistent storage
2. **CMS Data Pipeline**: Automated data ingestion
3. **Advanced Analytics**: Machine learning risk models
4. **Real-time Updates**: Streaming simulation results
5. **Performance Optimization**: Parallel processing support