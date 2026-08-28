import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_FILE = path.join(__dirname, '../user_settings.json');

const defaultConfig = {
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  aiProvider: 'gemini', // 'gemini' or 'openai'
  aiModel: 'gemini-2.5-flash',
  defaultLanguage: 'python3', // 'python3', 'cpp', 'java', 'javascript'
  maxRetriesPerProblem: 2,
  submissionDelayMs: 3000,
  headfulMode: false,
  userDataDir: path.join(__dirname, '../user_data'),
  leetcodeSession: '',
  gfgSession: '',
};

export function loadSettings() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
      return { ...defaultConfig, ...JSON.parse(data) };
    }
  } catch (err) {
    console.error('Error loading settings:', err);
  }
  return { ...defaultConfig };
}

export function saveSettings(newSettings) {
  try {
    const current = loadSettings();
    const updated = { ...current, ...newSettings };
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    return updated;
  } catch (err) {
    console.error('Error saving settings:', err);
    throw err;
  }
}
