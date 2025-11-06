require('dotenv').config();

/**
 * Configuration object for test environment
 * Centralizes all environment variables and provides defaults
 */
const config = {
  // Application URLs
  baseUrl: process.env.BASE_URL || 'https://qa-getdal-2a.getdal.sa',
  
  // Authentication
  credentials: {
    username: 'admin@getdal.com',
    password: 'ASDEWa!@31'
  },
  
  // Test Configuration
  test: {
    headless: process.env.HEADLESS === 'true',
    timeout: parseInt(process.env.TIMEOUT) || 30000,
    screenshotOnFailure: process.env.SCREENSHOT_ON_FAILURE === 'true',
  },
  
  // Browser Configuration
  browser: {
    name: process.env.BROWSER || 'chromium',
    viewport: {
      width: parseInt(process.env.VIEWPORT_WIDTH) || 1920,
      height: parseInt(process.env.VIEWPORT_HEIGHT) || 1080
    }
  },
  
  // Test Data
  testData: {
    clientName: process.env.TEST_CLIENT_NAME || 'Test Client',
    clientId: process.env.TEST_CLIENT_ID || '1123336789',
    clientNationality: process.env.TEST_CLIENT_NATIONALITY || 'Saudi'
  },
  
  // Paths
  paths: {
    authState: './auth.json',
    screenshots: './screenshots',
    downloads: './downloads'
  }
};

module.exports = config;