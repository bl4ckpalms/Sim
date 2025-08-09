# ACO Simulator Database Setup Guide

## Overview

This guide provides comprehensive instructions for setting up and managing the PostgreSQL database for the ACO Simulator backend. The database stores ACO simulation parameters, results, CMS benchmark data, and configuration settings.

## Database Architecture

### Core Tables

1. **aco_simulations** - Stores ACO simulation parameters and metadata
2. **simulation_results** - Stores detailed Monte Carlo simulation results
3. **cms_benchmarks** - Stores CMS benchmark data by county and contract type
4. **configurations** - Stores application configuration and settings
5. **simulation_logs** - Stores simulation execution logs for debugging and auditing

### Technology Stack

- **Database Engine**: PostgreSQL 15+ (production) / SQLite (development)
- **ORM**: SQLAlchemy 2.0+ with async support
- **Migrations**: Alembic for database schema management
- **Connection Pooling**: SQLAlchemy connection pooling

## Quick Start

### 1. Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your database configuration
# For development, SQLite is configured by default
```

### 2. Database Initialization

```bash
# Install dependencies
pip install -r requirements.txt

# Initialize database
python -c "from app.database import init_db; init_db()"
```

### 3. Create Initial Migration (Optional)

```bash
# Generate initial migration
alembic revision --autogenerate -m "Initial database schema"

# Apply migration
alembic upgrade head
```

## Database Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://aco_user:aco_password@localhost:5432/aco_simulator` |
| `ENVIRONMENT` | Environment mode | `development` |
| `SQLALCHEMY_ECHO` | Enable SQL query logging | `false` |

### PostgreSQL Setup (Production)

```sql
-- Create database
CREATE DATABASE aco_simulator;

-- Create user
CREATE USER aco_user WITH PASSWORD 'aco_password';

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE aco_simulator TO aco_user;
```

## Database Schema

### ACOSimulation Table

Stores ACO simulation parameters and metadata:

```sql
CREATE TABLE aco_simulations (
    id SERIAL PRIMARY KEY,
    aco_name VARCHAR(255) NOT NULL,
    contract_type VARCHAR(50) NOT NULL,
    assignment_type VARCHAR(20) DEFAULT 'retrospective',
    simulation_years INTEGER DEFAULT 1,
    monte_carlo_iterations INTEGER DEFAULT 10000,
    minimum_savings_rate FLOAT DEFAULT 0.02,
    maximum_sharing_rate FLOAT DEFAULT 0.50,
    loss_sharing_rate FLOAT,
    total_beneficiaries INTEGER NOT NULL,
    aged_dual INTEGER DEFAULT 0,
    aged_non_dual INTEGER DEFAULT 0,
    disabled INTEGER DEFAULT 0,
    esrd INTEGER DEFAULT 0,
    average_risk_score FLOAT DEFAULT 1.0,
    historical_benchmark FLOAT NOT NULL,
    updated_benchmark FLOAT NOT NULL,
    regional_adjustment FLOAT DEFAULT 0.0,
    national_trend FLOAT NOT NULL,
    quality_score FLOAT NOT NULL,
    meets_quality_standard BOOLEAN DEFAULT FALSE,
    quality_bonus_eligible BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) DEFAULT 'pending'
);
```

### SimulationResult Table

Stores detailed simulation results:

```sql
CREATE TABLE simulation_results (
    id SERIAL PRIMARY KEY,
    simulation_id INTEGER REFERENCES aco_simulations(id) ON DELETE CASCADE,
    mean_shared_savings FLOAT,
    median_shared_savings FLOAT,
    std_shared_savings FLOAT,
    p5_shared_savings FLOAT,
    p95_shared_savings FLOAT,
    probability_of_savings FLOAT,
    expected_shared_savings FLOAT,
    value_at_risk_95 FLOAT,
    value_at_risk_99 FLOAT,
    detailed_results JSONB,
    summary_statistics JSONB,
    risk_metrics JSONB,
    processing_time_ms FLOAT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### CMSBenchmark Table

Stores CMS benchmark data:

```sql
CREATE TABLE cms_benchmarks (
    id SERIAL PRIMARY KEY,
    county_fips VARCHAR(5) NOT NULL,
    county_name VARCHAR(100) NOT NULL,
    state VARCHAR(2) NOT NULL,
    contract_type VARCHAR(50) NOT NULL,
    historical_benchmark FLOAT NOT NULL,
    updated_benchmark FLOAT NOT NULL,
    regional_adjustment FLOAT DEFAULT 0.0,
    national_trend FLOAT NOT NULL,
    total_beneficiaries INTEGER NOT NULL,
    average_risk_score FLOAT DEFAULT 1.0,
    performance_year INTEGER NOT NULL,
    data_version VARCHAR(20) DEFAULT 'latest',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE
);
```

## API Endpoints

### Simulation Management

- `POST /api/simulate` - Create and run new simulation
- `GET /api/simulations` - List all simulations
- `GET /api/simulations/{id}` - Get specific simulation
- `GET /api/results/{id}` - Get simulation results
- `GET /api/simulations/{id}/logs` - Get simulation logs

### Data Management

- `GET /api/benchmarks` - Get CMS benchmark data
- `POST /api/upload` - Upload CMS data files
- `GET /api/health` - Health check with database status

## Usage Examples

### Creating a Simulation

```python
from app.services.database_service import DatabaseService
from app.models.aco_models import ACOSimulationRequest

# Create database service
db_service = DatabaseService(db_session)

# Create simulation request
request = ACOSimulationRequest(
    aco_name="Example Healthcare ACO",
    contract_type="mssp_enhanced",
    population={
        "total_beneficiaries": 10000,
        "aged_dual": 2500,
        "aged_non_dual": 5000,
        "disabled": 2000,
        "esrd": 500,
        "average_risk_score": 1.15
    },
    benchmark={
        "historical_benchmark": 11500.0,
        "updated_benchmark": 11750.0,
        "regional_adjustment": 0.025,
        "national_trend": 0.035
    },
    quality_score={
        "total_score": 85.5,
        "meets_quality_standard": True,
        "quality_bonus_eligible": True
    }
)

# Store simulation
simulation = db_service.create_simulation(request)
print(f"Created simulation: {simulation.id}")
```

### Retrieving Results

```python
# Get simulation results
results = db_service.get_simulation_result(simulation.id)
if results:
    print(f"Mean shared savings: ${results.mean_shared_savings:,.2f}")
    print(f"Probability of savings: {results.probability_of_savings:.1%}")
```

## Migration Management

### Creating Migrations

```bash
# After making schema changes
alembic revision --autogenerate -m "Description of changes"

# Apply migrations
alembic upgrade head

# Downgrade migrations
alembic downgrade -1
```

### Database Reset

```bash
# Drop all tables
python -c "from app.database import drop_db; drop_db()"

# Recreate tables
python -c "from app.database import init_db; init_db()"
```

## Performance Optimization

### Indexes

The following indexes are created for optimal query performance:

- `aco_simulations.aco_name` - For searching by ACO name
- `aco_simulations.contract_type` - For filtering by contract type
- `aco_simulations.created_at` - For sorting by creation date
- `simulation_results.simulation_id` - For joining with simulations
- `cms_benchmarks.county_fips` - For county-based lookups
- `cms_benchmarks.contract_type` - For contract type filtering

### Connection Pooling

The database uses SQLAlchemy's connection pooling with the following settings:

- **Pool size**: 10 connections
- **Max overflow**: 20 connections
- **Pool recycle**: 3600 seconds
- **Pool pre-ping**: Enabled for connection health checks

## Backup and Recovery

### PostgreSQL Backup

```bash
# Create backup
pg_dump -U aco_user -h localhost aco_simulator > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
psql -U aco_user -h localhost aco_simulator < backup_file.sql
```

### SQLite Backup (Development)

```bash
# Simple file copy
cp aco_simulator.db aco_simulator_backup_$(date +%Y%m%d_%H%M%S).db
```

## Troubleshooting

### Common Issues

1. **Connection Errors**
   - Check PostgreSQL service is running
   - Verify database credentials in .env
   - Ensure database exists

2. **Migration Errors**
   - Run `alembic upgrade head` to apply pending migrations
   - Check for conflicting schema changes

3. **Performance Issues**
   - Monitor query performance with SQLALCHEMY_ECHO=true
   - Check database indexes are properly created

### Debug Commands

```bash
# Check database connectivity
python -c "from app.database import engine; print(engine.connect())"

# List all tables
python -c "from app.database import engine; from sqlalchemy import inspect; print(inspect(engine).get_table_names())"

# Check table structure
python -c "from app.models.database_models import ACOSimulation; print(ACOSimulation.__table__.columns.keys())"
```

## Security Considerations

- **Connection Security**: Use SSL/TLS for production connections
- **Credential Management**: Store credentials in environment variables
- **Access Control**: Implement role-based access control
- **Data Encryption**: Enable encryption at rest for sensitive data
- **Audit Logging**: Log all database access for compliance

## Next Steps

1. **Production Deployment**: Configure PostgreSQL with proper security settings
2. **Monitoring**: Set up database monitoring and alerting
3. **Scaling**: Configure read replicas for high-traffic scenarios
4. **Optimization**: Implement query optimization based on usage patterns