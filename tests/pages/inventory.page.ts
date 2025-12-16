import { type Page, type Locator, expect } from '@playwright/test';

export class InventoryPage {
    readonly page: Page;
    readonly inventoryItems: Locator;

    constructor(page: Page) {
        this.page = page;
        this.inventoryItems = page.locator('.inventory_item');
    }

    async verifyOnInventoryPage() {
        await expect(this.page).toHaveURL(/.*inventory.html/);
    }

    async verifyProductCount(minCount: number) {
        const count = await this.inventoryItems.count();
        expect(count).toBeGreaterThanOrEqual(minCount);
        console.log(`✅ Verified: Found ${count} products (Min required: ${minCount})`);
    }
}