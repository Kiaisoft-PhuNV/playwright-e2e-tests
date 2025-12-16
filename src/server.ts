import express from 'express';
import cors from 'cors';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs/promises';

const execAsync = promisify(exec);
const app = express();
const projectRoot = process.cwd();

// Middleware
app.use(cors());
app.use(express.json());

// Static file serving
app.use('/screenshots', express.static(path.join(projectRoot, 'screenshots')));
app.use('/playwright-report', express.static(path.join(projectRoot, 'playwright-report')));
app.use('/test-results', express.static(path.join(projectRoot, 'test-results')));

// Types
interface TestRunStatus {
    runId: string;
    status: 'running' | 'completed' | 'failed';
    startTime: Date;
    endTime?: Date;
    results?: any;
    error?: string;
}

// In-memory storage for test runs
const testRuns = new Map<string, TestRunStatus>();

// API Routes

/**
 * Database reset endpoint (mock implementation)
 * TODO: Implement actual database connection and cleanup logic
 */
app.post('/api/rewind-db', (req, res) => {
    console.log('[SERVER] Database cleanup requested for Staging environment');
    res.json({ status: 'success', message: 'Mock DB Reset Complete' });
});

/**
 * Trigger Playwright test execution
 * Returns immediately with runId for status polling
 */
app.post('/api/run-tests', async (req, res) => {
    const runId = `run-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    testRuns.set(runId, {
        runId,
        status: 'running',
        startTime: new Date()
    });

    res.json({ 
        status: 'accepted', 
        runId,
        message: 'Test run started. Use /api/test-status/:runId to check progress.'
    });

    // Execute tests in background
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

/**
 * Get test run status by runId
 */
app.get('/api/test-status/:runId', (req, res) => {
    const { runId } = req.params;
    const run = testRuns.get(runId);
    
    if (!run) {
        return res.status(404).json({ error: 'Test run not found' });
    }
    
    res.json(run);
});

/**
 * Get list of all test runs (latest 50)
 */
app.get('/api/test-runs', (req, res) => {
    const runs = Array.from(testRuns.values())
        .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
        .slice(0, 50);
    
    res.json({ runs });
});

/**
 * Get list of all screenshots
 */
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

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        activeRuns: Array.from(testRuns.values()).filter(r => r.status === 'running').length
    });
});

/**
 * Execute Playwright tests in background
 */
async function runTests(runId: string) {
    console.log(`[TEST RUN ${runId}] Starting Playwright tests...`);
    
    try {
        const screenshotsDir = path.join(projectRoot, 'screenshots');
        await fs.mkdir(screenshotsDir, { recursive: true });
        
        const { stdout, stderr } = await execAsync('npx playwright test', {
            cwd: projectRoot,
            maxBuffer: 10 * 1024 * 1024
        });
        
        console.log(`[TEST RUN ${runId}] Tests completed`);
        
        if (stderr) {
            console.warn(`[TEST RUN ${runId}] Warnings:`, stderr);
        }
        
        let results = null;
        try {
            const resultsPath = path.join(projectRoot, 'test-results', '.last-run.json');
            const resultsData = await fs.readFile(resultsPath, 'utf-8');
            results = JSON.parse(resultsData);
        } catch (err) {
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

// Server startup
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
    console.log(`Trigger tests: POST http://localhost:${PORT}/api/run-tests`);
});