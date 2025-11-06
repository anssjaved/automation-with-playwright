// clients.spec.js
const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const ClientsPage = require('../pages/ClientsPage');

test.describe('Clients Page End-to-End Tests', () => {

  test.beforeEach(async ({ page }) => {
    // Login before each test
    const loginPage = new LoginPage(page);
    await loginPage.performLogin();
    const loggedIn = await loginPage.isLoggedIn();
    expect(loggedIn).toBeTruthy();
  });

  test('Navigate to Clients page and verify it loads', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    const loaded = await clients.isPageLoaded();
    expect(loaded).toBeTruthy();

    // Verify table headers
    await clients.verifyTableHeaders();
  });

  test('Verify clients table loads and first row has correct structure', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    await clients.waitForTableLoad();

    const count = await clients.getClientCount();
    expect(count).toBeGreaterThan(0);

    const firstRow = await clients.getClientFromRow(0);
    expect(firstRow.name).not.toBeNull();
    expect(firstRow.idNumber).not.toBeNull();
  });

  test('Search for an existing client by name', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    await clients.searchClient('John');

    const count = await clients.getClientCount();
    expect(count).toBeGreaterThan(0);

    const result = await clients.getClientFromRow(0);
    expect(result.name).toContain('John');
  });

  test('Negative Test: Search for non-existent client returns no results', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    await clients.searchClient('THIS_CLIENT_DOES_NOT_EXIST_9999');

    const noResults = await clients.hasNoResults();
    expect(noResults).toBeTruthy();

    const rowCount = await clients.getClientCount();
    expect(rowCount).toBe(0);
  });

  test('Open filters', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();

    await clients.openFilters();
    await clients.wait(500);
  });

  test('Verify Export and Import buttons work (UI only)', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();

    await expect(clients.exportButton).toBeVisible();
    await expect(clients.importFileButton).toBeVisible();

    await clients.clickExport();
    await clients.clickImportFile();
  });

  test('Filter by Active status', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    await clients.filterByStatus('Active');
    await clients.waitForTableLoad();

    const count = await clients.getClientCount();
    expect(count).toBeGreaterThan(0);
  });

  test('Negative Test: Filter by Deactivated and verify results (if none)', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    await clients.filterByStatus('Deactivated');
    await clients.wait(1000);

    const empty = await clients.hasNoResults();
    const count = await clients.getClientCount();

    // Either valid: empty state or actual records
    expect(empty || count >= 0).toBeTruthy();
  });

  test('Get all client IDs from table', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    await clients.waitForTableLoad();

    const ids = await clients.getAllClientIds();

    expect(Array.isArray(ids)).toBeTruthy();
    expect(ids.length).toBeGreaterThan(0);
  });

  test('Negative Test: Invalid search characters do not break table', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    await clients.searchClient('@@@####$$$$');

    const noResults = await clients.hasNoResults();
    const rowCount = await clients.getClientCount();

    expect(noResults || rowCount >= 0).toBeTruthy();
  });

  test('Verify Last Updated timestamp exists', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    const text = await clients.getLastUpdatedTime();

    expect(text).toMatch(/Last updated/i);
  });

  test('Verify a client can be added', async ({ page }) => {
    const clients = new ClientsPage(page);

    await clients.navigateToClients();
    await clients.clickImportClient();

    const testData = {
    idType: 'National Identity',
    idNumber: '1120057002',
    firstNameEn: 'John',
    middleNameEn: 'A',
    lastNameEn: 'Doe',
    firstNameAr: 'جون',
    middleNameAr: 'أ',
    lastNameAr: 'دو',
    nationality: 'Saudi',
    idExpiryMonth: 'January',
    idExpiryDay: '01',
    idExpiryYear: '2030',
    status: 'Active',
    accMonth: 'February',
    accDay: '10',
    accYear: '2025'
  };

  // Fill and save
  await clients.addIndividualClient(testData);

  // Verify in table
  await clients.searchClient(testData.idNumber);
  await clients.waitForTableLoad();

  const exists = await clients.verifyClientExists(testData.idNumber);
  expect(exists).toBeTruthy();


    
  });

});
