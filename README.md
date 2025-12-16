# Playwright E2E Test Server

Automated E2E testing infrastructure with Playwright, Express API server, and CI/CD integration.

## Overview

This project provides a complete E2E testing solution with:
- **Express API Server**: Trigger tests, manage test runs, and serve test artifacts
- **Playwright Tests**: Automated browser testing with Page Object Model
- **CI/CD Integration**: GitHub Actions workflow for automated test execution
- **Artifact Management**: Organized screenshots, HTML reports, and test results

## Workflow

```
Test Case → Devin (writes & pushes) → CI/CD (auto-trigger) → Setup DB → Run Tests → Cleanup DB → Artifacts → Review
```

## Quick Start

### Installation

```bash
npm install
npm run install:browsers
```

### Run Server

```bash
npm start
# Server runs on http://localhost:3000
```

### Run Tests

```bash
# Run all tests
npm test

# Run with UI
npm run test:ui

# Run with visible browser
npm run test:headed
```

## Project Structure

```
playwright-e2e-tests/
├── .github/
│   └── workflows/
│       └── playwright.yml          # GitHub Actions CI/CD workflow
│
├── src/
│   └── server.ts                    # Express API server with endpoints
│
├── tests/
│   ├── specs/                       # Test specification files
│   │   └── saucedemo.spec.ts       # Example test file
│   ├── pages/                       # Page Object Model classes
│   │   ├── login.page.ts           # Login page object
│   │   └── inventory.page.ts       # Inventory page object
│   └── helpers/                     # Test helper utilities
│       ├── screenshot.ts           # Screenshot helper functions
│       └── README.md               # Helper documentation
│
├── screenshots/                     # Test screenshots (organized by test file)
│   └── {test-file}/                # Screenshots grouped by test file
│
├── playwright-report/               # HTML test reports
├── test-results/                    # Test results (JSON, JUnit XML)
│
├── docker-compose.yml               # Docker Compose configuration
├── Dockerfile                       # Docker image definition
├── playwright.config.ts             # Playwright configuration
├── tsconfig.json                    # TypeScript configuration
└── package.json                     # Project dependencies and scripts
```

### File Descriptions

#### Configuration Files

- **`playwright.config.ts`**: Playwright test configuration (browsers, reporters, retries, etc.)
- **`tsconfig.json`**: TypeScript compiler configuration
- **`package.json`**: Node.js dependencies and npm scripts
- **`Dockerfile`**: Docker image for server deployment
- **`docker-compose.yml`**: Docker Compose setup for local development

#### Source Code

- **`src/server.ts`**: Express API server with endpoints for:
  - Test execution (`POST /api/run-tests`)
  - Test status tracking (`GET /api/test-status/:runId`)
  - Test runs listing (`GET /api/test-runs`)
  - Screenshots listing (`GET /api/screenshots`)
  - Database reset (`POST /api/rewind-db`)
  - Health check (`GET /api/health`)
  - Static file serving (screenshots, reports, test-results)

#### Test Files

- **`tests/specs/*.spec.ts`**: Test specification files (written by Devin)
- **`tests/pages/*.page.ts`**: Page Object Model classes for page interactions
- **`tests/helpers/screenshot.ts`**: Helper functions for organized screenshot management

#### CI/CD

- **`.github/workflows/playwright.yml`**: GitHub Actions workflow that:
  - Triggers on push/PR to main/master
  - Installs dependencies and Playwright browsers
  - Runs E2E tests
  - Uploads artifacts (reports, screenshots, test-results)

## API Endpoints

### Health Check
```bash
GET /api/health
```

### Trigger Tests
```bash
POST /api/run-tests
```
Returns: `{ status: 'accepted', runId: '...', message: '...' }`

### Get Test Status
```bash
GET /api/test-status/:runId
```

### List Test Runs
```bash
GET /api/test-runs
```

### List Screenshots
```bash
GET /api/screenshots
```

### Database Reset
```bash
POST /api/rewind-db
```
Note: Currently mock implementation. TODO: Implement actual database connection.

## Scripts

```bash
npm start              # Start Express server
npm run dev            # Start server with hot-reload
npm test               # Run Playwright tests
npm run test:ui        # Run tests with UI mode
npm run test:headed    # Run tests with visible browser
npm run test:debug     # Run tests in debug mode
npm run test:report    # Open test report
npm run install:browsers  # Install Playwright browsers
npm run build          # Build TypeScript
```

## Docker

### Build and Run

```bash
docker-compose up --build
```

### Manual Docker Commands

```bash
docker build -t playwright-test-server .
docker run -p 3000:3000 playwright-test-server
```

## CI/CD

The project uses GitHub Actions for continuous integration:

- **Trigger**: Automatically runs on push/PR to `main` or `master` branches
- **Execution**: Runs tests across Chromium, Firefox, and WebKit
- **Artifacts**: Uploads playwright-report, test-screenshots, and test-results
- **Retention**: Artifacts retained for 30 days

### View Results

1. Go to GitHub repository → Actions tab
2. Click on workflow run
3. Download artifacts from the Artifacts section

## Screenshot Organization

Screenshots are automatically organized by test file:

```
screenshots/
  └── {test-file-name}/
      └── {test-name}-{browser}.png
```

Example:
```
screenshots/
  └── saucedemo/
      ├── test-login-successfully-chromium.png
      ├── test-login-successfully-firefox.png
      └── test-login-successfully-webkit.png
```

## Environment Variables

Create `.env` file (optional):

```env
PORT=3000
NODE_ENV=production
```

## Tech Stack

- **Backend**: Express.js, Node.js, TypeScript
- **Testing**: Playwright
- **CI/CD**: GitHub Actions
- **Containerization**: Docker
- **Architecture**: Page Object Model

## Integration with Devin

When Devin writes and pushes test cases:

1. GitHub Actions automatically triggers
2. Tests run in CI environment
3. Results and screenshots are uploaded as artifacts
4. Results can be queried via API endpoints

## Notes

- Server runs on port 3000 by default
- Tests can run independently without server (for CI)
- Screenshots are stored in `screenshots/` directory
- Reports are generated in `playwright-report/` directory
- Test results are stored in `test-results/` directory
