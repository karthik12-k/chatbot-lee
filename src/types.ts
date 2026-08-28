export type Platform = 'leetcode' | 'gfg';

export type BotStatus = 'idle' | 'running' | 'paused' | 'stopping';

export interface LogEntry {
  id: string;
  timestamp: string;
  text: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
}

export interface HistoryItem {
  id: string;
  platform: Platform;
  title: string;
  url: string;
  verdict: 'Accepted' | 'Failed' | 'Timeout' | string;
  language: string;
  code: string;
  timestamp: string;
}

export interface BotSettings {
  geminiApiKey: string;
  openaiApiKey: string;
  aiProvider: 'gemini' | 'openai';
  aiModel: string;
  defaultLanguage: string;
  maxRetriesPerProblem: number;
  submissionDelayMs: number;
  headfulMode: boolean;
  userDataDir: string;
}
