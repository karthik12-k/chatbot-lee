import React, { useState } from 'react';
import { Platform, BotStatus } from '../types';
import { Play, Square, Code2, Globe, Hash, FastForward, Sliders } from 'lucide-react';

interface RunnerControlsProps {
  status: BotStatus;
  onStart: (options: {
    platform: Platform;
    urls: string[];
    language: string;
    maxProblems: number;
    autoNext: boolean;
  }) => void;
  onStop: () => void;
}

export const RunnerControls: React.FC<RunnerControlsProps> = ({
  status,
  onStart,
  onStop,
}) => {
  const [platform, setPlatform] = useState<Platform>('leetcode');
  const [urlInput, setUrlInput] = useState<string>('https://leetcode.com/problems/two-sum/');
  const [language, setLanguage] = useState<string>('python3');
  const [maxProblems, setMaxProblems] = useState<number>(5);
  const [autoNext, setAutoNext] = useState<boolean>(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const urls = urlInput
      .split('\n')
      .map((u) => u.trim())
      .filter((u) => u.length > 0);

    if (urls.length === 0) {
      alert('Please enter at least one problem URL.');
      return;
    }

    onStart({
      platform,
      urls,
      language,
      maxProblems,
      autoNext,
    });
  };

  const isRunning = status === 'running' || status === 'stopping';

  return (
    <div className="glass-panel p-6 mb-6">
      <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-400" />
          Bot Automation Launcher
        </h2>
        <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setPlatform('leetcode');
              if (urlInput.includes('geeksforgeeks')) {
                setUrlInput('https://leetcode.com/problems/two-sum/');
              }
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              platform === 'leetcode'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            LeetCode
          </button>
          <button
            type="button"
            onClick={() => {
              setPlatform('gfg');
              if (urlInput.includes('leetcode')) {
                setUrlInput('https://www.geeksforgeeks.org/problems/two-sum-in-array/1');
              }
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
              platform === 'gfg'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            GeeksforGeeks
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* URL Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            Problem URL(s) (One URL per line for batch execution)
          </label>
          <textarea
            rows={3}
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            disabled={isRunning}
            placeholder={
              platform === 'leetcode'
                ? 'https://leetcode.com/problems/two-sum/\nhttps://leetcode.com/problems/add-two-numbers/'
                : 'https://www.geeksforgeeks.org/problems/two-sum-in-array/1'
            }
            className="w-full glass-input font-mono text-xs focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
          />
        </div>

        {/* Options Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Language Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              Programming Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={isRunning}
              className="w-full glass-input bg-slate-900 text-xs font-semibold disabled:opacity-50"
            >
              <option value="python3">Python 3</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
              <option value="javascript">JavaScript</option>
            </select>
          </div>

          {/* Max Problems Limit */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-amber-400" />
              Max Problems Limit ({maxProblems})
            </label>
            <input
              type="range"
              min={1}
              max={25}
              value={maxProblems}
              onChange={(e) => setMaxProblems(Number(e.target.value))}
              disabled={isRunning}
              className="w-full accent-indigo-500 cursor-pointer disabled:opacity-50 mt-2"
            />
          </div>

          {/* Auto Next Switch */}
          <div className="flex flex-col justify-end">
            <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-slate-900/60 border border-slate-800">
              <input
                type="checkbox"
                checked={autoNext}
                onChange={(e) => setAutoNext(e.target.checked)}
                disabled={isRunning}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 accent-indigo-500 disabled:opacity-50"
              />
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <FastForward className="w-3.5 h-3.5 text-emerald-400" />
                Auto-Solve Next Problem
              </span>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex items-center gap-3">
          {!isRunning ? (
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition transform active:scale-95"
            >
              <Play className="w-4 h-4 fill-white" />
              Start Automated Problem Solver
            </button>
          ) : (
            <button
              type="button"
              onClick={onStop}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-sm shadow-lg shadow-rose-500/25 flex items-center justify-center gap-2 transition transform active:scale-95 animate-pulse-subtle"
            >
              <Square className="w-4 h-4 fill-white" />
              Stop Bot Execution
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
