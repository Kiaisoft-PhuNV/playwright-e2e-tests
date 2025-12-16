# Screenshot Helper

Helper function để organize screenshots theo test file và browser.

## 📁 Cấu trúc Screenshots

Screenshots được organize theo cấu trúc:
```
screenshots/
  ├── {test-file-name}/
  │   ├── {test-name}-{browser}.png
  │   └── ...
  └── ...
```

**Ví dụ:**
```
screenshots/
  ├── saucedemo/
  │   ├── test-login-successfully-on-saucedemocom-chromium.png
  │   ├── test-login-successfully-on-saucedemocom-firefox.png
  │   └── test-login-successfully-on-saucedemocom-webkit.png
  ├── homepage/
  │   └── test-load-page-chromium.png
  └── checkout/
      └── test-checkout-flow-chromium.png
```

## 🚀 Cách sử dụng

### Basic Usage

```typescript
import { test } from '@playwright/test';
import { takeScreenshot } from '../helpers/screenshot';

test('My test case', async ({ page }, testInfo) => {
    // ... test code ...
    
    // Take screenshot (tự động organize theo test file)
    await takeScreenshot(
        page, 
        testInfo, 
        'My test case',
        { fullPage: true }
    );
});
```

### Ví dụ thực tế

```typescript
import { test } from '@playwright/test';
import { takeScreenshot } from '../helpers/screenshot';
import { LoginPage } from '../pages/login.page';

test('Test login successfully', async ({ page }, testInfo) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.navigate();
    await loginPage.login('user', 'pass');
    
    // Screenshot sẽ được lưu tại:
    // screenshots/saucedemo/test-login-successfully-chromium.png
    await takeScreenshot(page, testInfo, 'Test login successfully', {
        fullPage: true
    });
});
```

## 📋 API

### `takeScreenshot(page, testInfo, testName, options?)`

Take screenshot với path tự động.

**Parameters:**
- `page`: Playwright Page object
- `testInfo`: TestInfo từ Playwright test context
- `testName`: Tên test case (sẽ được normalize thành safe filename)
- `options?`: Optional options
  - `fullPage?: boolean` - Chụp full page (default: `true`)

**Returns:** `Promise<string>` - Path của screenshot đã lưu

### `getScreenshotPath(testInfo, testName)`

Generate screenshot path (không take screenshot).

**Parameters:**
- `testInfo`: TestInfo từ Playwright test context
- `testName`: Tên test case

**Returns:** `string` - Path của screenshot

## ✨ Lợi ích

1. **Organized**: Screenshots được organize theo test file
2. **Easy to find**: Dễ tìm screenshot của test case cụ thể
3. **Browser-specific**: Mỗi browser có screenshot riêng
4. **Auto-create folders**: Tự động tạo folder nếu chưa có
5. **CI/CD friendly**: Dễ download và xem trong artifacts

## 📊 Ví dụ với nhiều test files

Khi bạn có nhiều test files:

```
tests/specs/
  ├── saucedemo.spec.ts
  ├── homepage.spec.ts
  └── checkout.spec.ts
```

Screenshots sẽ được organize:

```
screenshots/
  ├── saucedemo/
  │   ├── test-login-chromium.png
  │   └── test-logout-chromium.png
  ├── homepage/
  │   ├── test-load-chromium.png
  │   └── test-navigation-chromium.png
  └── checkout/
      └── test-checkout-chromium.png
```

## 🔍 Tìm Screenshots

### Trong CI/CD Artifacts

1. Download artifact `test-screenshots`
2. Extract file
3. Navigate đến folder của test file bạn muốn xem
4. Xem screenshots theo browser

### Trong Local

```bash
# Xem tất cả screenshots của test file cụ thể
ls screenshots/saucedemo/

# Xem screenshot của browser cụ thể
ls screenshots/saucedemo/*chromium.png
```

## 💡 Tips

1. **Test name**: Dùng tên test case rõ ràng, sẽ được normalize thành filename
2. **Full page**: Mặc định là `true`, set `false` nếu chỉ cần viewport
3. **Multiple screenshots**: Có thể gọi `takeScreenshot` nhiều lần trong 1 test
4. **File size**: Screenshots full page có thể lớn, cân nhắc khi có nhiều tests

