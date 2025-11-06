# Playwright Client Management Test Automation

A comprehensive test automation framework for the Client Management System using Playwright with JavaScript and Page Object Model.

## 📁 Project Structure

```
playwright-client-management/
├── config/
│   └── env.config.js          # Environment configuration
├── pages/
│   ├── BasePage.js            # Base page object with common methods
│   ├── LoginPage.js           # Login page object
│   └── ClientsPage.js         # Clients page object
├── tests/
│   ├── auth.spec.js           # Authentication tests
│   └── clients.spec.js        # Client management tests
├── .env                       # Environment variables (local)
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore file
├── playwright.config.js       # Playwright configuration
├── package.json               # NPM dependencies and scripts
└── README.md                  # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd playwright-client-management
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Playwright browsers:**
   ```bash
   npm run install:browsers
   ```

4. **Configure environment variables:**
   
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your credentials:
   ```env
   BASE_URL=https://qa-getdal-2a.getdal.sa/
   USERNAME=your-email@example.com
   PASSWORD=YourPassword123!
   MFA_SECRET=YOUR_MFA_SECRET_KEY
   HEADLESS=false
   ```

### Setting Up MFA (Optional)

If your application uses MFA with TOTP (Time-based One-Time Password):

1. During MFA setup, save the secret key (usually shown as a text string)
2. Add it to your `.env` file as `MFA_SECRET`
3. The framework will automatically generate TOTP codes

## 🧪 Running Tests

### Run All Tests
```bash
npm test
```

### Run Specific Test Suites
```bash
# Authentication tests only
npm run test:auth

# Client management tests only
npm run test:clients
```

### Run Tests in Different Modes
```bash
# Headed mode (see browser)
npm run test:headed

# Debug mode
npm run test:debug

# UI mode (interactive)
npm run test:ui
```

### Run Tests on Specific Browsers
```bash
# Chrome
npm run test:chrome

# Firefox
npm run test:firefox

# Safari (WebKit)
npm run test:webkit
```

### Parallel vs Sequential Execution
```bash
# Run tests in parallel (faster)
npm run test:parallel

# Run tests sequentially (safer)
npm run test:sequential
```

## 📊 Test Reports

After test execution, view the HTML report:
```bash
npm run test:report
```

Reports are generated in:
- `playwright-report/` - HTML report
- `test-results/` - Test artifacts (screenshots, videos, traces)

## 📝 Test Coverage

### Authentication Tests (`tests/auth.spec.js`)

**Positive Tests:**
- ✅ TC001: Login with valid credentials
- ✅ TC002: Login with MFA
- ✅ TC003: Session persistence after reload
- ✅ TC004: Save and load authentication state

**Negative Tests:**
- ❌ TC101: Invalid username
- ❌ TC102: Invalid password
- ❌ TC103: Empty username
- ❌ TC104: Empty password
- ❌ TC105: Invalid MFA code
- ❌ TC106: SQL injection attempt
- ❌ TC107: XSS attempt in username
- ❌ TC108: Very long username

**UI Validation:**
- 🎨 TC201: Display all form elements
- 🎨 TC202: Password masking
- 🎨 TC203: Page title verification

### Client Management Tests (`tests/clients.spec.js`)

**Page Load & UI (TC301-TC307):**
- Page loading
- Title verification
- Table headers
- Action buttons
- Search and filter UI

**Client Listing (TC401-TC405):**
- Display clients in table
- Client data accuracy
- Row expansion
- Status badges

**Search Functionality (TC501-TC608):**
- Search by name, ID, status
- Partial search
- Clear search
- Case insensitivity
- Special characters handling
- SQL injection prevention
- XSS prevention
- Unicode support

**Row Interactions (TC701-TC704):**
- Expand/collapse rows
- Multiple expansions
- Detail display

**Action Buttons (TC801-TC805):**
- Export functionality
- Import functionality
- Single entity screen
- Filters panel
- Sort panel

**Data Validation (TC901-TC903):**
- ID number format
- Status values
- Name validation

**Performance (TC1001-TC1003):**
- Page load time
- Rapid search handling
- Page refresh

## 🏗️ Page Object Model

### BasePage
Common methods for all pages:
- Navigation
- Element interactions (click, fill, getText)
- Visibility checks
- Waits and timeouts
- Screenshots

### LoginPage
Login-specific methods:
- `login(username, password)` - Basic login
- `loginWithMFA(username, password, mfaSecret)` - Login with MFA
- `completeMFA(secret)` - Complete MFA verification
- `isLoggedIn()` - Check login status
- `logout()` - Logout

### ClientsPage
Client management methods:
- `navigateToClients()` - Go to clients page
- `searchClient(searchTerm)` - Search for clients
- `getClientCount()` - Get number of clients
- `getClientFromRow(index)` - Get client data
- `expandClientRow(index)` - Expand client details
- `clickExport()` - Export clients
- `filterByStatus(status)` - Filter by status

## 🔧 Configuration

### Environment Configuration (`config/env.config.js`)
Centralizes all configuration:
- Base URL
- Credentials
- Test settings
- Browser configuration
- Test data

### Playwright Configuration (`playwright.config.js`)
- Timeout settings
- Parallel execution
- Retry logic
- Reporting options
- Browser projects
- Screenshot/video settings

## 🔐 Security Testing

The framework includes tests for common security vulnerabilities:
- SQL Injection attempts
- XSS (Cross-Site Scripting) attempts
- Input validation
- Special character handling
- Long input handling

## 🐛 Debugging

### Debug Mode
```bash
npm run test:debug
```

### UI Mode (Recommended)
```bash
npm run test:ui
```

### Screenshots and Videos
- Screenshots: Captured on failure (configured in `playwright.config.js`)
- Videos: Retained on failure
- Location: `test-results/`

### Traces
View detailed traces of failed tests:
```bash
npx playwright show-trace test-results/<trace-file>.zip
```

## 📚 Best Practices

1. **Page Object Model:** All page interactions through page objects
2. **Test Data Separation:** Test data in separate files
3. **Environment Configuration:** Use environment variables
4. **Descriptive Test Names:** Clear test case IDs and descriptions
5. **Independent Tests:** Each test can run independently
6. **Clean Setup/Teardown:** Proper before/after hooks
7. **Assertions:** Clear and meaningful assertions
8. **Error Handling:** Graceful error handling
9. **Documentation:** Well-documented code

## 🔄 CI/CD Integration

The framework is CI/CD ready. Example GitHub Actions:

```yaml
name: Playwright Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - name: Install dependencies
        run: npm ci
      - name: Install Playwright Browsers
        run: npx playwright install --with-deps
      - name: Run tests
        run: npm test
        env:
          BASE_URL: ${{ secrets.BASE_URL }}
          USERNAME: ${{ secrets.USERNAME }}
          PASSWORD: ${{ secrets.PASSWORD }}
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## 📈 Test Metrics

Current test coverage:
- **Authentication:** 12 test cases
- **Client Management:** 45+ test cases
- **Total:** 57+ comprehensive test cases

## 🤝 Contributing

1. Follow the existing code structure
2. Add tests for new features
3. Update documentation
4. Ensure all tests pass
5. Follow naming conventions

## 📄 License

ISC

## 📞 Support

For issues or questions, please refer to:
- Playwright Documentation: https://playwright.dev
- Project Issues: [Create an issue]

---

**Note:** Remember to never commit `.env` file with real credentials to version control.