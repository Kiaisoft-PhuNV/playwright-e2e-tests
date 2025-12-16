import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import { takeScreenshot } from '../helpers/screenshot';

test.afterAll(async ({ request }) => {
    // Cleanup: Reset database after tests (optional - only if server is running)
    try {
        const response = await request.post('http://localhost:3000/api/rewind-db', {
            timeout: 5000
        });
        const result = await response.json();
        console.log('Post-test cleanup status:', result);
    } catch (error) {
        // Server not available - OK if running in CI without server
        console.log('Cleanup server not available (OK if running in CI)');
    }
});

test('Test login successfully on saucedemo.com', async ({ page }, testInfo) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.verifyOnInventoryPage();
    await inventoryPage.verifyProductCount(6);
    
    await takeScreenshot(page, testInfo, 'Test login successfully on saucedemo.com', { fullPage: true });
});