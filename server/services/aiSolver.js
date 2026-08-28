import { GoogleGenerativeAI } from '@google/generative-ai';
import { loadSettings } from '../config.js';

/**
 * Generate code solution for competitive programming problem using Gemini or OpenAI
 * @param {Object} params
 * @param {string} params.title - Problem Title
 * @param {string} params.description - Problem Description / Constraints
 * @param {string} params.language - Language (python3, cpp, java, javascript)
 * @param {string} params.codeStub - Starter code boilerplate
 * @param {string} [params.previousError] - Error message from previous failed submission
 * @param {string} [params.previousCode] - Code that caused the error
 * @returns {Promise<string>} Clean solution code
 */
export async function generateSolution({ title, description, language, codeStub, previousError, previousCode }) {
  const settings = loadSettings();
  const apiKey = settings.geminiApiKey || process.env.GEMINI_API_KEY;

  if (!apiKey && settings.aiProvider === 'gemini') {
    throw new Error('Gemini API Key is missing. Please configure it in Bot Settings.');
  }

  const prompt = `
You are an expert competitive programmer and algorithmic code generator.
Your task is to solve the following programming problem in ${language}.

=== PROBLEM TITLE ===
${title}

=== PROBLEM DESCRIPTION & CONSTRAINTS ===
${description}

=== STARTER CODE BOILERPLATE ===
\`\`\`${language}
${codeStub || ''}
\`\`\`

${
  previousError
    ? `=== CRITICAL: PREVIOUS SUBMISSION FAILED ===
Your previous code produced this error or failed test case:
${previousError}

Previous Code:
\`\`\`${language}
${previousCode}
\`\`\`

Fix the bug, edge case, runtime error, or performance issue completely.`
    : ''
}

=== REQUIREMENTS ===
1. Return ONLY the fully functional, executable solution code in ${language}.
2. Ensure the code signature matches the starter code boilerplate EXACTLY.
3. Optimize time and space complexity to pass all hidden platform test cases.
4. Include all necessary standard library includes / imports.
5. Do NOT include markdown text explanation outside of the code block. Return raw code inside a single \`\`\` code block.
`;

  try {
    if (settings.aiProvider === 'gemini') {
      const genAI = new GoogleGenerativeAI(apiKey);
      const modelName = settings.aiModel || 'gemini-2.5-flash';
      const model = genAI.getGenerativeModel({ model: modelName });

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      return extractCodeFromMarkdown(text, language);
    } else {
      // Fallback/Direct OpenAI or custom endpoint if needed
      throw new Error('Currently Gemini API provider is active. Set Gemini API key in settings.');
    }
  } catch (err) {
    console.error('AI Code Generation Error:', err);
    throw new Error(`AI Code Generation failed: ${err.message}`);
  }
}

function extractCodeFromMarkdown(text, language) {
  // Regex to extract code from markdown block ```python ... ```
  const codeBlockRegex = /```(?:[a-zA-Z0-9+#]*\n)?([\s\S]*?)```/;
  const match = text.match(codeBlockRegex);

  if (match && match[1]) {
    return match[1].trim();
  }
  return text.trim();
}
