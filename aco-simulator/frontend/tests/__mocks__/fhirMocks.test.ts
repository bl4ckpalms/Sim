/**
 * FHIR Mock Data Tests
 * Tests for FHIR R4 mock data generators and validation utilities
 */

import {
  FHIRMockGenerator,
  fhirTestUtils,
  mockHealthcareData,
  Patient,
  Organization,
  MeasureReport,
} from './fhirMocks';

describe('FHIR Mock Data Generators', () => {
  describe('Patient Generator', () => {
    it('should generate valid FHIR R4 Patient resource', () => {
      const patient = FHIRMockGenerator.generatePatient();

      expect(patient.resourceType).toBe('Patient');
      expect(patient.id).toBeDefined();
      expect(patient.meta).toBeDefined();
      expect(patient.identifier).toHaveLength(2);
      expect(patient.name).toHaveLength(1);
      expect(patient.gender).toBeDefined();
      expect(patient.birthDate).toBeDefined();
      expect(patient.address).toHaveLength(1);
    });

    it('should apply overrides correctly', () => {
      const overrides: Partial<Patient> = {
        id: 'custom-patient-id',
        gender: 'female',
        birthDate: '1990-05-15',
      };

      const patient = FHIRMockGenerator.generatePatient(overrides);

      expect(patient.id).toBe('custom-patient-id');
      expect(patient.gender).toBe('female');
      expect(patient.birthDate).toBe('1990-05-15');
    });

    it('should generate unique identifiers', () => {
      const patient1 = FHIRMockGenerator.generatePatient();
      const patient2 = FHIRMockGenerator.generatePatient();

      expect(patient1.id).not.toBe(patient2.id);
      expect(patient1.identifier[0].value).not.toBe(patient2.identifier[0].value);
    });
  });

  describe('ACO Organization Generator', () => {
    it('should generate valid FHIR R4 Organization resource', () => {
      const organization = FHIRMockGenerator.generateACOOrganization();

      expect(organization.resourceType).toBe('Organization');
      expect(organization.id).toBeDefined();
      expect(organization.meta).toBeDefined();
      expect(organization.identifier).toHaveLength(2);
      expect(organization.active).toBe(true);
      expect(organization.type).toHaveLength(1);
      expect(organization.name).toBeDefined();
      expect(organization.address).toHaveLength(1);
    });

    it('should include ACO-specific identifiers', () => {
      const organization = FHIRMockGenerator.generateACOOrganization();

      const acoIdentifier = organization.identifier.find(
        id => id.system === 'http://cms.gov/aco-identifier'
      );
      const msspIdentifier = organization.identifier.find(
        id => id.system === 'http://www.cms.gov/Medicare/Medicare-Fee-for-Service-Payment/sharedsavingsprogram/index.html'
      );

      expect(acoIdentifier).toBeDefined();
      expect(acoIdentifier?.value).toMatch(/^ACO-\d+$/);
      expect(msspIdentifier).toBeDefined();
      expect(msspIdentifier?.value).toMatch(/^MSSP-\d+$/);
    });
  });

  describe('Quality Measure Report Generator', () => {
    it('should generate valid FHIR R4 MeasureReport resource', () => {
      const measureReport = FHIRMockGenerator.generateQualityMeasureReport();

      expect(measureReport.resourceType).toBe('MeasureReport');
      expect(measureReport.id).toBeDefined();
      expect(measureReport.status).toBe('complete');
      expect(measureReport.type).toBe('summary');
      expect(measureReport.measure).toBeDefined();
      expect(measureReport.period).toBeDefined();
      expect(measureReport.group).toHaveLength(1);
    });

    it('should include proper population counts', () => {
      const measureReport = FHIRMockGenerator.generateQualityMeasureReport();
      const group = measureReport.group[0];

      expect(group.population).toHaveLength(3);
      
      const initialPop = group.population.find(
        pop => pop.code.coding[0].code === 'initial-population'
      );
      const denominator = group.population.find(
        pop => pop.code.coding[0].code === 'denominator'
      );
      const numerator = group.population.find(
        pop => pop.code.coding[0].code === 'numerator'
      );

      expect(initialPop).toBeDefined();
      expect(denominator).toBeDefined();
      expect(numerator).toBeDefined();
      expect(initialPop?.count).toBeGreaterThan(0);
      expect(denominator?.count).toBeGreaterThan(0);
      expect(numerator?.count).toBeGreaterThan(0);
    });

    it('should include measure score', () => {
      const measureReport = FHIRMockGenerator.generateQualityMeasureReport();
      const group = measureReport.group[0];

      expect(group.measureScore).toBeDefined();
      expect(group.measureScore?.value).toBeGreaterThan(0);
      expect(group.measureScore?.unit).toBe('%');
    });
  });

  describe('Bundle Generator', () => {
    it('should generate valid FHIR Bundle', () => {
      const patient = FHIRMockGenerator.generatePatient();
      const organization = FHIRMockGenerator.generateACOOrganization();
      const resources = [patient, organization];

      const bundle = FHIRMockGenerator.generateBundle(resources);

      expect(bundle.resourceType).toBe('Bundle');
      expect(bundle.id).toBeDefined();
      expect(bundle.type).toBe('collection');
      expect(bundle.total).toBe(2);
      expect(bundle.entry).toHaveLength(2);
      expect(bundle.entry[0].resource).toBe(patient);
      expect(bundle.entry[1].resource).toBe(organization);
    });

    it('should handle empty resource array', () => {
      const bundle = FHIRMockGenerator.generateBundle([]);

      expect(bundle.total).toBe(0);
      expect(bundle.entry).toHaveLength(0);
    });
  });
});

describe('FHIR Validation Utilities', () => {
  describe('Resource Validation', () => {
    it('should validate basic FHIR resource structure', () => {
      const validResource = {
        resourceType: 'Patient',
        id: 'test-patient',
      };

      expect(fhirTestUtils.validateResource(validResource)).toBe(true);
    });

    it('should reject invalid resource structure', () => {
      const invalidResource = {
        resourceType: 'Patient',
        // Missing id
      };

      expect(fhirTestUtils.validateResource(invalidResource as any)).toBe(false);
    });
  });

  describe('Patient Validation', () => {
    it('should validate complete Patient resource', () => {
      const patient = FHIRMockGenerator.generatePatient();
      expect(fhirTestUtils.validatePatient(patient)).toBe(true);
    });

    it('should reject incomplete Patient resource', () => {
      const incompletePatient = {
        resourceType: 'Patient',
        id: 'test-patient',
        // Missing required fields
      } as Patient;

      expect(fhirTestUtils.validatePatient(incompletePatient)).toBe(false);
    });
  });

  describe('Organization Validation', () => {
    it('should validate complete Organization resource', () => {
      const organization = FHIRMockGenerator.generateACOOrganization();
      expect(fhirTestUtils.validateOrganization(organization)).toBe(true);
    });

    it('should reject incomplete Organization resource', () => {
      const incompleteOrganization = {
        resourceType: 'Organization',
        id: 'test-org',
        // Missing required fields
      } as Organization;

      expect(fhirTestUtils.validateOrganization(incompleteOrganization)).toBe(false);
    });
  });

  describe('MeasureReport Validation', () => {
    it('should validate complete MeasureReport resource', () => {
      const measureReport = FHIRMockGenerator.generateQualityMeasureReport();
      expect(fhirTestUtils.validateMeasureReport(measureReport)).toBe(true);
    });

    it('should reject incomplete MeasureReport resource', () => {
      const incompleteMeasureReport = {
        resourceType: 'MeasureReport',
        id: 'test-report',
        // Missing required fields
      } as MeasureReport;

      expect(fhirTestUtils.validateMeasureReport(incompleteMeasureReport)).toBe(false);
    });
  });
});

describe('Mock Healthcare Data', () => {
  describe('ACO Configuration', () => {
    it('should provide valid ACO configuration', () => {
      const { acoConfig } = mockHealthcareData;

      expect(acoConfig.organizationId).toBeDefined();
      expect(acoConfig.name).toBeDefined();
      expect(acoConfig.model).toBe('MSSP');
      expect(acoConfig.track).toBe('BASIC');
      expect(acoConfig.level).toBe('E');
      expect(acoConfig.beneficiaryCount).toBeGreaterThan(0);
      expect(acoConfig.historicalExpenditure).toBeGreaterThan(0);
      expect(Object.keys(acoConfig.qualityScores)).toHaveLength(4);
    });

    it('should have valid quality scores', () => {
      const { qualityScores } = mockHealthcareData.acoConfig;

      Object.values(qualityScores).forEach(score => {
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('Simulation Results', () => {
    it('should provide valid simulation results', () => {
      const { simulationResults } = mockHealthcareData;

      expect(simulationResults.financialResults).toBeDefined();
      expect(simulationResults.qualityResults).toBeDefined();
      expect(simulationResults.riskAnalysis).toBeDefined();
    });

    it('should have consistent financial calculations', () => {
      const { financialResults } = mockHealthcareData.simulationResults;

      expect(financialResults.totalExpenditure).toBeGreaterThan(0);
      expect(financialResults.benchmark).toBeGreaterThan(0);
      expect(financialResults.grossSavings).toBe(
        financialResults.benchmark - financialResults.totalExpenditure
      );
    });

    it('should have valid risk analysis', () => {
      const { riskAnalysis } = mockHealthcareData.simulationResults;

      expect(riskAnalysis.confidenceInterval).toHaveLength(2);
      expect(riskAnalysis.confidenceInterval[0]).toBeLessThan(riskAnalysis.confidenceInterval[1]);
      expect(riskAnalysis.probabilityOfSavings).toBeGreaterThanOrEqual(0);
      expect(riskAnalysis.probabilityOfSavings).toBeLessThanOrEqual(1);
      expect(['LOW', 'MEDIUM', 'HIGH']).toContain(riskAnalysis.riskScore);
    });
  });

  describe('FHIR Resources', () => {
    it('should provide valid FHIR resources', () => {
      const { fhirResources } = mockHealthcareData;

      expect(fhirTestUtils.validatePatient(fhirResources.patient)).toBe(true);
      expect(fhirTestUtils.validateOrganization(fhirResources.acoOrganization)).toBe(true);
      expect(fhirTestUtils.validateMeasureReport(fhirResources.qualityMeasureReport)).toBe(true);
    });
  });
});