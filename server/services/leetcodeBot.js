import { generateSolution } from './aiSolver.js';

export async function solveLeetCodeProblem(page, targetUrl, options = {}) {
  const { language = 'python3', logger = console.log, previousError = null, previousCode = null } = options;

  logger(`Navigating to LeetCode URL: ${targetUrl}`);
  await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(3000);

  // 1. Extract Problem Title
  let title = 'LeetCode Problem';
  try {
    const titleEl = await page.waitForSelector('div[class*="text-title"], a[class*="title"], div.flex-1 span.text-lg, span.text-title-large', { timeout: 10000 });
    title = await titleEl.innerText();
  } catch (err) {
    title = (await page.title()).replace('- LeetCode', '').trim();
  }
  logger(`Problem Title: ${title}`);

  // 2. Extract Problem Description
  let description = '';
  try {
    const descEl = await page.waitForSelector('div[data-track-load="description_content"], div.elfjS, div[class*="description"]', { timeout: 10000 });
    description = await descEl.innerText();
  } catch (err) {
    logger('Warning: Could not extract full description container, using body text snapshot.');
    description = await page.evaluate(() => document.body.innerText.substring(0, 4000));
  }

  // 3. Select Target Language in Monaco Editor if available
  await selectLeetCodeLanguage(page, language, logger);

  // 4. Extract Starter Code Stub
  const codeStub = await extractMonacoCode(page);
  logger(`Starter code extracted (${codeStub.length} chars). Generating solution via AI...`);

  // 5. Generate Solution via AI
  const solutionCode = await generateSolution({
    title,
    description,
    language,
    codeStub,
    previousError,
    previousCode,
  });

  logger(`AI Solution Code Generated. Pasting into LeetCode Monaco Editor...`);

  // 6. Write code into Monaco Editor
  await injectCodeIntoMonaco(page, solutionCode);
  await page.waitForTimeout(1500);

  // 7. Click Submit Button
  logger('Clicking Submit button...');
  try {
    const submitBtn = await page.waitForSelector(
      'button[data-e2e-locator="console-submit-button"], button:has-text("Submit"), div[class*="submit"] button',
      { timeout: 10000 }
    );
    await submitBtn.click();
  } catch (err) {
    logger('Attempting fallback click on Submit button...');
    await page.click('button:has-text("Submit")');
  }

  // Check if login prompt modal popped up
  await page.waitForTimeout(2000);
  const loginPrompt = await page.$('div:has-text("Sign in to your account"), a[href*="/accounts/login"]');
  if (loginPrompt) {
    logger('⚠️ LeetCode requested Login! Please use the "LeetCode Login" button in the top header to log in once.', 'warning');
  }

  // 8. Wait for Verdict Result
  logger('Waiting for LeetCode judge result...');
  const result = await waitForVerdict(page, logger);

  return {
    title,
    url: targetUrl,
    verdict: result.verdict, // 'Accepted', 'Wrong Answer', 'Compile Error', etc.
    code: solutionCode,
    details: result.details,
    nextUrl: result.nextUrl,
  };
}

async function selectLeetCodeLanguage(page, targetLang, logger) {
  try {
    const langMap = {
      python3: 'Python3',
      python: 'Python3',
      cpp: 'C++',
      java: 'Java',
      javascript: 'JavaScript',
      typescript: 'TypeScript',
    };
    const desiredLangText = langMap[targetLang.toLowerCase()] || 'Python3';

    const langBtn = await page.$('button:has-text("C++"), button:has-text("Python3"), button:has-text("Java"), button:has-text("JavaScript"), button[id*="language"]');
    if (langBtn) {
      const currentLang = await langBtn.innerText();
      if (!currentLang.includes(desiredLangText)) {
        await langBtn.click();
        await page.waitForTimeout(500);
        const option = await page.$(`div[role="option"]:has-text("${desiredLangText}"), li:has-text("${desiredLangText}"), div:has-text("${desiredLangText}")`);
        if (option) {
          await option.click();
          await page.waitForTimeout(1000);
          logger(`Switched language to ${desiredLangText}`);
        }
      }
    }
  } catch (err) {
    logger(`Language selection note: ${err.message}`);
  }
}

async function extractMonacoCode(page) {
  try {
    return await page.evaluate(() => {
      if (window.monaco && window.monaco.editor) {
        const editors = window.monaco.editor.getEditors();
        if (editors.length > 0) {
          return editors[0].getValue();
        }
      }
      const lines = Array.from(document.querySelectorAll('.view-line'));
      if (lines.length > 0) {
        return lines.map((l) => l.innerText).join('\n');
      }
      return '';
    });
  } catch (err) {
    return '';
  }
}

async function injectCodeIntoMonaco(page, code) {
  await page.evaluate((newCode) => {
    if (window.monaco && window.monaco.editor) {
      const editors = window.monaco.editor.getEditors();
      if (editors.length > 0) {
        editors[0].setValue(newCode);
        return;
      }
    }
  }, code);

  const editorArea = await page.$('.monaco-editor, div[class*="editor"]');
  if (editorArea) {
    await editorArea.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
  }
}

async function waitForVerdict(page, logger) {
  const startTime = Date.now();
  const maxWait = 45000;

  while (Date.now() - startTime < maxWait) {
    await page.waitForTimeout(2000);

    // 1. Target specific verdict result elements first
    const successEl = await page.$(
      'span[data-e2e-locator="submission-result"], div[class*="result-container"]:has-text("Accepted"), div:has-text("Accepted"):has-text("Runtime")'
    );
    if (successEl) {
      const text = await page.evaluate((el) => el.innerText, successEl);
      if (text.includes('Accepted')) {
        logger('🎉 Verdict: ACCEPTED!');

        let nextUrl = null;
        try {
          const nextBtn = await page.$('a[href*="/problems/"]:has-text("Next"), button:has-text("Next")');
          if (nextBtn) {
            nextUrl = await nextBtn.getAttribute('href');
            if (nextUrl && !nextUrl.startsWith('http')) {
              nextUrl = `https://leetcode.com${nextUrl}`;
            }
          }
        } catch (e) {}

        return { verdict: 'Accepted', details: text, nextUrl };
      }
    }

    // 2. Scan entire page body text for clear verdict matches
    const pageText = await page.evaluate(() => document.body.innerText);

    if (pageText.includes('Accepted') && (pageText.includes('Runtime:') || pageText.includes('Memory:'))) {
      logger('🎉 Verdict: ACCEPTED (Detected in result panel)!');
      return { verdict: 'Accepted', details: 'Accepted - All test cases passed.' };
    }

    if (pageText.includes('Wrong Answer')) {
      logger('⚠️ Verdict: Wrong Answer');
      return { verdict: 'Wrong Answer', details: 'Wrong Answer on test case.' };
    }

    if (pageText.includes('Time Limit Exceeded')) {
      logger('⚠️ Verdict: Time Limit Exceeded');
      return { verdict: 'Time Limit Exceeded', details: 'Solution exceeded execution time limit.' };
    }

    if (pageText.includes('Compile Error') || pageText.includes('Compilation Error')) {
      logger('⚠️ Verdict: Compile Error');
      return { verdict: 'Compile Error', details: 'Code failed to compile.' };
    }

    if (pageText.includes('Runtime Error')) {
      logger('⚠️ Verdict: Runtime Error');
      return { verdict: 'Runtime Error', details: 'Runtime exception occurred.' };
    }
  }

  return { verdict: 'Timeout', details: 'Judge did not return verdict within 45s' };
}
