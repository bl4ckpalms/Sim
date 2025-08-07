import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Import environment and security utilities
import { getEnvironmentConfig, validateApiEndpoints } from './utils/environment';
import { initializeSecuritySuite } from './utils/security/index';

/**
 * Initialize application with environment validation and security configuration
 */
async function initializeApplication() {
  try {
    // eslint-disable-next-line no-console
    console.log('🚀 Initializing ACO Simulator Frontend...');
    
    // Step 1: Validate and load environment configuration
    // eslint-disable-next-line no-console
    console.log('📋 Validating environment configuration...');
    const config = getEnvironmentConfig();
    
    // Step 2: Initialize comprehensive security suite
    // eslint-disable-next-line no-console
    console.log('🔒 Initializing comprehensive security suite...');
    await initializeSecuritySuite();
    
    // Step 3: Validate API endpoint connectivity (non-blocking)
    // eslint-disable-next-line no-console
    console.log('🌐 Validating API endpoint connectivity...');
    validateApiEndpoints().catch(error => {
      // eslint-disable-next-line no-console
      console.warn('⚠️  API endpoint validation failed (continuing with offline mode):', error);
    });
    
    // Step 4: Render the React application
    // eslint-disable-next-line no-console
    console.log('⚛️  Rendering React application...');
    const root = ReactDOM.createRoot(
      document.getElementById('root') as HTMLElement
    );

    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    
    // eslint-disable-next-line no-console
    console.log('✅ ACO Simulator Frontend initialized successfully');
    
    // Log application info (safe for production)
    // eslint-disable-next-line no-console
    console.log(`📱 Application: ${config.APP_NAME} v${config.APP_VERSION}`);
    // eslint-disable-next-line no-console
    console.log(`🌍 Environment: ${config.NODE_ENV}`);
    // eslint-disable-next-line no-console
    console.log(`🔗 FHIR Version: ${config.FHIR_VERSION}`);
    
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ Failed to initialize ACO Simulator Frontend:', error);
    
    // Show user-friendly error message
    const rootElement = document.getElementById('root');
    if (rootElement) {
      // Create error container
      const errorContainer = document.createElement('div');
      errorContainer.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100vh;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background-color: #f5f5f5;
        color: #333;
        text-align: center;
        padding: 20px;
      `;

      const errorBox = document.createElement('div');
      errorBox.style.cssText = `
        background: white;
        padding: 40px;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        max-width: 500px;
      `;

      errorBox.innerHTML = `
        <h1 style="color: #d32f2f; margin-bottom: 20px;">
          ⚠️ Configuration Error
        </h1>
        <p style="margin-bottom: 20px; line-height: 1.5;">
          The ACO Simulator could not start due to a configuration error.
          Please check your environment variables and try again.
        </p>
        <details style="text-align: left; margin-top: 20px;">
          <summary style="cursor: pointer; font-weight: bold;">
            Technical Details
          </summary>
          <pre style="
            background: #f5f5f5;
            padding: 10px;
            border-radius: 4px;
            margin-top: 10px;
            font-size: 12px;
            overflow-x: auto;
          ">${error instanceof Error ? error.message : String(error)}</pre>
        </details>
        <p style="margin-top: 20px; font-size: 14px; color: #666;">
          If you're a developer, check the browser console for more details.
        </p>
      `;

      errorContainer.appendChild(errorBox);
      rootElement.appendChild(errorContainer);
    }
    
    // Re-throw error for debugging in development
    if (import.meta.env['NODE_ENV'] === 'development') {
      throw error;
    }
  }
}

// Initialize the application
initializeApplication();
