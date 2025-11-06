const BasePage = require('./BasePage');
const { expect } = require('@playwright/test');

/**
 * Clients Page Object Model
 * Handles all client management actions and verifications
 */
class ClientsPage extends BasePage {
  constructor(page) {
    super(page);
    
    // Locators based on the HTML structure
    this.clientsMenuItem = this.page.locator('text=Clients');
    this.pageTitle = this.page.locator('text=Clients').first();
    this.lastUpdated = this.page.locator('text=/Last updated.*/');
    
    // Action buttons
    this.exportButton = this.page.locator('button:has-text("Export")');
    this.importFileButton = this.page.locator('button:has-text("Import File")');
    this.singleEntityScreenButton = this.page.locator('button:has-text("Single Entity Screen")');
    this.importClientDropDown = this.page.locator('#radix-_r_1s_');
    this.addClientDrop = this.page.locator('#radix-_r_1t_ > div');
    
    // Search and filters
    this.searchInput = this.page.locator('input[placeholder*="Search by ID #, Name, Unified #"]');
    this.searchButton = this.page.locator('button[aria-label="search"], button:has([aria-label="search"])');
    this.sortButton = this.page.locator('button:has-text("Sort")');
    this.filtersButton = this.page.locator('button:has-text("Filters")');
    this.crossButton = this.page.locator('#radix-_r_63_ > button');
    
    // Table elements
    this.tableHeaders = this.page.locator('th');
    this.nameArabicHeader = this.page.locator('th:has-text("Name Arabic")');
    this.idNumberHeader = this.page.locator('th:has-text("ID Number")');
    this.clientStatusHeader = this.page.locator('th:has-text("Client Status")');
    this.accountOpenDateHeader = this.page.locator('th:has-text("Account Open Date")');
    
    // Table rows
    this.tableRows = this.page.locator('tbody tr');
    this.rowMenuButton = this.page.locator('button[aria-label="Row actions"], button:has([data-testid*="menu"])');
    
    // Status badges
    this.activeStatus = this.page.locator('text=Active');
    this.deactivatedStatus = this.page.locator('text=Deactivated');
    
    // Pagination
    this.paginationContainer = this.page.locator('[role="navigation"]');
    this.nextPageButton = this.page.locator('button[aria-label="Next page"]');
    this.previousPageButton = this.page.locator('button[aria-label="Previous page"]');
    
    // Empty state
    this.noResultsMessage = this.page.locator('text=No Clients Found, click on Add Client to get started!');
    
    // Modals
    this.modal = this.page.locator('[role="dialog"]');
    this.modalTitle = this.page.locator('[role="dialog"] h2');
    this.modalCloseButton = this.page.locator('[role="dialog"] button[aria-label="Close"]');
    this.modalConfirmButton = this.page.locator('[role="dialog"] button:has-text("Confirm")');
    this.modalCancelButton = this.page.locator('[role="dialog"] button:has-text("Cancel")');
    
    // URL path
    this.path = '/clients';

    // Radio buttons
    this.individualRadio = this.page.locator('#Individual');
    this.organizationRadio = this.page.getByLabel('Organization');

    // ID Type dropdown
    this.idTypeDropdown = this.page.locator('button[role="combobox"] >> span:text("ID Type")');
    this.typeDropdown = this.page.getByRole('combobox', { name: 'ID Type' });
    this.idType = this.page.getByLabel('National Identity').getByText('National Identity');

    // ID Number
    this.idNumberInput = this.page.locator('input[name="idNumber"]');

    // English name fields
    this.firstNameEn = this.page.locator('input[name="firstNameEn"]');
    this.middleNameEn = this.page.locator('input[name="middleNameEn"]');
    this.lastNameEn = this.page.locator('input[name="lastNameEn"]');

    // Arabic name fields
    this.firstNameAr = this.page.locator('input[name="firstNameAr"]');
    this.middleNameAr = this.page.locator('input[name="middleNameAr"]');
    this.lastNameAr = this.page.locator('input[name="lastNameAr"]');

    // Nationality dropdown
    this.nationalityDropdown = this.page.locator('button[role="combobox"] >> span:text("Nationality")');
    this.nationalitySelect = this.page.getByRole('option', { name: 'Saudi' });

    // ID Expiry dropdowns
    this.idMonthDropdown = this.page.locator('button[role="combobox"] >> span:text("Month")').first();
    this.idDayDropdown = this.page.locator('button[role="combobox"] >> span:text("Day")').first();
    this.idYearDropdown = this.page.locator('button[role="combobox"] >> span:text("Year")').first();

    // Status dropdown
    this.statusDropdown = this.page.getByRole('combobox', { name: 'Client Status' });
    this.status = this.page.getByRole('option', { name: 'Active' });

    // Account open date dropdowns
    this.accMonthDropdown = this.page.locator('button[role="combobox"] >> span:text("Month")').nth(1);
    this.accDayDropdown = this.page.locator('button[role="combobox"] >> span:text("Day")').nth(1);
    this.accYearDropdown = this.page.locator('button[role="combobox"] >> span:text("Year")').nth(1);

    this.addClientButton = this.page.getByRole('button', { name: 'Add Client' });
  }

  /**
   * Navigate to Clients page
   */
  async navigateToClients() {
    await this.clientsMenuItem.click();
    await this.waitForNavigation();
  }

  /**
   * Verify page is loaded
   * @returns {Promise<boolean>}
   */
  async isPageLoaded() {
    await this.pageTitle.waitFor({ state: 'visible', timeout: 10000 });
    return await this.pageTitle.isVisible();
  }

  /**
   * Search for a client
   * @param {string} searchTerm - Search query
   */
  async searchClient(searchTerm) {
    await this.searchInput.fill(searchTerm);
    await this.pressKey('Enter');
    await this.wait(1000);
  }

  /**
   * Clear search
   */
  async clearSearch() {
    await this.searchInput.fill('');
    await this.pressKey('Enter');
    await this.wait(1000);
  }

  /**
   * Get number of client rows displayed
   * @returns {Promise<number>}
   */
  async getClientCount() {
    return await this.tableRows.count();
  }

  /**
   * Get client data from a specific row
   * @param {number} rowIndex - Row index (0-based)
   * @returns {Promise<Object>}
   */
  async getClientFromRow(rowIndex = 0) {
    const row = this.tableRows.nth(rowIndex);
    const cells = row.locator('td');
    
    const client = {
      name: await cells.nth(1).textContent(),
      nameArabic: await cells.nth(2).textContent(),
      idNumber: await cells.nth(3).textContent(),
      status: await cells.nth(4).textContent(),
      accountOpenDate: await cells.nth(5).textContent()
    };
    
    return client;
  }

  /**
   * Helper to extract value next to a label
   * @param {string} label - Label text
   * @returns {Promise<string>}
   */
  async extractLabelValue(label) {
    try {
      const labelLocator = this.page.locator(`text=${label}`);
      const parent = labelLocator.locator('..');
      const text = await parent.textContent();
      return text.replace(label, '').trim();
    } catch {
      return null;
    }
  }

  /**
   * Click on a specific client row
   * @param {number} rowIndex - Row index (0-based)
   */
  async clickClientRow(rowIndex = 0) {
    await this.tableRows.nth(rowIndex).click();
    await this.wait(500);
  }

  /**
   * Open row menu (three dots)
   * @param {number} rowIndex - Row index (0-based)
   */
  async openRowMenu(rowIndex = 0) {
    const row = this.tableRows.nth(rowIndex);
    const menuButton = row.locator(this.rowMenuButton);
    
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await this.wait(300);
    }
  }

  /**
   * Click Export button
   */
  async clickExport() {
    await this.exportButton.click();
    await this.wait(1000);
  }

  /**
   * Click Import File button
   */
  async clickImportFile() {
    await this.importFileButton.click();
    await this.wait(500);
  }

  /**
   * Click Single Entity Screen button
   */
  async clickSingleEntityScreen() {
    await this.singleEntityScreenButton.click();
    await this.wait(500);
  }

  /**
   * Open filters panel
   */
  async openFilters() {
    await this.filtersButton.click();
    await this.wait(500);
  }

  /**
   * Verify client exists in table
   * @param {string} clientName - Client name to verify
   * @returns {Promise<boolean>}
   */
  async verifyClientExists(clientName) {
    const clientLocator = this.page.locator(`td:has-text("${clientName}")`);
    return await clientLocator.count() > 0;
  }

  /**
   * Verify client status
   * @param {string} clientName - Client name
   * @param {string} expectedStatus - Expected status
   */
  async verifyClientStatus(clientName, expectedStatus) {
    await this.searchClient(clientName);
    const statusLocator = this.page.locator(`tr:has-text("${clientName}") >> text=${expectedStatus}`);
    await expect(statusLocator).toBeVisible();
  }

  /**
   * Get all client IDs from current page
   * @returns {Promise<string[]>}
   */
  async getAllClientIds() {
    const count = await this.tableRows.count();
    const ids = [];
    
    for (let i = 0; i < count; i++) {
      const row = this.tableRows.nth(i);
      const cells = row.locator('td');
      const id = await cells.nth(3).textContent();
      if (id) ids.push(id.trim());
    }
    
    return ids;
  }

  /**
   * Filter clients by status
   * @param {string} status - Status to filter by
   */
  async filterByStatus(status) {
    await this.openFilters();
    await this.page.locator(`button:has-text("${status}")`).click();
    await this.wait(1000);
  }

  /**
   * Verify no results message is displayed
   * @returns {Promise<boolean>}
   */
  async hasNoResults() {
    return await this.noResultsMessage.isVisible().catch(() => false);
  }

  /**
   * Get last updated timestamp
   * @returns {Promise<string>}
   */
  async getLastUpdatedTime() {
    return await this.lastUpdated.textContent();
  }

  /**
   * Verify page title
   */
  async verifyPageTitle() {
    await expect(this.pageTitle).toBeVisible();
    await expect(this.pageTitle).toHaveText('Clients');
  }

  /**
   * Wait for table to load
   */
  async waitForTableLoad() {
    await this.tableRows.first().waitFor({ state: 'visible', timeout: 10000 });
    await this.wait(500);
  }

  /**
   * Verify table headers are displayed
   * @returns {Promise<boolean>}
   */
  async verifyTableHeaders() {
    await expect(this.nameArabicHeader).toBeVisible();
    await expect(this.idNumberHeader).toBeVisible();
    await expect(this.clientStatusHeader).toBeVisible();
    await expect(this.accountOpenDateHeader).toBeVisible();
    return true;
  }

  /**
   * Get client by ID Number
   * @param {string} idNumber - Client ID number
   * @returns {Promise<Object|null>}
   */
  async getClientById(idNumber) {
    await this.searchClient(idNumber);
    await this.wait(1000);
    
    const count = await this.getClientCount();
    if (count === 0) return null;
    
    return await this.getClientFromRow(0);
  }

  async clickImportClient() {
    await this.wait(2000);
    await this.importClientDropDown.click();
    await this.addClientDrop.click();
  }

  /**
   * Fill English + Arabic names
   */
  async fillNames(data) {
    await this.firstNameEn.fill(data.firstNameEn);
    await this.middleNameEn.fill(data.middleNameEn);
    await this.lastNameEn.fill(data.lastNameEn);

    await this.firstNameAr.fill(data.firstNameAr);
    await this.middleNameAr.fill(data.middleNameAr);
    await this.lastNameAr.fill(data.lastNameAr);
  }

  /**
   * Select ID expiry date
   */
  async selectIdExpiry(month, day, year) {
    await this.idMonthDropdown.click();
    await this.selectOption(month);

    await this.idDayDropdown.click();
    await this.selectOption(day);

    await this.idYearDropdown.click();
    await this.selectOption(year);
  }

  /**
   * Select account open date
   */
  async selectAccountOpenDate(month, day, year) {
    await this.accMonthDropdown.click();
    await this.selectOption(month);

    await this.accDayDropdown.click();
    await this.selectOption(day);

    await this.accYearDropdown.click();
    await this.selectOption(year);
  }

  /**
   * Main method to add an Individual client
   */
  async addIndividualClient(data) {
    // Select Individual
    await this.individualRadio.click();

    // ID Type
    await this.typeDropdown.click();
    await this.idType.click();

    // ID Number
    await this.idNumberInput.fill(data.idNumber);

    // Names
    await this.fillNames(data);

    // Nationality
    await this.nationalityDropdown.click();
    await this.nationalitySelect.click();

    // ID Expiration
    //await this.selectIdExpiry(data.idExpiryMonth, data.idExpiryDay, data.idExpiryYear);

    // Client Status
    await this.statusDropdown.click();
    await this.status.click();

    // Account open date
    //await this.selectAccountOpenDate(data.accMonth, data.accDay, data.accYear);

    // Save
    await this.addClientButton.click();

    // Wait for response + table refresh
    await this.page.waitForTimeout(2000);
  }

}

module.exports = ClientsPage;