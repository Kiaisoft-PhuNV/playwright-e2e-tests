# Playwright E2E Test Server

Server tự động hóa test với Playwright, hỗ trợ trigger tests qua API và báo cáo kết quả.

## 🎯 Mục đích

Flow hoạt động:
1. **Devin** viết test case → push lên repo
2. **Playwright** tự động chạy tests
3. **Server** báo cáo kết quả, screenshots, reports

## 🚀 Cài đặt

```bash
# Install dependencies
npm install

# Install Playwright browsers
npm run install:browsers
```

## 📝 Scripts

```bash
# Chạy server
npm start

# Chạy server với hot-reload (development)
npm run dev

# Chạy tests
npm test

# Chạy tests với UI
npm run test:ui

# Chạy tests với browser visible
npm run test:headed

# Xem test report
npm run test:report
```

## 🔌 API Endpoints

### Health Check
```bash
GET /api/health
```

### Trigger Tests
```bash
POST /api/run-tests
```

Response:
```json
{
  "status": "accepted",
  "runId": "run-1234567890-abc123",
  "message": "Test run started. Use /api/test-status/:runId to check progress."
}
```

### Check Test Status
```bash
GET /api/test-status/:runId
```

Response:
```json
{
  "runId": "run-1234567890-abc123",
  "status": "completed",
  "startTime": "2024-01-01T00:00:00.000Z",
  "endTime": "2024-01-01T00:05:00.000Z",
  "results": { ... }
}
```

### List All Test Runs
```bash
GET /api/test-runs
```

### List Screenshots
```bash
GET /api/screenshots
```

### Database Reset (Mock)
```bash
POST /api/rewind-db
```

## 🐳 Docker

```bash
# Build và chạy với Docker Compose
docker-compose up --build

# Hoặc build Docker image
docker build -t playwright-test-server .
docker run -p 3000:3000 playwright-test-server
```

## 🔄 CI/CD

GitHub Actions workflow tự động:
- Chạy tests khi có push/PR
- Upload test reports
- Upload screenshots
- Upload test results

## 📁 Cấu trúc Project

```
.
├── src/
│   └── server.ts          # Express server với API endpoints
├── tests/
│   ├── specs/             # Test files
│   └── pages/             # Page Object Model
├── screenshots/           # Screenshots từ tests
├── playwright-report/     # HTML test reports
├── test-results/          # Test results (JSON, JUnit)
└── playwright.config.ts   # Playwright configuration
```

## 🧪 Ví dụ sử dụng

### 1. Start server
```bash
npm start
```

### 2. Trigger tests từ API
```bash
curl -X POST http://localhost:3000/api/run-tests
```

### 3. Check status
```bash
curl http://localhost:3000/api/test-status/run-1234567890-abc123
```

### 4. Xem screenshots
Truy cập: `http://localhost:3000/screenshots/`

## 📊 Tích hợp với Devin

Khi Devin push test cases lên repo:
1. GitHub Actions tự động trigger
2. Tests chạy trong CI
3. Results và screenshots được upload
4. Có thể query qua API để lấy kết quả

## ⚙️ Environment Variables

Tạo file `.env` (optional):
```
PORT=3000
NODE_ENV=production
```

## 📝 Notes

- Server chạy trên port 3000 (mặc định)
- Tests có thể chạy độc lập không cần server (cho CI)
- Screenshots được lưu trong `screenshots/`
- Reports được generate trong `playwright-report/`

