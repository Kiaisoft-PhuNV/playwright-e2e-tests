import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import { takeScreenshot } from '../helpers/screenshot';

// Hook chạy sau tất cả các test trong file này
test.afterAll(async ({ request }) => {
    // Gọi về Server MCP của mình để dọn dẹp (optional - chỉ chạy nếu server đang chạy)
    try {
        const response = await request.post('http://localhost:3000/api/rewind-db', {
            timeout: 5000 // 5s timeout
        });
        const result = await response.json();
        console.log('Post-test cleanup status:', result);
    } catch (error) {
        // Server không chạy - không phải lỗi nghiêm trọng
        console.log('⚠️ Cleanup server not available (this is OK if running in CI without server)');
    }
});

test('Test login successfully on saucedemo.com', async ({ page }, testInfo) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Navigate
    await loginPage.navigate();

    // 2. Fill & Click Login
    await loginPage.login('standard_user', 'secret_sauce');

    // 3. Verify Redirect
    await inventoryPage.verifyOnInventoryPage();

    // 4. Verify Products > 6
    await inventoryPage.verifyProductCount(6);

    // 5. Take Screenshot (organized by test file)
    await takeScreenshot(page, testInfo, 'Test login successfully on saucedemo.com', { fullPage: true });
});