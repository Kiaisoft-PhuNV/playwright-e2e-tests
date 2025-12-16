import path from 'path';
import { TestInfo } from '@playwright/test';
import * as fs from 'fs';

/**
 * Generate screenshot path organized by test file
 * Structure: screenshots/{test-file-name}/{test-name}-{browser}.png
 * 
 * Example:
 * - File: saucedemo.spec.ts
 * - Test: "Test login successfully"
 * - Browser: chromium
 * → screenshots/saucedemo/test-login-successfully-chromium.png
 */
export function getScreenshotPath(testInfo: TestInfo, testName: string): string {
    const testFile = testInfo.file;
    const testFileName = path.basename(testFile, '.spec.ts');
    
    const safeTestName = testName
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .substring(0, 50);
    
    const browserName = testInfo.project.name || 'unknown';
    
    return path.join(
        'screenshots',
        testFileName,
        `${safeTestName}-${browserName}.png`
    );
}

/**
 * Take screenshot with automatic path organization
 * Automatically creates directory if it doesn't exist
 * 
 * @param page - Playwright page object
 * @param testInfo - Test info from Playwright context
 * @param testName - Test case name
 * @param options - Screenshot options (fullPage, etc.)
 * @returns Path of saved screenshot
 */
export async function takeScreenshot(
    page: any,
    testInfo: TestInfo,
    testName: string,
    options?: { fullPage?: boolean }
): Promise<string> {
    const screenshotPath = getScreenshotPath(testInfo, testName);
    const dir = path.dirname(screenshotPath);
    
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    
    await page.screenshot({
        path: screenshotPath,
        fullPage: options?.fullPage ?? true
    });
    
    console.log(`Screenshot saved: ${screenshotPath}`);
    
    return screenshotPath;
}

