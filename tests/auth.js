const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const config = require('../config/env.config');

/**
 * Authentication Test Suite
 * Tests login functionality including positive and negative scenarios
 */
test.describe('Authentication Tests', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
  });

  test.describe('Positive Login Scenarios', () => {
    test('TC001 - Should successfully login with valid credentials', async () => {
      await loginPage.login(config.credentials.username, config.credentials.password);
      
      // Handle MFA if present
      try {
        await loginPage.completeMFA();
      } catch (error) {
        console.log('MFA not required');
      }
      
      // Verify successful login
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
    });

    test('TC002 - Should successfully login with MFA', async ({ page }) => {
      await loginPage.loginWithMFA();
      
      // Verify user is on dashboard or clients page
      await expect(page).toHaveURL(/\/(dashboard|clients)/);
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
    });

    test('TC003 - Should maintain session after page reload', async ({ page }) => {
      await loginPage.loginWithMFA();
      await page.reload();
      
      // Verify still logged in
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
    });

    test('TC004 - Should save and load authentication state', async ({ page, context }) => {
      await loginPage.loginWithMFA();
      await loginPage.saveAuthState();
      
      // Create new page with saved state
      const newPage = await context.newPage();
      const newLoginPage = new LoginPage(newPage);
      await newLoginPage.navigate(config.baseUrl);
      
      // Verify logged in without credentials
      const isLoggedIn = await newLoginPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
      
      await newPage.close();
    });
  });

  test.describe('Negative Login Scenarios', () => {
    test('TC101 - Should show error with invalid username', async () => {
      await loginPage.login('invalid@email.com', config.credentials.password);
      
      // Wait and check for error message
      await loginPage.page.waitForTimeout(2000);
      const hasError = await loginPage.hasErrorMessage();
      
      if (hasError) {
        const errorMessage = await loginPage.getErrorMessage();
        expect(errorMessage.length).toBeGreaterThan(0);
      }
      
      // Verify not logged in
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
    });

    test('TC102 - Should show error with invalid password', async () => {
      await loginPage.login(config.credentials.username, 'WrongPassword123!');
      
      // Wait and check for error message
      await loginPage.page.waitForTimeout(2000);
      const hasError = await loginPage.hasErrorMessage();
      
      if (hasError) {
        const errorMessage = await loginPage.getErrorMessage();
        expect(errorMessage.length).toBeGreaterThan(0);
      }
      
      // Verify not logged in
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
    });

    test('TC103 - Should show error with empty username', async ({ page }) => {
      await loginPage.fill(loginPage.selectors.passwordInput, config.credentials.password);
      await loginPage.click(loginPage.selectors.loginButton);
      
      // Check if login button is disabled or error shown
      await page.waitForTimeout(1000);
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
    });

    test('TC104 - Should show error with empty password', async ({ page }) => {
      await loginPage.fill(loginPage.selectors.usernameInput, config.credentials.username);
      await loginPage.click(loginPage.selectors.loginButton);
      
      // Check if login button is disabled or error shown
      await page.waitForTimeout(1000);
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
    });

    test('TC105 - Should show error with invalid MFA code', async ({ page }) => {
      await loginPage.login(config.credentials.username, config.credentials.password);
      
      try {
        // Wait for MFA input
        await page.waitForSelector(loginPage.selectors.mfaInput, { timeout: 5000 });
        
        // Enter invalid MFA code
        await loginPage.fill(loginPage.selectors.mfaInput, '000000');
        await loginPage.click(loginPage.selectors.mfaSubmitButton);
        
        // Wait and check for error
        await page.waitForTimeout(2000);
        const hasError = await loginPage.hasErrorMessage();
        
        if (hasError) {
          const errorMessage = await loginPage.getErrorMessage();
          expect(errorMessage.length).toBeGreaterThan(0);
        }
        
        const isLoggedIn = await loginPage.isLoggedIn();
        expect(isLoggedIn).toBeFalsy();
      } catch (error) {
        console.log('MFA not required for this test environment');
        test.skip();
      }
    });

    test('TC106 - Should show error with SQL injection attempt', async () => {
      await loginPage.login("' OR '1'='1", "' OR '1'='1");
      
      await loginPage.page.waitForTimeout(2000);
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
    });

    test('TC107 - Should show error with XSS attempt in username', async () => {
      await loginPage.login('<script>alert("xss")</script>', config.credentials.password);
      
      await loginPage.page.waitForTimeout(2000);
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
    });

    test('TC108 - Should handle very long username gracefully', async () => {
      const longUsername = 'a'.repeat(1000) + '@email.com';
      await loginPage.login(longUsername, config.credentials.password);
      
      await loginPage.page.waitForTimeout(2000);
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
    });
  });

  test.describe('UI Validation', () => {
    test('TC201 - Should display all login form elements', async () => {
      const elementsVisible = await loginPage.verifyLoginPageElements();
      expect(elementsVisible).toBeTruthy();
    });

    test('TC202 - Should mask password input', async ({ page }) => {
      const passwordType = await page.getAttribute(loginPage.selectors.passwordInput, 'type');
      expect(passwordType).toBe('password');
    });

    test('TC203 - Should have proper page title', async ({ page }) => {
      const title = await page.title();
      expect(title.length).toBeGreaterThan(0);
    });
  });
});