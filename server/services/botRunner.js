import { getBrowserContext, closeBrowserContext } from './playwrightEngine.js';
import { solveLeetCodeProblem } from './leetcodeBot.js';
import { solveGFGProblem } from './gfgBot.js';
import { loadSettings } from '../config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HISTORY_FILE = path.join(__dirname, '../submission_history.json');

class BotRunner {
  constructor() {
    this.status = 'idle'; // 'idle', 'running', 'paused', 'stopping'
    this.currentProblemIndex = 0;
    this.totalProblemsProcessed = 0;
    this.logs = [];
    this.history = this.loadHistory();
    this.abortRequested = false;
    this.subscribers = new Set();
  }

  loadHistory() {
    try {
      if (fs.existsSync(HISTORY_FILE)) {
        return JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'));
      }
    } catch (e) {
      console.error('Failed to load history file:', e);
    }
    return [];
  }

  saveHistory(item) {
    try {
      this.history.unshift(item);
      if (this.history.length > 100) this.history = this.history.slice(0, 100);
      fs.writeFileSync(HISTORY_FILE, JSON.stringify(this.history, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save history file:', e);
    }
  }

  subscribe(ws) {
    this.subscribers.add(ws);
    // Send initial status and history snapshot
    ws.send(JSON.stringify({ type: 'INIT_STATE', status: this.status, logs: this.logs, history: this.history }));
  }

  unsubscribe(ws) {
    this.subscribers.delete(ws);
  }

  broadcast(message) {
    const payload = typeof message === 'string' ? message : JSON.stringify(message);
    for (const client of this.subscribers) {
      if (client.readyState === 1) { // OPEN
        client.send(payload);
      }
    }
  }

  log(msg, type = 'info') {
    const logEntry = {
      id: Date.now() + Math.random().toString(36).substr(2, 4),
      timestamp: new Date().toLocaleTimeString(),
      text: msg,
      type, // 'info', 'success', 'warning', 'error', 'system'
    };
    this.logs.push(logEntry);
    if (this.logs.length > 500) this.logs.shift();

    console.log(`[${logEntry.timestamp}] [${type.toUpperCase()}] ${msg}`);
    this.broadcast({ type: 'LOG', data: logEntry });
  }

  updateStatus(newStatus) {
    this.status = newStatus;
    this.broadcast({ type: 'STATUS', status: this.status });
  }

  async startRun(options) {
    if (this.status === 'running') {
      this.log('Bot is already running.', 'warning');
      return;
    }

    this.abortRequested = false;
    this.updateStatus('running');

    const settings = loadSettings();
    const {
      platform = 'leetcode', // 'leetcode' or 'gfg'
      urls = [], // Array of URLs to solve
      language = settings.defaultLanguage || 'python3',
      maxProblems = 5,
      autoNext = false,
      submissionDelayMs = settings.submissionDelayMs || 3000,
      maxRetries = settings.maxRetriesPerProblem || 2,
    } = options;

    this.log(`🚀 Starting Bot Run for platform [${platform.toUpperCase()}]`, 'system');
    this.log(`Config: Language: ${language} | Max Problems: ${maxProblems} | Retries: ${maxRetries}`, 'info');

    let browserContext;
    try {
      browserContext = await getBrowserContext();
      const page = await browserContext.newPage();

      let remainingQueue = [...urls];
      let solvedCount = 0;
      let currentUrl = remainingQueue.shift();

      while (currentUrl && solvedCount < maxProblems && !this.abortRequested) {
        this.log(`--------------------------------------------------`, 'system');
        this.log(`Processing Problem (${solvedCount + 1}/${maxProblems}): ${currentUrl}`, 'info');

        let attempts = 0;
        let success = false;
        let lastError = null;
        let lastCode = null;
        let result = null;

        while (attempts <= maxRetries && !success && !this.abortRequested) {
          if (attempts > 0) {
            this.log(`🔁 Retry attempt ${attempts}/${maxRetries} for problem...`, 'warning');
          }

          try {
            if (platform.toLowerCase() === 'gfg') {
              result = await solveGFGProblem(page, currentUrl, {
                language,
                logger: (msg) => this.log(msg, 'info'),
                previousError: lastError,
                previousCode: lastCode,
              });
            } else {
              result = await solveLeetCodeProblem(page, currentUrl, {
                language,
                logger: (msg) => this.log(msg, 'info'),
                previousError: lastError,
                previousCode: lastCode,
              });
            }

            if (result.verdict === 'Accepted') {
              success = true;
              solvedCount++;
              this.log(`✅ Problem "${result.title}" solved successfully!`, 'success');

              const historyItem = {
                id: Date.now().toString(),
                platform,
                title: result.title,
                url: currentUrl,
                verdict: 'Accepted',
                language,
                code: result.code,
                timestamp: new Date().toISOString(),
              };
              this.saveHistory(historyItem);
              this.broadcast({ type: 'HISTORY_ADD', data: historyItem });

              // Auto-Next URL handling
              if (autoNext && result.nextUrl) {
                this.log(`🔗 Auto-Next found: ${result.nextUrl}`, 'info');
                remainingQueue.push(result.nextUrl);
              }
            } else {
              lastError = result.details;
              lastCode = result.code;
              attempts++;
              this.log(`❌ Verdict: ${result.verdict}. Details: ${result.details?.substring(0, 120)}...`, 'error');

              const historyItem = {
                id: Date.now().toString(),
                platform,
                title: result.title || 'Problem',
                url: currentUrl,
                verdict: result.verdict,
                language,
                code: result.code,
                timestamp: new Date().toISOString(),
              };
              this.saveHistory(historyItem);
              this.broadcast({ type: 'HISTORY_ADD', data: historyItem });
            }
          } catch (err) {
            attempts++;
            lastError = err.message;
            this.log(`🚨 Error executing solver: ${err.message}`, 'error');
          }
        }

        if (this.abortRequested) {
          this.log('🛑 Execution aborted by user.', 'warning');
          break;
        }

        // Delay between problems to mimic human behavior
        if (remainingQueue.length > 0 && solvedCount < maxProblems) {
          this.log(`Waiting ${submissionDelayMs / 1000}s delay before next problem...`, 'info');
          await new Promise((resolve) => setTimeout(resolve, submissionDelayMs));
        }

        currentUrl = remainingQueue.shift();
      }

      this.log(`🎉 Session finished. Total problems solved: ${solvedCount}`, 'system');
    } catch (err) {
      this.log(`Fatal Runner Error: ${err.message}`, 'error');
    } finally {
      this.updateStatus('idle');
    }
  }

  async stopRun() {
    if (this.status === 'running') {
      this.abortRequested = true;
      this.log('Stopping bot execution...', 'warning');
      this.updateStatus('stopping');
    }
  }

  clearLogs() {
    this.logs = [];
    this.broadcast({ type: 'CLEAR_LOGS' });
  }
}

export const botRunner = new BotRunner();
