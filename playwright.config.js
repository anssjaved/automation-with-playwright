const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();

/**
 * Playwright Test Configuration
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './tests',
  
  /* Maximum time one test can run for */
  timeout: parseInt(process.env.TIMEOUT) || 30000,
  
  /* Run tests in files in parallel */
  fullyParallel: false,
  
  forbidOnly: !!process.env.CI,
  
  retries: process.env.CI ? 2 : 0,
  
  workers: process.env.CI ? 1 : 1,

  reporter: [
    [
      'html',
      {
        outputFolder: 'playwright-report',
        open: process.env.OPEN_REPORT === 'true' ? 'always' : 'never'
        // "never" = best for UI Mode and CI
        // "always" = opens HTML report after test run (local dev)
      }
    ],
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }]
  ],

  use: {
    baseURL: process.env.BASE_URL,
    
    /* Collect trace on first retry */
    trace: 'on-first-retry',
    
    /* Screenshot on failure */
    screenshot:
      process.env.SCREENSHOT_ON_FAILURE === 'true'
        ? 'only-on-failure'
        : 'off',
    
    /* Video recording */
    video: 'retain-on-failure',
    
    viewport: {
      width: parseInt(process.env.VIEWPORT_WIDTH) || 1920,
      height: parseInt(process.env.VIEWPORT_HEIGHT) || 1080
    },
    
    actionTimeout: 15000,
    
    storageState: 'authState.json',
    
    navigationTimeout: 30000,
  },

  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        headless: process.env.HEADLESS === 'true'
      },
    },
  ],

  outputDir: 'test-results/',
});
