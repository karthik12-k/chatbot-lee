import { generateSolution } from './aiSolver.js';

export async function solveGFGProblem(page, targetUrl, options = {}) {
  const { language = 'python3', logger = console.log, previousError = null, previousCode = null } = options;

  logger(`Navigating to GeeksforGeeks URL: ${targetUrl}`);
  await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(3000);

  // 1. Extract Problem Title
  let title = 'GeeksforGeeks Problem';
  try {
    const titleEl = await page.waitForSelector('h3.problem-tab_title, div[class*="problem-title"], h1', { timeout: 10000 });
    title = await titleEl.innerText();
  } catch (err) {
    title = (await page.title()).replace('- GeeksforGeeks', '').trim();
  }
  logger(`Problem Title: ${title}`);

  // 2. Extract Problem Description
  let description = '';
  try {
    const descEl = await page.waitForSelector('div.problem-statement, div[class*="problemStatement"], div.problems_problem_content__3ff3k', { timeout: 10000 });
    description = await descEl.innerText();
  } catch (err) {
    logger('Warning: Could not extract full GFG description container, fallback to page text.');
    description = await page.evaluate(() => document.body.innerText.substring(0, 4000));
  }

  // 3. Select Target Language in GFG Editor
  await selectGFGLanguage(page, language, logger);

  // 4. Extract Starter Code Stub
  const codeStub = await extractGFGCode(page);
  logger(`GFG Code Stub extracted (${codeStub.length} chars). Generating solution via AI...`);

  // 5. Generate Solution via AI
  const solutionCode = await generateSolution({
    title,
    description,
    language,
    codeStub,
    previousError,
    previousCode,
  });

  logger(`AI Solution Generated. Injecting into GFG Code Editor...`);

  // 6. Inject code into GFG Editor
  await injectCodeIntoGFG(page, solutionCode);
  await page.waitForTimeout(1500);

  // 7. Click Submit Button
  logger('Clicking Submit button on GFG...');
  try {
    const submitBtn = await page.waitForSelector('button:has-text("Submit"), div.problems_submit_button__2pA0m button', { timeout: 10000 });
    await submitBtn.click();
  } catch (err) {
    logger('Error finding Submit button. Attempting click by class selector...');
    await page.click('.ui.button.submit-btn, button[class*="submit"]');
  }

  // 8. Wait for Verdict Result
  logger('Waiting for GeeksforGeeks judge verdict...');
  const result = await waitForGFGVerdict(page, logger);

  return {
    title,
    url: targetUrl,
    verdict: result.verdict,
    code: solutionCode,
    details: result.details,
    nextUrl: result.nextUrl,
  };
}

async function selectGFGLanguage(page, targetLang, logger) {
  try {
    const langMap = {
      python3: 'Python3',
      python: 'Python3',
      cpp: 'C++',
      java: 'Java',
      javascript: 'JavaScript',
    };
    const desiredLangText = langMap[targetLang.toLowerCase()] || 'Python3';

    // Click language dropdown button in GFG layout
    const langDropdown = await page.$('div[class*="language-dropdown"], div.divider.text, button[class*="lang"]');
    if (langDropdown) {
      await langDropdown.click();
      await page.waitForTimeout(500);
      const option = await page.$(`div.item:has-text("${desiredLangText}"), li:has-text("${desiredLangText}")`);
      if (option) {
        await option.click();
        await page.waitForTimeout(1000);
        logger(`Selected GFG language: ${desiredLangText}`);
      }
    }
  } catch (err) {
    logger(`GFG language selection note: ${err.message}`);
  }
}

async function extractGFGCode(page) {
  try {
    return await page.evaluate(() => {
      // Ace Editor or Monaco Editor check on GFG
      if (window.ace) {
        const editor = window.ace.edit(document.querySelector('.ace_editor'));
        if (editor) return editor.getValue();
      }
      if (window.monaco && window.monaco.editor) {
        const editors = window.monaco.editor.getEditors();
        if (editors.length > 0) return editors[0].getValue();
      }
      const lines = Array.from(document.querySelectorAll('.ace_line, .view-line'));
      if (lines.length > 0) {
        return lines.map((l) => l.innerText).join('\n');
      }
      return '';
    });
  } catch (err) {
    return '';
  }
}

async function injectCodeIntoGFG(page, code) {
  await page.evaluate((newCode) => {
    if (window.ace) {
      const editorEl = document.querySelector('.ace_editor');
      if (editorEl) {
        const editor = window.ace.edit(editorEl);
        if (editor) {
          editor.setValue(newCode);
          return;
        }
      }
    }
    if (window.monaco && window.monaco.editor) {
      const editors = window.monaco.editor.getEditors();
      if (editors.length > 0) {
        editors[0].setValue(newCode);
        return;
      }
    }
  }, code);
}

async function waitForGFGVerdict(page, logger) {
  const startTime = Date.now();
  const maxWait = 45000;

  while (Date.now() - startTime < maxWait) {
    await page.waitForTimeout(2000);

    // Look for GFG Verdict elements
    const verdictEl = await page.$('div[class*="problems_problem_solved"], div:has-text("Problem Solved Successfully"), div:has-text("Correct Answer"), div:has-text("Wrong Answer"), div:has-text("Compilation Error")');
    if (verdictEl) {
      const text = await page.evaluate((el) => el.innerText, verdictEl);
      if (text.includes('Problem Solved') || text.includes('Correct Answer') || text.includes('100%')) {
        logger('🎉 GFG Verdict: ACCEPTED / PROBLEM SOLVED!');

        // Check for Next Problem link
        let nextUrl = null;
        try {
          const nextBtn = await page.$('a[href*="/problems/"]:has-text("Next"), button:has-text("Next Problem")');
          if (nextBtn) {
            nextUrl = await nextBtn.getAttribute('href');
            if (nextUrl && !nextUrl.startsWith('http')) {
              nextUrl = `https://www.geeksforgeeks.org${nextUrl}`;
            }
          }
        } catch (e) {}

        return { verdict: 'Accepted', details: text, nextUrl };
      }

      if (text.includes('Wrong Answer') || text.includes('Compilation Error') || text.includes('Time Limit Exceeded') || text.includes('Runtime Error')) {
        logger(`⚠️ GFG Verdict Failed: ${text.substring(0, 100)}`);
        return { verdict: 'Failed', details: text };
      }
    }
  }

  return { verdict: 'Timeout', details: 'Judge did not respond within 45 seconds.' };
}
