/**
 * Environment Variable Management and Validation
 * Provides secure handling of environment variables with runtime validation
 * and protection against client-side exposure of sensitive data
 */

// Custom error classes for better error handling
export class EnvironmentValidationError extends Error {
  constructor(
    message: string,
    public readonly errors: string[]
  ) {
    super(message);
    this.name = 'EnvironmentValidationError';
  }
}

export class EndpointValidationError extends Error {
  constructor(
    message: string,
    public readonly failedEndpoints: string[]
  ) {
    super(message);
    this.name = 'EndpointValidationError';
  }
}

// Constants for better maintainability
const DEFAULT_VALUES = {
  APP_VERSION: '1.0.0',
  APP_NAME: 'ACO Simulator',
  LOG_LEVEL: 'warn' as const,
  NODE_ENV: 'development' as const,
  API_TIMEOUT: 30000, // 30 seconds
  DATA_RETENTION_DAYS: 2555, // 7 years minimum for healthcare
  CHUNK_SIZE_WARNING_LIMIT: 1000 // 1MB
} as const;

// Use default values in the mapping
function getDefaultValue<K extends keyof typeof DEFAULT_VALUES>(key: K): typeof DEFAULT_VALUES[K] {
  return DEFAULT_VALUES[key];
}

/**
 * Environment configuration schema with comprehensive type definitions
 * for healthcare application settings and security requirements
 */
export interface EnvironmentConfig {
  // API Configuration
  /** Base URL for the main API server */
  API_BASE_URL: string;
  /** Request timeout in milliseconds (1-300000) */
  API_TIMEOUT: number;
  
  // FHIR Configuration
  /** Base URL for FHIR R4 server */
  FHIR_BASE_URL: string;
  /** FHIR version (must be R4 compatible, e.g., 4.0.1) */
  FHIR_VERSION: string;
  
  // CMS Integration
  /** CMS API URL (must be from cms.gov domain) */
  CMS_API_URL: string;
  /** Enable CMS compliance mode for healthcare regulations */
  CMS_COMPLIANCE_MODE: boolean;
  
  // Security Configuration
  /** Enable security headers (CSP, HSTS, etc.) */
  ENABLE_SECURITY_HEADERS: boolean;
  /** URI for Content Security Policy violation reports */
  CSP_REPORT_URI: string;
  
  // Development Configuration
  /** Enable development tools and debugging features */
  ENABLE_DEVTOOLS: boolean;
  /** Logging level for application messages */
  LOG_LEVEL: 'error' | 'warn' | 'info' | 'debug';
  
  // Healthcare Data Configuration
  /** Enable logging of Protected Health Information (PHI) - should be false in production */
  ENABLE_PHI_LOGGING: boolean;
  /** Data retention period in days (2555-3650 for healthcare compliance) */
  DATA_RETENTION_DAYS: number;
  /** Enable comprehensive audit logging for HIPAA compliance */
  AUDIT_LOG_ENABLED: boolean;
  
  // Performance Configuration
  /** Enable performance monitoring and metrics collection */
  ENABLE_PERFORMANCE_MONITORING: boolean;
  /** Warning threshold for chunk sizes in KB (1-2000) */
  CHUNK_SIZE_WARNING_LIMIT: number;
  
  // Application Metadata
  /** Application version following semantic versioning */
  APP_VERSION: string;
  /** Human-readable application name */
  APP_NAME: string;
  /** Node.js environment mode */
  NODE_ENV: 'development' | 'staging' | 'production';
}

// Validation types and utilities
type ValidationRule<T = string | number | boolean> = {
  required: boolean;
  validate?: (value: T) => boolean;
  errorMessage: string;
  transform?: (value: string) => T;
};

// Common validation patterns
const ValidationPatterns = {
  URL: /^https?:\/\/(localhost|127\.0\.0\.1|[\w.-]+\.[a-z]{2,})(?::\d+)?(?:\/.*)?$/i,
  FHIR_VERSION: /^4\.\d+\.\d+$/,
  LOG_LEVELS: ['error', 'warn', 'info', 'debug'] as const
} as const;

// Reusable validators
const Validators = {
  url: (value: string): boolean => ValidationPatterns.URL.test(value),
  cmsUrl: (value: string): boolean => value.startsWith('https://') && value.includes('cms.gov'),
  fhirVersion: (value: string): boolean => ValidationPatterns.FHIR_VERSION.test(value),
  logLevel: (value: string): boolean => ValidationPatterns.LOG_LEVELS.includes(value as typeof ValidationPatterns.LOG_LEVELS[number]),
  positiveNumber: (min: number, max: number) => (value: number): boolean =>
    value >= min && value <= max,
  healthcareRetention: (value: number): boolean => value >= 2555 && value <= 3650
} as const;

// Validation rules for environment variables
const validationRules: Record<keyof EnvironmentConfig, ValidationRule> = {
  API_BASE_URL: {
    required: true,
    validate: (value: string | number | boolean) => typeof value === 'string' && Validators.url(value),
    errorMessage: 'API_BASE_URL must be a valid HTTP/HTTPS URL'
  },
  
  API_TIMEOUT: {
    required: true,
    validate: (value: string | number | boolean) => typeof value === 'number' && Validators.positiveNumber(1, 300000)(value),
    errorMessage: 'API_TIMEOUT must be between 1 and 300000 milliseconds',
    transform: (value: string) => parseInt(value, 10)
  },
  
  FHIR_BASE_URL: {
    required: true,
    validate: (value: string | number | boolean) => typeof value === 'string' && Validators.url(value),
    errorMessage: 'FHIR_BASE_URL must be a valid HTTP/HTTPS URL'
  },
  
  FHIR_VERSION: {
    required: true,
    validate: (value: string | number | boolean) => typeof value === 'string' && Validators.fhirVersion(value),
    errorMessage: 'FHIR_VERSION must be a valid FHIR R4 version (e.g., 4.0.1)'
  },
  
  CMS_API_URL: {
    required: true,
    validate: (value: string | number | boolean) => typeof value === 'string' && Validators.cmsUrl(value),
    errorMessage: 'CMS_API_URL must be a secure HTTPS URL from cms.gov domain'
  },
  
  CMS_COMPLIANCE_MODE: {
    required: false,
    errorMessage: 'CMS_COMPLIANCE_MODE must be a boolean value',
    transform: (value: string) => value === 'true'
  },
  
  ENABLE_SECURITY_HEADERS: {
    required: false,
    errorMessage: 'ENABLE_SECURITY_HEADERS must be a boolean value',
    transform: (value: string) => value === 'true'
  },
  
  CSP_REPORT_URI: {
    required: false,
    validate: (value: string | number | boolean) => typeof value === 'string' && (!value || Validators.url(value)),
    errorMessage: 'CSP_REPORT_URI must be a valid URL if provided'
  },
  
  ENABLE_DEVTOOLS: {
    required: false,
    errorMessage: 'ENABLE_DEVTOOLS must be a boolean value',
    transform: (value: string) => value === 'true'
  },
  
  LOG_LEVEL: {
    required: true,
    validate: (value: string | number | boolean) => typeof value === 'string' && Validators.logLevel(value),
    errorMessage: 'LOG_LEVEL must be one of: error, warn, info, debug'
  },
  
  ENABLE_PHI_LOGGING: {
    required: false,
    errorMessage: 'ENABLE_PHI_LOGGING must be a boolean value',
    transform: (value: string) => value === 'true'
  },
  
  DATA_RETENTION_DAYS: {
    required: true,
    validate: (value: string | number | boolean) => typeof value === 'number' && Validators.healthcareRetention(value),
    errorMessage: 'DATA_RETENTION_DAYS must be between 2555 and 3650 days for healthcare compliance',
    transform: (value: string) => parseInt(value, 10)
  },
  
  AUDIT_LOG_ENABLED: {
    required: false,
    errorMessage: 'AUDIT_LOG_ENABLED must be a boolean value',
    transform: (value: string) => value === 'true'
  },
  
  ENABLE_PERFORMANCE_MONITORING: {
    required: false,
    errorMessage: 'ENABLE_PERFORMANCE_MONITORING must be a boolean value',
    transform: (value: string) => value === 'true'
  },
  
  CHUNK_SIZE_WARNING_LIMIT: {
    required: true,
    validate: (value: string | number | boolean) => typeof value === 'number' && Validators.positiveNumber(1, 2000)(value),
    errorMessage: 'CHUNK_SIZE_WARNING_LIMIT must be between 1 and 2000 KB',
    transform: (value: string) => parseInt(value, 10)
  },
  
  APP_VERSION: {
    required: false,
    validate: (value: string | number | boolean) => typeof value === 'string' && /^\d+\.\d+\.\d+/.test(value),
    errorMessage: 'APP_VERSION must follow semantic versioning (e.g., 1.0.0)'
  },
  
  APP_NAME: {
    required: false,
    errorMessage: 'APP_NAME must be a valid string'
  },
  
  NODE_ENV: {
    required: true,
    validate: (value: string | number | boolean) => typeof value === 'string' && ['development', 'staging', 'production'].includes(value),
    errorMessage: 'NODE_ENV must be one of: development, staging, production'
  }
};

// List of sensitive environment variables that should never be logged or exposed
const SENSITIVE_VARS = [
  'VITE_API_KEY',
  'VITE_SECRET_KEY',
  'VITE_PRIVATE_KEY',
  'VITE_PASSWORD',
  'VITE_TOKEN',
  'VITE_AUTH_SECRET',
  'VITE_ENCRYPTION_KEY',
  'VITE_DATABASE_URL',
  'VITE_OAUTH_SECRET'
];

/**
 * Result type for validation operations
 */
type ValidationResult = {
  isValid: boolean;
  error?: string;
};

/**
 * Checks if a value is considered empty
 */
function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

/**
 * Validates a single environment variable against its validation rule
 */
function validateEnvironmentVariable(
  key: string,
  value: unknown,
  rule: ValidationRule
): ValidationResult {
  // Check if required variable is missing
  if (rule.required && isEmpty(value)) {
    return {
      isValid: false,
      error: `Required environment variable ${key} is missing`
    };
  }
  
  // Skip validation if variable is not required and not provided
  if (!rule.required && isEmpty(value)) {
    return { isValid: true };
  }
  
  // Run custom validation
  if (rule.validate) {
    try {
      if (!rule.validate(value as string | number | boolean)) {
        return {
          isValid: false,
          error: rule.errorMessage || `Invalid value for ${key}`
        };
      }
    } catch (error) {
      return {
        isValid: false,
        error: `Validation error for ${key}: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
  
  return { isValid: true };
}

/**
 * Parses and converts environment variable values using validation rules
 */
function parseEnvironmentValue(key: keyof EnvironmentConfig, value: string | undefined): any {
  if (value === undefined || value === '') {
    return undefined;
  }
  
  const rule = validationRules[key];
  
  // Use transform function if available
  if (rule?.transform) {
    try {
      return rule.transform(value);
    } catch (error) {
      // eslint-disable-next-line no-console -- Error handling for transformation failures
      console.warn(`Failed to transform ${key}:`, error);
      return value;
    }
  }
  
  return value;
}

/**
 * Maps environment variables to configuration keys with defaults
 */
function createEnvironmentMapping(): Record<keyof EnvironmentConfig, string | number | boolean | undefined> {
  const envVars = import.meta.env;
  
  return {
    API_BASE_URL: parseEnvironmentValue('API_BASE_URL', envVars['VITE_API_BASE_URL']),
    API_TIMEOUT: parseEnvironmentValue('API_TIMEOUT', envVars['VITE_API_TIMEOUT']) ?? getDefaultValue('API_TIMEOUT'),
    FHIR_BASE_URL: parseEnvironmentValue('FHIR_BASE_URL', envVars['VITE_FHIR_BASE_URL']),
    FHIR_VERSION: parseEnvironmentValue('FHIR_VERSION', envVars['VITE_FHIR_VERSION']),
    CMS_API_URL: parseEnvironmentValue('CMS_API_URL', envVars['VITE_CMS_API_URL']),
    CMS_COMPLIANCE_MODE: parseEnvironmentValue('CMS_COMPLIANCE_MODE', envVars['VITE_CMS_COMPLIANCE_MODE']) ?? false,
    ENABLE_SECURITY_HEADERS: parseEnvironmentValue('ENABLE_SECURITY_HEADERS', envVars['VITE_ENABLE_SECURITY_HEADERS']) ?? true,
    CSP_REPORT_URI: parseEnvironmentValue('CSP_REPORT_URI', envVars['VITE_CSP_REPORT_URI']) ?? '',
    ENABLE_DEVTOOLS: parseEnvironmentValue('ENABLE_DEVTOOLS', envVars['VITE_ENABLE_DEVTOOLS']) ?? (envVars['NODE_ENV'] === 'development'),
    LOG_LEVEL: parseEnvironmentValue('LOG_LEVEL', envVars['VITE_LOG_LEVEL']) ?? 'warn',
    ENABLE_PHI_LOGGING: parseEnvironmentValue('ENABLE_PHI_LOGGING', envVars['VITE_ENABLE_PHI_LOGGING']) ?? false,
    DATA_RETENTION_DAYS: parseEnvironmentValue('DATA_RETENTION_DAYS', envVars['VITE_DATA_RETENTION_DAYS']) ?? getDefaultValue('DATA_RETENTION_DAYS'),
    AUDIT_LOG_ENABLED: parseEnvironmentValue('AUDIT_LOG_ENABLED', envVars['VITE_AUDIT_LOG_ENABLED']) ?? true,
    ENABLE_PERFORMANCE_MONITORING: parseEnvironmentValue('ENABLE_PERFORMANCE_MONITORING', envVars['VITE_ENABLE_PERFORMANCE_MONITORING']) ?? false,
    CHUNK_SIZE_WARNING_LIMIT: parseEnvironmentValue('CHUNK_SIZE_WARNING_LIMIT', envVars['VITE_CHUNK_SIZE_WARNING_LIMIT']) ?? getDefaultValue('CHUNK_SIZE_WARNING_LIMIT'),
    APP_VERSION: parseEnvironmentValue('APP_VERSION', envVars['VITE_APP_VERSION']) ?? '1.0.0',
    APP_NAME: parseEnvironmentValue('APP_NAME', envVars['VITE_APP_NAME']) ?? 'ACO Simulator',
    NODE_ENV: (envVars['NODE_ENV'] as EnvironmentConfig['NODE_ENV']) ?? 'development'
  };
}

/**
 * Validates configuration against rules and collects errors
 */
function validateConfiguration(config: Record<keyof EnvironmentConfig, unknown>): string[] {
  const errors: string[] = [];
  
  Object.entries(config).forEach(([key, value]) => {
    const rule = validationRules[key as keyof EnvironmentConfig];
    if (rule) {
      const validation = validateEnvironmentVariable(key, value, rule);
      if (!validation.isValid && validation.error !== undefined) {
        errors.push(validation.error);
      }
    }
  });
  
  return errors;
}

/**
 * Checks for sensitive variables in development mode
 */
function checkSensitiveVariables(): void {
  if (import.meta.env['NODE_ENV'] === 'development') {
    const envVars = import.meta.env;
    SENSITIVE_VARS.forEach(sensitiveVar => {
      if (envVars[sensitiveVar]) {
        console.warn(`⚠️  Sensitive environment variable ${sensitiveVar} detected. Ensure it's not exposed in production builds.`);
      }
    });
  }
}

/**
 * Creates a safe configuration object for logging (redacts sensitive data)
 */
function createSafeConfigForLogging(config: EnvironmentConfig): Partial<EnvironmentConfig> {
  return {
    NODE_ENV: config.NODE_ENV,
    API_BASE_URL: config.API_BASE_URL,
    FHIR_VERSION: config.FHIR_VERSION,
    CMS_COMPLIANCE_MODE: config.CMS_COMPLIANCE_MODE,
    ENABLE_DEVTOOLS: config.ENABLE_DEVTOOLS,
    LOG_LEVEL: config.LOG_LEVEL,
    AUDIT_LOG_ENABLED: config.AUDIT_LOG_ENABLED
  };
}

/**
 * Validates all environment variables and returns configuration object
 */
export function validateEnvironment(): EnvironmentConfig {
  const config = createEnvironmentMapping();
  const errors = validateConfiguration(config);
  
  checkSensitiveVariables();
  
  // Throw error if validation fails
if (errors.length > 0) {
  const errorMessage = `Environment validation failed with ${errors.length} error(s)`;
  // eslint-disable-next-line no-console -- Error reporting for validation failures
  console.error('❌ Environment Validation Errors:', errors);
  throw new EnvironmentValidationError(errorMessage, errors);
}

// Log successful validation (without sensitive data)
const safeConfig = createSafeConfigForLogging(config as EnvironmentConfig);
// eslint-disable-next-line no-console -- Success logging for validation
console.log('✅ Environment validation successful:', safeConfig);
  
  return config as EnvironmentConfig;
}

/**
 * Gets the validated environment configuration
 * This should be called once at application startup
 */
export function getEnvironmentConfig(): EnvironmentConfig {
  try {
    return validateEnvironment();
  } catch (error) {
    // eslint-disable-next-line no-console -- Error handling for configuration loading
    console.error('Failed to load environment configuration:', error);
    throw error;
  }
}

/**
 * Checks if the application is running in development mode
 */
export function isDevelopment(): boolean {
  return import.meta.env['NODE_ENV'] === 'development';
}

/**
 * Checks if the application is running in production mode
 */
export function isProduction(): boolean {
  return import.meta.env['NODE_ENV'] === 'production';
}

/**
 * Gets a safe environment variable value (never returns sensitive data)
 */
export function getSafeEnvVar(key: string): string | undefined {
  const fullKey = key.startsWith('VITE_') ? key : `VITE_${key}`;
  
  // Block access to sensitive variables
if (SENSITIVE_VARS.includes(fullKey)) {
  // eslint-disable-next-line no-console -- Security warning for sensitive variable access
  console.warn(`Access to sensitive environment variable ${fullKey} blocked`);
  return undefined;
}
  
  return import.meta.env[fullKey];
}

/**
 * Runtime environment configuration object
 * Initialized once and reused throughout the application
 */
let environmentConfig: EnvironmentConfig | null = null;

/**
 * Gets the cached environment configuration
 */
export function getConfig(): EnvironmentConfig {
  if (!environmentConfig) {
    environmentConfig = getEnvironmentConfig();
  }
  return environmentConfig;
}

/**
 * Endpoint validation configuration
 */
type EndpointConfig = {
  name: string;
  url: string;
  healthPath?: string;
  required?: boolean;
};

/**
 * Validates a single API endpoint
 */
async function validateSingleEndpoint(
  endpoint: EndpointConfig, 
  timeout: number
): Promise<{ name: string; success: boolean; error?: string }> {
  const { name, url, healthPath = '/health', required = true } = endpoint;
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    const response = await fetch(`${url}${healthPath}`, {
      method: 'HEAD',
      signal: controller.signal,
      mode: 'cors',
      headers: {
        'Accept': 'application/json'
      }
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // eslint-disable-next-line no-console -- Success logging for endpoint validation
    console.log(`✅ ${name} endpoint validation successful`);
    return { name, success: true };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const logLevel = required ? 'warn' : 'info';
    
    // eslint-disable-next-line no-console -- Error logging for endpoint validation
    console[logLevel](`${required ? '⚠️' : 'ℹ️'} ${name} endpoint validation failed:`, errorMessage);
    
    return {
      name,
      success: false,
      error: errorMessage
    };
  }
}

/**
 * Validates that required API endpoints are accessible
 * This should be called during application initialization
 */
export async function validateApiEndpoints(options: {
  skipInDevelopment?: boolean;
  throwOnFailure?: boolean;
} = {}): Promise<{ success: boolean; results: Array<{ name: string; success: boolean; error?: string }> }> {
  const { skipInDevelopment = false, throwOnFailure = false } = options;
  
  // Skip validation in development if requested
  if (skipInDevelopment && isDevelopment()) {
    // eslint-disable-next-line no-console -- Development logging for skipping validation
    console.log('ℹ️ Skipping API endpoint validation in development mode');
    return { success: true, results: [] };
  }
  
  const config = getConfig();
  const endpoints: EndpointConfig[] = [
    { name: 'API', url: config.API_BASE_URL, required: true },
    { name: 'FHIR', url: config.FHIR_BASE_URL, required: true },
    { name: 'CMS', url: config.CMS_API_URL, required: false }
  ];
  
  const validationPromises = endpoints.map(endpoint => 
    validateSingleEndpoint(endpoint, config.API_TIMEOUT)
  );
  
  const results = await Promise.all(validationPromises);
  const failures = results.filter(result => !result.success);
  const requiredFailures = results.filter(result => 
    !result.success && endpoints.find(e => e.name === result.name)?.required
  );
  
  if (requiredFailures.length > 0) {
    const errorMessage = `Required API endpoints failed validation: ${requiredFailures.map(f => f.name).join(', ')}`;
    
    if (throwOnFailure) {
      throw new Error(errorMessage);
    } else {
      // eslint-disable-next-line no-console -- Warning for validation failures
      console.warn('⚠️', errorMessage);
    }
  }
  
  const success = requiredFailures.length === 0;
  // eslint-disable-next-line no-console -- Summary logging for validation results
  console.log(`${success ? '✅' : '❌'} API endpoint validation completed: ${results.length - failures.length}/${results.length} successful`);
  
  return { success, results };
}

