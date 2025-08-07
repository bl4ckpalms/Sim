# ACO Simulator Frontend

Healthcare Value-Based Care Decision Support - React Web Application

## Overview

This is the frontend web application for the ACO Simulator, built with React 18, TypeScript, and Material-UI. The application provides healthcare organizations with sophisticated tools for evaluating Accountable Care Organization (ACO) contracts through advanced financial modeling and Monte Carlo simulation.

## Technology Stack

- **Framework**: React 18+ with TypeScript (strict mode)
- **Build Tool**: Vite for optimized development and production builds
- **UI Framework**: Material-UI (MUI) v5+ for accessible healthcare components
- **Visualization**: Recharts for interactive healthcare data charts
- **State Management**: 
  - React Query (TanStack Query) for server state
  - Zustand for client state management
- **Security**: Healthcare-grade security with HIPAA compliance features
- **Testing**: Jest + React Testing Library with healthcare-specific test coverage

## Healthcare Compliance Features

### Security
- **HIPAA Compliance**: Secure handling of healthcare data
- **CMS Integration**: Ready for CMS patient-facing app requirements
- **FHIR R4 Support**: Healthcare interoperability standards
- **Security Headers**: Comprehensive security header configuration
- **Content Security Policy**: Strict CSP for healthcare applications
- **Audit Logging**: Healthcare compliance audit trails

### Authentication
- **IAL2 Identity Verification**: CMS-approved identity verification
- **AAL2 Authentication**: Strong authentication with passkeys/FIDO2
- **Role-based Access Control**: Granular permissions for healthcare users

## Quick Start

### Prerequisites
- Node.js 18.0.0 or higher
- npm 9.0.0 or higher

### Installation

```bash
# Clone and navigate to frontend
cd aco-simulator/frontend

# Install dependencies with security audit
npm install --audit

# Copy environment configuration
cp .env.example .env

# Start development server
npm run dev
```

### Development Server
The application will be available at `http://127.0.0.1:3000` (localhost only for security).

## Available Scripts

### Development
```bash
npm run dev          # Start development server
npm run type-check   # TypeScript type checking
npm run lint         # ESLint with security rules
npm run lint:fix     # Auto-fix ESLint issues
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
```

### Testing
```bash
npm run test         # Run unit tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report
```

### Production
```bash
npm run build        # Build for production
npm run preview      # Preview production build
npm audit            # Security vulnerability audit
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── charts/         # Healthcare data visualization
│   ├── common/         # Shared components
│   └── forms/          # Form components with validation
├── hooks/              # Custom React hooks
├── pages/              # Page components
│   ├── Dashboard/      # Main dashboard
│   ├── Results/        # Simulation results
│   └── Simulation/     # ACO simulation interface
├── services/           # API and external services
│   ├── api/           # REST API integration
│   └── fhir/          # FHIR R4 healthcare standards
├── theme/              # Material-UI theme configuration
├── types/              # TypeScript type definitions
│   ├── aco/           # ACO-specific types
│   └── api/           # API response types
└── utils/              # Utility functions
    ├── formatting/     # Data formatting utilities
    ├── security/       # Security utilities
    └── validation/     # Input validation
```

## Configuration

### Environment Variables
Copy `.env.example` to `.env` and configure:

```bash
# API Configuration
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_FHIR_BASE_URL=http://127.0.0.1:8000/fhir

# Security Configuration
VITE_CMS_COMPLIANCE_MODE=true
VITE_ENABLE_SECURITY_HEADERS=true

# Healthcare Data Configuration
VITE_ENABLE_PHI_LOGGING=false
VITE_AUDIT_LOG_ENABLED=true
```

### TypeScript Configuration
Strict TypeScript configuration with healthcare-specific safety rules:
- Exact optional property types
- No unchecked indexed access
- Strict null checks
- No implicit returns

### ESLint Configuration
Security-focused linting with:
- Healthcare-specific security rules
- TypeScript strict rules
- React best practices
- OWASP security guidelines

## Security Features

### Content Security Policy
Strict CSP configuration for healthcare applications:
```
default-src 'self'; 
script-src 'self' 'unsafe-inline'; 
style-src 'self' 'unsafe-inline'; 
img-src 'self' data: https:; 
connect-src 'self' https://api.cms.gov;
```

### Build Security
- No source maps in production
- Console logs removed in production
- Dependency vulnerability scanning
- Secure file naming and asset handling

### Development Security
- Localhost-only development server
- Security headers in development
- Pre-commit security checks
- Automated security audits

## Performance Optimization

### Bundle Splitting
Optimized chunk splitting for healthcare applications:
- `vendor-react`: React core libraries
- `vendor-mui`: Material-UI components
- `vendor-charts`: Visualization libraries
- `vendor-fhir`: Healthcare/FHIR libraries
- `app-simulation`: ACO simulation logic
- `app-fhir`: FHIR integration code

### Build Optimization
- Tree shaking for smaller bundles
- Asset optimization and compression
- Lazy loading for large datasets
- Memory leak prevention

## Testing Strategy

### Unit Testing
- Component testing with React Testing Library
- Healthcare data validation testing
- Security utility testing
- Type safety validation

### Coverage Requirements
- Minimum 70% code coverage
- Critical healthcare functions: 90%+ coverage
- Security utilities: 100% coverage

### Test Configuration
Jest configuration with healthcare-specific mocks:
- ResizeObserver for charts
- IntersectionObserver for lazy loading
- Security-conscious console mocking

## Healthcare Data Handling

### Data Validation
- Comprehensive input validation
- Healthcare-specific data formats
- FHIR resource validation
- Audit trail generation

### Privacy Protection
- No PHI in logs (configurable)
- Secure data transmission
- Memory cleanup for sensitive data
- HIPAA-compliant data handling

## Deployment

### Production Build
```bash
npm run build
```

### Security Checklist
- [ ] Environment variables configured
- [ ] Security headers enabled
- [ ] CSP policy configured
- [ ] Audit logging enabled
- [ ] Dependencies security-scanned
- [ ] Source maps disabled
- [ ] Console logs removed

### Healthcare Compliance
- [ ] HIPAA compliance verified
- [ ] CMS requirements met
- [ ] FHIR R4 validation enabled
- [ ] Audit trails configured
- [ ] Data retention policies set

## Contributing

### Code Quality
- Follow TypeScript strict mode
- Use ESLint security rules
- Maintain test coverage above 70%
- Follow healthcare coding standards

### Security
- Never commit sensitive data
- Use security-focused code reviews
- Follow OWASP guidelines
- Implement defense in depth

### Healthcare Standards
- Follow FHIR R4 standards
- Implement CMS compliance requirements
- Maintain audit trails
- Ensure accessibility (WCAG 2.1 AA)

## Support

For healthcare compliance questions or technical support, refer to:
- CMS Patient-Facing App Guidelines
- FHIR R4 Implementation Guide
- HIPAA Security Rule requirements
- Project documentation in `/docs`