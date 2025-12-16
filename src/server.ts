import express from 'express';
import cors from 'cors';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';

const execAsync = promisify(exec);

const app = express();
app.use(cors());
app.use(express.json());

// Middleware để serve static files (screenshots, reports)
const projectRoot = process.cwd();
app.use('/screenshots', express.static(path.join(projectRoot, 'screenshots')));
app.use('/playwright-report', express.static(path.join(projectRoot, 'playwright-report')));
app.use('/test-results', express.static(path.join(projectRoot, 'test-results')));

// Store test run status
interface TestRunStatus {
    runId: string;
    status: 'running' | 'completed' | 'failed';
    startTime: Date;
    endTime?: Date;
    results?: any;
    error?: string;
}

const testRuns = new Map<string, TestRunStatus>();

// API giả lập việc Reset Database (Gọi trước hoặc sau khi test)
app.post('/api/rewind-db', (req, res) => {
    // Trong dự án thật, code kết nối SQL sẽ nằm ở đây
    console.log('[MCP SERVER] ⚠️ Received signal to CLEAN DATABASE for environment: Staging');
    console.log('[MCP SERVER] ♻️ Database cleaned successfully!');
    
    res.json({ status: 'success', message: 'Mock DB Reset Complete' });
});

// API để trigger Playwright tests
app.post('/api/run-tests', async (req, res) => {
    const runId = `run-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    testRuns.set(runId, {
        runId,
        status: 'running',
        startTime: new Date()
    });

    // Trả về ngay runId để client có thể poll status
    res.json({ 
        status: 'accepted', 
        runId,
        message: 'Test run started. Use /api/test-status/:runId to check progress.'
    });

    // Chạy tests trong background
    runTests(runId).catch(err => {
        console.error(`[TEST RUN ${runId}] Error:`, err);
        const run = testRuns.get(runId);
        if (run) {
            run.status = 'failed';
            run.endTime = new Date();
            run.error = err.message;
        }
    });
});

// API để lấy status của test run
app.get('/api/test-status/:runId', (req, res) => {
    const { runId } = req.params;
    const run = testRuns.get(runId);
    
    if (!run) {
        return res.status(404).json({ error: 'Test run not found' });
    }
    
    res.json(run);
});

// API để lấy danh sách tất cả test runs
app.get('/api/test-runs', (req, res) => {
    const runs = Array.from(testRuns.values())
        .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
        .slice(0, 50); // Latest 50 runs
    
    res.json({ runs });
});

// API để lấy danh sách screenshots
app.get('/api/screenshots', async (req, res) => {
    try {
        const screenshotsDir = path.join(projectRoot, 'screenshots');
        const files = await fs.readdir(screenshotsDir);
        const screenshots = files
            .filter(f => f.endsWith('.png') || f.endsWith('.jpg'))
            .map(f => ({
                filename: f,
                url: `/screenshots/${f}`,
                path: path.join(screenshotsDir, f)
            }));
        
        res.json({ screenshots });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// API health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        activeRuns: Array.from(testRuns.values()).filter(r => r.status === 'running').length
    });
});

// Function để chạy Playwright tests
async function runTests(runId: string) {
    console.log(`[TEST RUN ${runId}] Starting Playwright tests...`);
    
    try {
        // Đảm bảo thư mục screenshots tồn tại
        const screenshotsDir = path.join(projectRoot, 'screenshots');
        await fs.mkdir(screenshotsDir, { recursive: true });
        
        // Chạy Playwright tests
        const { stdout, stderr } = await execAsync('npx playwright test', {
            cwd: projectRoot,
            maxBuffer: 10 * 1024 * 1024 // 10MB
        });
        
        console.log(`[TEST RUN ${runId}] Tests completed`);
        console.log(`[TEST RUN ${runId}] Output:`, stdout);
        
        if (stderr) {
            console.warn(`[TEST RUN ${runId}] Warnings:`, stderr);
        }
        
        // Đọc test results nếu có
        let results = null;
        try {
            const resultsPath = path.join(projectRoot, 'test-results', '.last-run.json');
            const resultsData = await fs.readFile(resultsPath, 'utf-8');
            results = JSON.parse(resultsData);
        } catch (err) {
            // File không tồn tại hoặc không parse được - không phải lỗi nghiêm trọng
            console.log(`[TEST RUN ${runId}] Could not read test results file`);
        }
        
        const run = testRuns.get(runId);
        if (run) {
            run.status = 'completed';
            run.endTime = new Date();
            run.results = {
                stdout,
                stderr,
                ...results
            };
        }
        
    } catch (error: any) {
        console.error(`[TEST RUN ${runId}] Test execution failed:`, error);
        const run = testRuns.get(runId);
        if (run) {
            run.status = 'failed';
            run.endTime = new Date();
            run.error = error.message;
            run.results = {
                stdout: error.stdout || '',
                stderr: error.stderr || ''
            };
        }
        throw error;
    }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Playwright Test Server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🧪 Trigger tests: POST http://localhost:${PORT}/api/run-tests`);
});