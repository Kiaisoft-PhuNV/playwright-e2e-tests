import path from 'path';
import { TestInfo } from '@playwright/test';
import * as fs from 'fs';

/**
 * Helper function để generate screenshot path theo cấu trúc:
 * screenshots/{test-file-name}/{test-name}-{browser}.png
 * 
 * Ví dụ:
 * - File: saucedemo.spec.ts
 * - Test: "Test login successfully"
 * - Browser: chromium
 * → screenshots/saucedemo/test-login-successfully-chromium.png
 */
export function getScreenshotPath(testInfo: TestInfo, testName: string): string {
    // Lấy test file name từ testInfo
    const testFile = testInfo.file;
    const testFileName = path.basename(testFile, '.spec.ts');
    
    // Tạo safe test name (loại bỏ ký tự đặc biệt, lowercase, replace spaces)
    const safeTestName = testName
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .substring(0, 50); // Giới hạn độ dài
    
    // Lấy browser/project name từ testInfo
    const browserName = testInfo.project.name || 'unknown';
    
    // Tạo path: screenshots/{test-file}/{test-name}-{browser}.png
    const screenshotPath = path.join(
        'screenshots',
        testFileName,
        `${safeTestName}-${browserName}.png`
    );
    
    return screenshotPath;
}

/**
 * Helper function để take screenshot với path tự động
 * Tự động tạo folder nếu chưa có
 * 
 * Usage:
 * test('My test', async ({ page }, testInfo) => {
 *   await takeScreenshot(page, testInfo, 'My test name');
 * });
 */
export async function takeScreenshot(
    page: any,
    testInfo: TestInfo,
    testName: string,
    options?: { fullPage?: boolean }
): Promise<string> {
    const screenshotPath = getScreenshotPath(testInfo, testName);
    
    // Đảm bảo folder tồn tại
    const dir = path.dirname(screenshotPath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    
    await page.screenshot({
        path: screenshotPath,
        fullPage: options?.fullPage ?? true
    });
    
    console.log(`📸 Screenshot saved: ${screenshotPath}`);
    
    return screenshotPath;
}

