# Technology Stack & Development Guidelines

## Architecture Overview

This is a full-stack web application for ACO simulation and healthcare value-based care modeling, built with a modern Python backend and React frontend.

## Tech Stack

### Backend (Python FastAPI)
- **Framework**: FastAPI for high-performance API development with automatic OpenAPI documentation
- **Language**: Python 3.11+ with security patches
- **Database**: PostgreSQL 15+ (production) with encryption at rest, SQLite (development only)
- **Authentication**: CMS-compliant identity verification system supporting:
  - Identity Assurance Level 2 (IAL2) verification (e.g., mobile driver's licenses)
  - Authenticator Assurance Level 2 (AAL2) authentication (e.g., passkeys, FIDO2)
  - Integration with CMS-approved identity verification services
  - OAuth 2.0/OpenID Connect for interoperability with Medicare systems
- **Security**: 
  - Helmet.py for security headers
  - Rate limiting with slowapi
  - Input validation with Pydantic v2
  - SQL injection prevention with SQLAlchemy ORM
  - CORS configuration for production domains only
- **Data Processing**: Pandas, NumPy, SciPy for statistical analysis
- **Machine Learning**: Scikit-learn for predictive modeling
- **FHIR Compliance**: 
  - FHIR R4 (v4.0.1) server implementation with fhir.resources library
  - SMART on FHIR authorization framework
  - HL7 FHIR validation and conformance testing
- **TEFCA Framework**: 
  - Qualified Health Information Network (QHIN) integration capabilities
  - Common Agreement compliance for trusted data exchange
  - Patient matching and identity resolution services
- **Interoperability Standards**:
  - HL7 FHIR R4 resource modeling
  - US Core Implementation Guide compliance
  - USCDI (United States Core Data for Interoperability) support
- **Logging**: Structured logging with audit trails for healthcare compliance and TEFCA requirements
- **Deployment**: Docker containers with security scanning and FHIR validation

### Frontend (React Web Application)
- **Framework**: React 18+ with TypeScript (strict mode)
- **Build Tool**: Vite for faster development and optimized production builds
- **UI Framework**: Material-UI (MUI) v5+ for accessible, professional components
- **Visualization**: Recharts for interactive charts (healthcare data visualization)
- **State Management**: 
  - React Query (TanStack Query) for server state management
  - Zustand for client state (lightweight, secure)
- **Security**:
  - Content Security Policy (CSP) headers
  - XSS protection with DOMPurify for any user-generated content
  - Secure cookie handling for authentication
  - Environment variable management for API endpoints
- **Accessibility**: WCAG 2.1 AA compliance for healthcare accessibility requirements
- **Testing**: Jest + React Testing Library for comprehensive testing

## Code Organization Patterns

### TypeScript Interfaces
- Comprehensive type definitions in `/types/aco/index.ts`
- Strict typing for all ACO configurations, simulation results, and data structures
- Use union types for model-specific configurations (MSSP vs ACO REACH)

### Simulation Engine Architecture
- Core logic in `/utils/aco/simulationEngine.ts` as singleton class
- Separate methods for each calculation phase (financial, quality, utilization)
- Model-specific calculations isolated in dedicated methods
- Async/await pattern for simulation execution

### Data Processing
- Utility functions in `/utils/aco/dataProcessor.ts`
- Static methods for CSV parsing and data transformation
- Separate interfaces for different data sources (AIP, Performance, etc.)

### FHIR R4 API Design Patterns
- **Resource-Based Endpoints**: All APIs follow FHIR RESTful patterns
  - `GET /fhir/Patient/{id}` - Individual patient resources
  - `GET /fhir/Organization/{id}` - ACO organization details
  - `POST /fhir/MeasureReport` - Quality measure submissions
  - `GET /fhir/ExplanationOfBenefit` - Claims and payment data
- **FHIR Bundle Operations**: Complex transactions using Bundle resources
- **Search Parameters**: FHIR-compliant search with _include, _revinclude, _sort
- **Capability Statement**: Auto-generated FHIR server capabilities at `/fhir/metadata`
- **FHIR Validation**: All resources validated against FHIR R4 schemas and US Core profiles

### TEFCA Compliance Patterns
- **Patient Matching**: Implement TEFCA patient matching algorithms
- **Minimum Necessary**: Data filtering based on purpose of use and user role
- **Audit Logging**: TEFCA-compliant audit logs for all data exchanges
- **Trust Framework**: Integration with QHIN trust verification processes

## Development Commands

### Backend Development
```bash
# Setup secure Python environment
cd aco-simulator/backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt

# Environment setup
cp .env.example .env  # Configure secure environment variables

# FHIR validation setup
fhir-validator --help  # Verify FHIR validator installation
python -c "from fhir.resources import Patient; print('FHIR resources loaded')"

# Start development server (localhost only for security)
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Run security and FHIR compliance tests
pytest tests/
pytest tests/test_fhir_compliance.py  # FHIR R4 validation tests
pytest tests/test_tefca_compliance.py # TEFCA framework tests
bandit -r app/  # Security vulnerability scanner
safety check    # Check for known security vulnerabilities

# FHIR conformance testing
python scripts/validate_fhir_conformance.py

# Database migrations with security checks
alembic upgrade head
```

### Frontend Development
```bash
# Setup and start frontend
cd aco-simulator/frontend
npm install --audit  # Check for security vulnerabilities
npm audit fix        # Fix any security issues

# Start development server
npm run dev  # Using Vite

# Build for production with security optimizations
npm run build
npm run preview  # Test production build locally

# Security and quality checks
npm run test         # Unit tests
npm run test:e2e     # End-to-end tests
npm run type-check   # TypeScript validation
npm run lint         # ESLint security rules
npm audit            # Security audit
```

## Code Style Guidelines

### TypeScript Standards
- Use strict TypeScript configuration
- Prefer interfaces over types for object shapes
- Use const assertions for literal types
- Implement proper error handling with try/catch blocks

### React Web Patterns
- Functional components with hooks
- Material-UI component composition and theming
- Responsive design for desktop and tablet interfaces
- Proper loading states and error handling with user feedback

### Healthcare Data Handling
- Always validate numeric inputs for beneficiary counts and financial data
- Use proper currency formatting with Intl.NumberFormat
- Implement percentage formatting with consistent decimal places
- Handle edge cases for zero or negative values

### Performance & Security Considerations
- **Computation Security**: Memoize expensive calculations while preventing timing attacks
- **Secure Loading States**: Use proper loading indicators without exposing sensitive system information
- **React Optimization**: useMemo and useCallback with security-conscious implementations
- **Error Handling**: Implement proper error boundaries that don't leak sensitive information
- **Data Loading**: Lazy load large datasets with proper access controls
- **Caching Strategy**: Use React Query with secure cache invalidation policies
- **Memory Management**: Prevent memory leaks that could expose sensitive data
- **Network Security**: Implement request/response interceptors for security headers

## Testing Strategy

### Unit Testing
- Test simulation engine calculations against known CMS formulas
- Validate data processing utilities with sample CSV data
- Test TypeScript interfaces and type safety

### Integration Testing
- End-to-end simulation workflows
- API integration between frontend and backend
- Data validation and error handling

## Security & Compliance

### CMS Patient-Facing App Requirements
- **CMS App Criteria Compliance**: Meet all CMS requirements for highlighted/promoted apps
- **Identity Verification**: IAL2-compliant identity verification using CMS-approved services
- **Strong Authentication**: AAL2-compliant authentication (passkeys, FIDO2, biometrics)
- **Medicare Connectivity**: Integration with Medicare.gov for beneficiary communications
- **CMS Review Participation**: 
  - Disclosure of data sources and terms/agreements
  - Complete CMS security checklist
  - Participate in CMS discovery experience (app store interface)
- **Trial Access**: Provide trial access for Medicare patients if app charges fees
- **HIPAA Compliance**: Full HIPAA Rules compliance when operating as covered entity/business associate
- **Data Classification**: All CMS data treated as sensitive, implement appropriate access controls
- **Encryption**: 
  - TLS 1.3 for all data in transit
  - AES-256 encryption for data at rest
  - Encrypted database connections
- **CMS Patient-Facing App Authentication**:
  - **IAL2 Identity Verification**: Support for CMS-approved identity verification services
  - **AAL2 Authentication**: Implement passkeys (FIDO2/WebAuthn) and other strong authenticators
  - **Digital Credentials**: Generate and manage digital credentials for health record access
  - **Medicare Integration**: Connect with Medicare.gov for beneficiary notifications (EOBs, fraud alerts)
  - **Intermediary PHR Support**: Integration capability with personal health record applications
  - **Role-based Access Control (RBAC)**: Granular permissions for different user types
  - **Session Management**: Secure token handling with appropriate expiration policies

### Security Implementation
- **Input Validation**: Comprehensive validation on both frontend and backend
- **SQL Injection Prevention**: Parameterized queries, ORM usage
- **XSS Protection**: Content Security Policy, input sanitization
- **CSRF Protection**: Anti-CSRF tokens for state-changing operations
- **Rate Limiting**: Prevent brute force attacks and DoS
- **Audit Logging**: Comprehensive logging of all user actions and system events
- **Vulnerability Management**: Regular security scans and dependency updates

### Development Security Practices
- **Secure Coding Standards**: OWASP guidelines for healthcare applications
- **Code Review**: Security-focused code reviews for all changes
- **Dependency Management**: Regular updates and vulnerability scanning
- **Environment Separation**: Strict separation between dev/staging/production
- **Secrets Management**: No hardcoded secrets, use environment variables or secret management systems
- **Container Security**: Docker image scanning and minimal base images

### FHIR R4 & TEFCA Integration Requirements
- **FHIR R4 Compliance**: 
  - All APIs must implement FHIR R4 (v4.0.1) resource standards
  - Support for FHIR RESTful API interactions (Create, Read, Update, Delete, Search)
  - FHIR Bundle resources for complex data exchanges
  - FHIR Capability Statement for API discovery
- **TEFCA Framework Compliance**:
  - Qualified Health Information Network (QHIN) connectivity
  - Common Agreement adherence for trusted health information exchange
  - Patient matching using TEFCA-approved algorithms and standards
  - Minimum Necessary Standard compliance for data sharing
- **US Core Implementation Guide**: 
  - Patient, Organization, Practitioner, and related resource profiles
  - USCDI data elements mapping and validation
  - Must Support element requirements
- **SMART on FHIR Authorization**:
  - OAuth 2.0 with SMART App Launch framework
  - Scopes for patient and provider access (patient/*.read, user/*.read)
  - Integration with EHR launch contexts
- **CMS Integration via FHIR**:
  - Medicare.gov FHIR API integration for beneficiary data
  - CMS Blue Button 2.0 API compatibility
  - Medicare claims data exchange using FHIR ExplanationOfBenefit resources
  - Quality measure reporting using FHIR Measure and MeasureReport resources

### Compliance Monitoring
- **CMS Security Checklist**: Complete and maintain CMS-required security assessments
- **Security Headers**: Implement all recommended security headers
- **Access Monitoring**: Log and monitor all data access patterns with CMS reporting capabilities
- **Incident Response**: Defined procedures for security incidents with CMS notification requirements
- **Regular Audits**: Periodic security assessments, penetration testing, and CMS compliance reviews
- **Data Source Disclosure**: Maintain transparent documentation of all data sources for CMS review