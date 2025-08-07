/**
 * FHIR R4 Mock Data for Healthcare Testing
 * Provides realistic FHIR resources for ACO simulation testing
 */

import { v4 as uuidv4 } from 'uuid';

// FHIR R4 Resource Types
export interface FHIRResource {
  resourceType: string;
  id: string;
  meta?: {
    versionId?: string;
    lastUpdated?: string;
    profile?: string[];
  };
}

export interface Patient extends FHIRResource {
  resourceType: 'Patient';
  identifier: Array<{
    use?: string;
    type?: {
      coding: Array<{
        system: string;
        code: string;
        display: string;
      }>;
    };
    system: string;
    value: string;
  }>;
  name: Array<{
    use?: string;
    family: string;
    given: string[];
  }>;
  gender: 'male' | 'female' | 'other' | 'unknown';
  birthDate: string;
  address?: Array<{
    use?: string;
    line: string[];
    city: string;
    state: string;
    postalCode: string;
    country: string;
  }>;
}

export interface Organization extends FHIRResource {
  resourceType: 'Organization';
  identifier: Array<{
    use?: string;
    system: string;
    value: string;
  }>;
  active: boolean;
  type: Array<{
    coding: Array<{
      system: string;
      code: string;
      display: string;
    }>;
  }>;
  name: string;
  address?: Array<{
    line: string[];
    city: string;
    state: string;
    postalCode: string;
    country: string;
  }>;
}

export interface MeasureReport extends FHIRResource {
  resourceType: 'MeasureReport';
  status: 'complete' | 'pending' | 'error';
  type: 'individual' | 'subject-list' | 'summary' | 'data-collection';
  measure: string;
  subject?: {
    reference: string;
  };
  date: string;
  reporter: {
    reference: string;
  };
  period: {
    start: string;
    end: string;
  };
  group: Array<{
    code?: {
      coding: Array<{
        system: string;
        code: string;
        display: string;
      }>;
    };
    population: Array<{
      code: {
        coding: Array<{
          system: string;
          code: string;
          display: string;
        }>;
      };
      count: number;
    }>;
    measureScore?: {
      value: number;
      unit?: string;
    };
  }>;
}

// Mock FHIR Data Generators
export class FHIRMockGenerator {
  static generatePatient(overrides: Partial<Patient> = {}): Patient {
    const id = uuidv4();
    return {
      resourceType: 'Patient',
      id,
      meta: {
        versionId: '1',
        lastUpdated: new Date().toISOString(),
        profile: ['http://hl7.org/fhir/us/core/StructureDefinition/us-core-patient'],
      },
      identifier: [
        {
          use: 'usual',
          type: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
                code: 'MR',
                display: 'Medical Record Number',
              },
            ],
          },
          system: 'http://hospital.example.org',
          value: `MRN-${Math.floor(Math.random() * 1000000)}`,
        },
        {
          use: 'official',
          type: {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
                code: 'SS',
                display: 'Social Security Number',
              },
            ],
          },
          system: 'http://hl7.org/fhir/sid/us-ssn',
          value: `XXX-XX-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        },
      ],
      name: [
        {
          use: 'official',
          family: 'TestPatient',
          given: ['John', 'Q'],
        },
      ],
      gender: 'male',
      birthDate: '1960-01-01',
      address: [
        {
          use: 'home',
          line: ['123 Main St'],
          city: 'Anytown',
          state: 'NY',
          postalCode: '12345',
          country: 'US',
        },
      ],
      ...overrides,
    };
  }

  static generateACOOrganization(overrides: Partial<Organization> = {}): Organization {
    const id = uuidv4();
    return {
      resourceType: 'Organization',
      id,
      meta: {
        versionId: '1',
        lastUpdated: new Date().toISOString(),
        profile: ['http://hl7.org/fhir/us/core/StructureDefinition/us-core-organization'],
      },
      identifier: [
        {
          use: 'official',
          system: 'http://cms.gov/aco-identifier',
          value: `ACO-${Math.floor(Math.random() * 100000)}`,
        },
        {
          use: 'secondary',
          system: 'http://www.cms.gov/Medicare/Medicare-Fee-for-Service-Payment/sharedsavingsprogram/index.html',
          value: `MSSP-${Math.floor(Math.random() * 1000)}`,
        },
      ],
      active: true,
      type: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/organization-type',
              code: 'prov',
              display: 'Healthcare Provider',
            },
          ],
        },
      ],
      name: 'Test ACO Healthcare System',
      address: [
        {
          line: ['456 Healthcare Blvd'],
          city: 'Medical City',
          state: 'CA',
          postalCode: '90210',
          country: 'US',
        },
      ],
      ...overrides,
    };
  }

  static generateQualityMeasureReport(overrides: Partial<MeasureReport> = {}): MeasureReport {
    const id = uuidv4();
    const currentYear = new Date().getFullYear();
    
    return {
      resourceType: 'MeasureReport',
      id,
      meta: {
        versionId: '1',
        lastUpdated: new Date().toISOString(),
      },
      status: 'complete',
      type: 'summary',
      measure: 'http://cms.gov/fhir/Measure/ACO-Quality-Measure-1',
      date: new Date().toISOString(),
      reporter: {
        reference: 'Organization/test-aco-org',
      },
      period: {
        start: `${currentYear - 1}-01-01`,
        end: `${currentYear - 1}-12-31`,
      },
      group: [
        {
          code: {
            coding: [
              {
                system: 'http://cms.gov/fhir/quality-measures',
                code: 'ACO-1',
                display: 'Diabetes: Hemoglobin A1c (HbA1c) Poor Control (>9%)',
              },
            ],
          },
          population: [
            {
              code: {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/measure-population',
                    code: 'initial-population',
                    display: 'Initial Population',
                  },
                ],
              },
              count: 1000,
            },
            {
              code: {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/measure-population',
                    code: 'denominator',
                    display: 'Denominator',
                  },
                ],
              },
              count: 950,
            },
            {
              code: {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/measure-population',
                    code: 'numerator',
                    display: 'Numerator',
                  },
                ],
              },
              count: 85,
            },
          ],
          measureScore: {
            value: 8.95,
            unit: '%',
          },
        },
      ],
      ...overrides,
    };
  }

  static generateBundle(resources: FHIRResource[]): {
    resourceType: 'Bundle';
    id: string;
    type: 'collection';
    total: number;
    entry: Array<{
      resource: FHIRResource;
    }>;
  } {
    return {
      resourceType: 'Bundle',
      id: uuidv4(),
      type: 'collection',
      total: resources.length,
      entry: resources.map((resource) => ({
        resource,
      })),
    };
  }
}

// Healthcare-specific test data
export const mockHealthcareData = {
  // ACO Configuration Test Data
  acoConfig: {
    organizationId: 'test-aco-123',
    name: 'Test ACO Healthcare System',
    model: 'MSSP' as const,
    track: 'BASIC' as const,
    level: 'E' as const,
    beneficiaryCount: 5000,
    historicalExpenditure: 50000000,
    qualityScores: {
      'ACO-1': 8.95,
      'ACO-2': 92.5,
      'ACO-3': 85.2,
      'ACO-4': 78.9,
    },
  },

  // Simulation Results Test Data
  simulationResults: {
    financialResults: {
      totalExpenditure: 48500000,
      benchmark: 50000000,
      grossSavings: 1500000,
      sharedSavings: 750000,
      qualityBonus: 50000,
      netSavings: 800000,
    },
    qualityResults: {
      overallScore: 85.5,
      measureScores: {
        'ACO-1': 8.95,
        'ACO-2': 92.5,
        'ACO-3': 85.2,
        'ACO-4': 78.9,
      },
    },
    riskAnalysis: {
      confidenceInterval: [600000, 1000000],
      probabilityOfSavings: 0.85,
      riskScore: 'LOW',
    },
  },

  // FHIR Resources
  fhirResources: {
    patient: FHIRMockGenerator.generatePatient(),
    acoOrganization: FHIRMockGenerator.generateACOOrganization(),
    qualityMeasureReport: FHIRMockGenerator.generateQualityMeasureReport(),
  },
};

// Test utilities for FHIR validation
export const fhirTestUtils = {
  validateResource: (resource: FHIRResource): boolean => {
    return !!(resource.resourceType && resource.id);
  },

  validatePatient: (patient: Patient): boolean => {
    return !!(
      patient.resourceType === 'Patient' &&
      patient.id &&
      patient.identifier &&
      patient.name &&
      patient.gender &&
      patient.birthDate
    );
  },

  validateOrganization: (org: Organization): boolean => {
    return !!(
      org.resourceType === 'Organization' &&
      org.id &&
      org.identifier &&
      org.name &&
      typeof org.active === 'boolean'
    );
  },

  validateMeasureReport: (report: MeasureReport): boolean => {
    return !!(
      report.resourceType === 'MeasureReport' &&
      report.id &&
      report.status &&
      report.type &&
      report.measure &&
      report.period &&
      report.group
    );
  },
};