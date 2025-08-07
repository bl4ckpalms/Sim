# Healthcare Testing Infrastructure

This directory contains comprehensive testing infrastructure for the ACO Simulator frontend application, designed specifically for healthcare applications with HIPAA compliance, FHIR R4 integration, and accessibility requirements.

## Testing Architecture

### Test Categories

1. **Unit Tests** (`tests/utils/`) - Individual function and utility testing
2. **Integration Tests** (`tests/components/`) - Component interaction testing
3. **FHIR Tests** (`tests/__mocks__/fhirMocks.test.ts`) - FHIR R4 resource validation
4. **Security Tests** - XSS protection and input sanitization
5. **Accessibility Tests** - WCAG 2.1 AA compliance validation

### Test Configuration

- **Framework**: Jest with React Testing Library
- **Environment**: jsdom for DOM simulation
- **Coverage**: 80% minimum threshold for all metrics
- **Mocking**: MSW (Mock Service Worker) for API mocking
- **Security**: Healthcare-safe error handling and data privacy

## Directory Structure

```
tests/
├── __mocks__/                    # Mock data and API handlers
│   ├── apiMocks.ts              # REST API mock handlers
│   ├── fhirMocks.ts             # FHIR R4 resource generators
│   ├── fhirMocks.test.ts        # FHIR mock validation tests
│   └── fileMock.js              # Static asset mocks
├── components/                   # Component integration tests
│   └── ErrorBoundary.test.tsx   # Error boundary testing
├── utils/                       # Utility function tests
│   ├── testUtils.tsx            # Healthcare test utilities
│   └── healthcareValidation.test.ts # Validation utility tests
├── setup.ts                     # MSW server configuration
└── README.md                    # This documentation
```

## Healthcare-Specific Features

### FHIR R4 Mock Data

The testing infrastructure includes comprehensive FHIR R4 mock data generators:

- **Patient Resources**: US Core compliant patient data
- **Organization Resources**: ACO organization structures
- **MeasureReport Resources**: Quality measure reporting
- **Bundle Resources**: FHIR resource collections

```typescript
import { FHIRMockGenerator } from '../__mocks__/fhirMocks';

// Generate test patient
const patient = FHIRMockGenerator.generatePatient();

// Generate ACO organization
const aco = FHIRMockGenerator.generateACOOrganization();

// Generate quality measure report
const report = FHIRMockGenerator.generateQualityMeasureReport();
```

### Healthcare Data Validation

Specialized validation utilities for healthcare data:

```typescript
import { healthcareTestUtils } from '../utils/testUtils';

// Validate currency formatting
healthcareTestUtils.validateCurrencyFormat('$1,234.56');

// Validate percentage formatting
healthcareTestUtils.validatePercentageFormat('85.5%');

// Validate beneficiary counts
healthcareTestUtils.validateBeneficiaryCount(5000);

// Validate ACO identifiers
healthcareTestUtils.validateACOIdentifier('ACO-123');
```

### Security Testing

Built-in security validation for healthcare applications:

```typescript
import { securityTestUtils } from '../utils/testUtils';

// Check XSS protection
securityTestUtils.validateXSSProtection(content);

// Validate input sanitization
securityTestUtils.validateInputSanitization(input, sanitized);

// Check for sensitive data exposure
securityTestUtils.validateDataPrivacy(data);
```

### Accessibility Testing

WCAG 2.1 AA compliance validation:

```typescript
import { a11yTestUtils } from '../utils/testUtils';

// Validate ARIA attributes
a11yTestUtils.validateARIAAttributes(element);

// Check heading hierarchy
a11yTestUtils.validateHeadingHierarchy(container);

// Validate keyboard navigation
a11yTestUtils.validateKeyboardNavigation(element);
```

## Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage

# Run tests for CI/CD
npm run test:ci
```

### Specialized Test Commands

```bash
# Run only unit tests
npm run test:unit

# Run only integration tests
npm run test:integration

# Run only FHIR-related tests
npm run test:fhir

# Run security tests
npm run test:security

# Run accessibility tests
npm run test:a11y
```

## Test Utilities

### Custom Render Function

Use `renderWithProviders` for components that require Material-UI theme and React Query:

```typescript
import { renderWithProviders, screen } from '../utils/testUtils';

test('component renders correctly', () => {
  renderWithProviders(<MyComponent />);
  expect(screen.getByText('Expected text')).toBeInTheDocument();
});
```

### Mock API Responses

Use MSW handlers for API testing:

```typescript
import { server } from '../setup';
import { rest } from 'msw';

test('handles API error', async () => {
  // Override default handler for this test
  server.use(
    rest.get('/api/v1/aco/123', (req, res, ctx) => {
      return res(ctx.status(500), ctx.json({ error: 'Server error' }));
    })
  );

  // Test component behavior with error response
});
```

## Coverage Requirements

The testing infrastructure enforces minimum coverage thresholds:

- **Branches**: 80%
- **Functions**: 80%
- **Lines**: 80%
- **Statements**: 80%

Coverage reports are generated in multiple formats:
- **Text**: Console output during test runs
- **LCOV**: For CI/CD integration
- **HTML**: Detailed browser-viewable reports
- **JSON**: Machine-readable summary

## Healthcare Compliance

### HIPAA Considerations

- No real patient data in tests
- Sanitized error messages
- Secure mock data generation
- Privacy-focused validation utilities

### FHIR R4 Compliance

- US Core Implementation Guide adherence
- USCDI data element validation
- FHIR resource structure validation
- SMART on FHIR authorization testing

### CMS Requirements

- ACO identifier validation
- Quality measure score validation
- Financial calculation accuracy
- Medicare beneficiary data handling

## Best Practices

### Test Organization

1. **Arrange-Act-Assert**: Clear test structure
2. **Descriptive Names**: Tests describe expected behavior
3. **Single Responsibility**: One assertion per test when possible
4. **Healthcare Context**: Tests reflect real-world healthcare scenarios

### Mock Data

1. **Realistic Data**: Mock data reflects actual healthcare scenarios
2. **FHIR Compliance**: All FHIR resources follow R4 specification
3. **Privacy Safe**: No real patient information
4. **Consistent**: Reproducible test scenarios

### Security Testing

1. **Input Validation**: Test all user inputs
2. **XSS Protection**: Validate content sanitization
3. **Data Privacy**: Ensure no sensitive data exposure
4. **Error Handling**: Healthcare-safe error messages

### Accessibility Testing

1. **WCAG 2.1 AA**: Meet healthcare accessibility requirements
2. **Keyboard Navigation**: Full keyboard accessibility
3. **Screen Readers**: Proper ARIA attributes
4. **Color Contrast**: Healthcare-appropriate contrast ratios

## Troubleshooting

### Common Issues

1. **MSW Setup**: Ensure MSW server is properly configured in setup.ts
2. **Material-UI**: Use renderWithProviders for themed components
3. **Async Testing**: Use proper async/await patterns
4. **FHIR Validation**: Ensure mock data follows FHIR R4 specification

### Debug Tips

1. **Console Logs**: Temporarily enable console.log in tests
2. **Screen Debug**: Use screen.debug() to see rendered output
3. **Coverage Reports**: Check HTML coverage reports for missed lines
4. **Test Isolation**: Ensure tests don't depend on each other

## Contributing

When adding new tests:

1. Follow healthcare-specific naming conventions
2. Include FHIR compliance validation where applicable
3. Add security and accessibility checks
4. Update this documentation for new utilities
5. Maintain minimum coverage thresholds

For questions or issues with the testing infrastructure, refer to the main project documentation or create an issue in the project repository.