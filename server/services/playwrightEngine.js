import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { loadSettings } from '../config.js';

let activeBrowserContext = null;

export async function getBrowserContext(options = {}) {
  const settings = loadSettings();
  const userDataDir = options.userDataDir || settings.userDataDir;

  if (!fs.existsSync(userDataDir)) {
    fs.mkdirSync(userDataDir, { recursive: true });
  }

  const isHeadless = options.headful !== undefined ? !options.headful : !settings.headfulMode;

  if (!activeBrowserContext || !activeBrowserContext.pages().length) {
    activeBrowserContext = await chromium.launchPersistentContext(userDataDir, {
      headless: isHeadless,
      viewport: { width: 1280, height: 800 },
      args: [
        '--disable-blink-features=AutomationControlled',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-web-security',
      ],
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    });
  }

  return activeBrowserContext;
}

export async function closeBrowserContext() {
  if (activeBrowserContext) {
    await activeBrowserContext.close();
    activeBrowserContext = null;
  }
}

/**
 * Open a guided login window for user to log in manually to LeetCode or GFG
 */
export async function launchGuidedLogin(platformUrl) {
  const settings = loadSettings();
  const userDataDir = settings.userDataDir;

  if (!fs.existsSync(userDataDir)) {
    fs.mkdirSync(userDataDir, { recursive: true });
  }

  // Launch headful browser specifically for login
  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    viewport: { width: 1280, height: 800 },
    args: ['--disable-blink-features=AutomationControlled'],
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  });

  const page = await context.newPage();
  await page.goto(platformUrl, { waitUntil: 'domcontentloaded' });

  return { context, page };
}
