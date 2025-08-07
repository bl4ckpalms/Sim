/**
 * API Mock Handlers for Healthcare Testing
 * Provides mock responses for ACO simulation API endpoints
 */

// Mock REST handlers - will be replaced with actual MSW when properly configured
const rest = {
  get: (url: string, handler: any) => ({ method: 'GET', url, handler }),
  post: (url: string, handler: any) => ({ method: 'POST', url, handler }),
  put: (url: string, handler: any) => ({ method: 'PUT', url, handler }),
  delete: (url: string, handler: any) => ({ method: 'DELETE', url, handler }),
};
import { mockHealthcareData, FHIRMockGenerator } from './fhirMocks';

// Base API URL from environment
const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8000';
const FHIR_BASE_URL = process.env.VITE_FHIR_BASE_URL || 'http://localhost:8000/fhir';

// ACO Simulation API Handlers
export const acoApiHandlers = [
  // Get ACO configuration
  rest.get(`${API_BASE_URL}/api/v1/aco/:id`, (req, res, ctx) => {
    const { id } = req.params;
    
    return res(
      ctx.status(200),
      ctx.json({
        id,
        ...mockHealthcareData.acoConfig,
      })
    );
  }),

  // Create ACO configuration
  rest.post(`${API_BASE_URL}/api/v1/aco`, (req, res, ctx) => {
    return res(
      ctx.status(201),
      ctx.json({
        id: 'new-aco-123',
        ...req.body,
        createdAt: new Date().toISOString(),
      })
    );
  }),

  // Update ACO configuration
  rest.put(`${API_BASE_URL}/api/v1/aco/:id`, (req, res, ctx) => {
    const { id } = req.params;
    
    return res(
      ctx.status(200),
      ctx.json({
        id,
        ...req.body,
        updatedAt: new Date().toISOString(),
      })
    );
  }),

  // Run ACO simulation
  rest.post(`${API_BASE_URL}/api/v1/simulation/run`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        simulationId: 'sim-123',
        status: 'completed',
        results: mockHealthcareData.simulationResults,
        completedAt: new Date().toISOString(),
      })
    );
  }),

  // Get simulation results
  rest.get(`${API_BASE_URL}/api/v1/simulation/:id/results`, (req, res, ctx) => {
    const { id } = req.params;
    
    return res(
      ctx.status(200),
      ctx.json({
        simulationId: id,
        results: mockHealthcareData.simulationResults,
      })
    );
  }),

  // Get quality measures
  rest.get(`${API_BASE_URL}/api/v1/quality-measures`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json([
        {
          id: 'ACO-1',
          name: 'Diabetes: Hemoglobin A1c (HbA1c) Poor Control (>9%)',
          description: 'Percentage of patients 18-75 years of age with diabetes who had hemoglobin A1c > 9.0% during the measurement period',
          type: 'outcome',
          domain: 'clinical_care',
          weight: 2,
        },
        {
          id: 'ACO-2',
          name: 'Hypertension: Controlling High Blood Pressure',
          description: 'Percentage of patients 18-85 years of age who had a diagnosis of hypertension and whose blood pressure was adequately controlled',
          type: 'intermediate_outcome',
          domain: 'clinical_care',
          weight: 2,
        },
        {
          id: 'ACO-3',
          name: 'Preventive Care and Screening: Influenza Immunization',
          description: 'Percentage of patients aged 6 months and older seen for a visit between October 1 and March 31 who received an influenza immunization',
          type: 'process',
          domain: 'preventive_health',
          weight: 1,
        },
        {
          id: 'ACO-4',
          name: 'Care Coordination/Patient Safety: Medication Reconciliation Post-Discharge',
          description: 'Percentage of discharges from January 1-December 1 of the measurement period for patients 18 years of age and older for whom medications were reconciled',
          type: 'process',
          domain: 'care_coordination',
          weight: 1,
        },
      ])
    );
  }),

  // Error handling
  rest.get(`${API_BASE_URL}/api/v1/error-test`, (req, res, ctx) => {
    return res(
      ctx.status(500),
      ctx.json({
        error: 'Internal Server Error',
        message: 'Test error for error handling validation',
      })
    );
  }),
];

// FHIR API Handlers
export const fhirApiHandlers = [
  // FHIR Capability Statement
  rest.get(`${FHIR_BASE_URL}/metadata`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        resourceType: 'CapabilityStatement',
        id: 'aco-simulator-capability',
        status: 'active',
        date: new Date().toISOString(),
        publisher: 'ACO Simulator',
        kind: 'instance',
        software: {
          name: 'ACO Simulator FHIR Server',
          version: '1.0.0',
        },
        fhirVersion: '4.0.1',
        format: ['json'],
        rest: [
          {
            mode: 'server',
            resource: [
              {
                type: 'Patient',
                interaction: [
                  { code: 'read' },
                  { code: 'search-type' },
                ],
              },
              {
                type: 'Organization',
                interaction: [
                  { code: 'read' },
                  { code: 'search-type' },
                ],
              },
              {
                type: 'MeasureReport',
                interaction: [
                  { code: 'read' },
                  { code: 'create' },
                  { code: 'search-type' },
                ],
              },
            ],
          },
        ],
      })
    );
  }),

  // Get Patient
  rest.get(`${FHIR_BASE_URL}/Patient/:id`, (req, res, ctx) => {
    const { id } = req.params;
    
    return res(
      ctx.status(200),
      ctx.json(FHIRMockGenerator.generatePatient({ id: id as string }))
    );
  }),

  // Search Patients
  rest.get(`${FHIR_BASE_URL}/Patient`, (req, res, ctx) => {
    const patients = [
      FHIRMockGenerator.generatePatient({ id: 'patient-1' }),
      FHIRMockGenerator.generatePatient({ id: 'patient-2' }),
      FHIRMockGenerator.generatePatient({ id: 'patient-3' }),
    ];

    return res(
      ctx.status(200),
      ctx.json(FHIRMockGenerator.generateBundle(patients))
    );
  }),

  // Get Organization
  rest.get(`${FHIR_BASE_URL}/Organization/:id`, (req, res, ctx) => {
    const { id } = req.params;
    
    return res(
      ctx.status(200),
      ctx.json(FHIRMockGenerator.generateACOOrganization({ id: id as string }))
    );
  }),

  // Search Organizations
  rest.get(`${FHIR_BASE_URL}/Organization`, (req, res, ctx) => {
    const organizations = [
      FHIRMockGenerator.generateACOOrganization({ id: 'org-1' }),
      FHIRMockGenerator.generateACOOrganization({ id: 'org-2' }),
    ];

    return res(
      ctx.status(200),
      ctx.json(FHIRMockGenerator.generateBundle(organizations))
    );
  }),

  // Get MeasureReport
  rest.get(`${FHIR_BASE_URL}/MeasureReport/:id`, (req, res, ctx) => {
    const { id } = req.params;
    
    return res(
      ctx.status(200),
      ctx.json(FHIRMockGenerator.generateQualityMeasureReport({ id: id as string }))
    );
  }),

  // Create MeasureReport
  rest.post(`${FHIR_BASE_URL}/MeasureReport`, (req, res, ctx) => {
    const measureReport = req.body as any;
    
    return res(
      ctx.status(201),
      ctx.json({
        ...measureReport,
        id: 'new-measure-report-123',
        meta: {
          versionId: '1',
          lastUpdated: new Date().toISOString(),
        },
      })
    );
  }),

  // Search MeasureReports
  rest.get(`${FHIR_BASE_URL}/MeasureReport`, (req, res, ctx) => {
    const measureReports = [
      FHIRMockGenerator.generateQualityMeasureReport({ id: 'report-1' }),
      FHIRMockGenerator.generateQualityMeasureReport({ id: 'report-2' }),
    ];

    return res(
      ctx.status(200),
      ctx.json(FHIRMockGenerator.generateBundle(measureReports))
    );
  }),

  // FHIR Error handling
  rest.get(`${FHIR_BASE_URL}/Patient/not-found`, (req, res, ctx) => {
    return res(
      ctx.status(404),
      ctx.json({
        resourceType: 'OperationOutcome',
        issue: [
          {
            severity: 'error',
            code: 'not-found',
            diagnostics: 'Patient not found',
          },
        ],
      })
    );
  }),
];

// Combined handlers
export const apiHandlers = [...acoApiHandlers, ...fhirApiHandlers];

// Mock server setup utilities
export const mockServerUtils = {
  // Reset all handlers to default state
  resetHandlers: () => {
    // This would be implemented with MSW server instance
    console.log('Resetting mock handlers to default state');
  },

  // Add custom handler for specific test
  addHandler: (handler: any) => {
    // This would be implemented with MSW server instance
    console.log('Adding custom handler:', handler);
  },

  // Override handler response for specific test
  overrideResponse: (endpoint: string, response: any) => {
    // This would be implemented with MSW server instance
    console.log('Overriding response for:', endpoint, response);
  },
};