const BasePage = require('./BasePage');
const config = require('../config/env.config');
const { expect } = require('@playwright/test');

/**
 * Login Page Object Model
 * Handles all login-related actions and verifications
 */
class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    
    // Locators - Based on actual HTML structure
    this.emailInput = this.page.locator('input[name="email"]');
    this.passwordInput = this.page.locator('input[name="password"]');
    this.loginButton = this.page.locator('button[type="submit"]:has-text("Sign In")');
    this.forgotPasswordLink = this.page.locator('a[href="/forgot-password"]');
    this.errorMessage = this.page.locator('[data-slot="form-message"].text-destructive, .text-destructive');
    this.logo = this.page.locator('img[alt="Dal Logo"]');
    this.dashboardIndicator = this.page.locator('text=Dashboard').first();
  }

  /**
   * Navigate to login page
   */
  async navigateToLogin() {
    await this.navigate(config.baseUrl);
  }

  /**
   * Perform login with credentials
   * @param {string} username - Username/Email
   * @param {string} password - Password
   */
  async login(username, password) {
    await this.emailInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.waitForNavigation();
  }

  /**
   * Full login flow - uses default credentials from config
   * @param {string} username - Username/Email (optional)
   * @param {string} password - Password (optional)
   */
  async performLogin(username = null, password = null) {
    const user = username || config.credentials.username;
    const pass = password || config.credentials.password;

    await this.navigateToLogin();
    await this.wait(2000);
    await this.login(user, pass);
  }

  /**
   * Verify login success by checking URL and dashboard elements
   * @returns {Promise<boolean>}
   */
  async isLoggedIn() {
    try {
      // Wait a bit for navigation
      await this.wait(2000);
      
      // Check for common post-login indicators
      const dashboardVisible = await this.dashboardIndicator.isVisible().catch(() => false);
      
      return  dashboardVisible;
    } catch {
      return false;
    }
  }

  /**
   * Verify error message is displayed
   * @returns {Promise<string>}
   */
  async getErrorMessage() {
    await this.errorMessage.first().waitFor({ state: 'visible', timeout: 5000 });
    return await this.errorMessage.first().textContent();
  }

  /**
   * Check if error message is visible
   * @returns {Promise<boolean>}
   */
  async hasErrorMessage() {
    return await this.errorMessage.first().isVisible().catch(() => false);
  }

  /**
   * Click forgot password link
   */
  async clickForgotPassword() {
    await this.forgotPasswordLink.click();
  }

  /**
   * Logout from application
   */
  async logout() {
    await this.logoutButton.click();
    await this.waitForNavigation();
  }

  /**
   * Verify login page elements are visible
   * @returns {Promise<boolean>}
   */
  async verifyLoginPageElements() {
    await expect(this.logo).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
    await expect(this.forgotPasswordLink).toBeVisible();
    return true;
  }

  /**
   * Save authentication state
   * @param {string} path - Path to save auth state
   */
  async saveAuthState(path = config.paths.authState) {
    await this.page.context().storageState({ path });
  }

  /**
   * Load authentication state
   * @param {string} path - Path to load auth state from
   */
  static async loadAuthState(context, path = config.paths.authState) {
    await context.addCookies(require(path).cookies);
  }
}

module.exports = LoginPage;