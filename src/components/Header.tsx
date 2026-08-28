import React from 'react';
import { BotStatus } from '../types';
import { Zap, Settings, ShieldCheck, ExternalLink, Activity } from 'lucide-react';

interface HeaderProps {
  status: BotStatus;
  wsConnected: boolean;
  onOpenSettings: () => void;
  onGuidedLogin: (platform: 'leetcode' | 'gfg') => void;
}

export const Header: React.FC<HeaderProps> = ({
  status,
  wsConnected,
  onOpenSettings,
  onGuidedLogin,
}) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'running':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 animate-pulse-subtle">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Running Automation
          </span>
        );
      case 'stopping':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            Stopping...
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-slate-500"></span>
            Idle
          </span>
        );
    }
  };

  return (
    <header className="w-full glass-panel px-6 py-4 mb-6 flex flex-wrap items-center justify-between gap-4">
      {/* Brand Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
            AutoSolve AI Bot
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            LeetCode & GeeksforGeeks Automation Suite
          </p>
        </div>
      </div>

      {/* Connection & Status Indicators */}
      <div className="flex items-center gap-3">
        {/* WS Connection Indicator */}
        <div
          className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md bg-slate-900/60 border border-slate-800"
          title={wsConnected ? 'WebSocket Connected' : 'WebSocket Disconnected'}
        >
          <Activity className={`w-3.5 h-3.5 ${wsConnected ? 'text-emerald-400' : 'text-rose-400'}`} />
          <span className={wsConnected ? 'text-slate-300' : 'text-rose-400'}>
            {wsConnected ? 'Live WS' : 'Disconnected'}
          </span>
        </div>

        {getStatusBadge()}

        {/* Guided Login Dropdown / Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onGuidedLogin('leetcode')}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="Launch browser to log in to LeetCode"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            LeetCode Login
          </button>
          <button
            onClick={() => onGuidedLogin('gfg')}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="Launch browser to log in to GeeksforGeeks"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            GFG Login
          </button>

          {/* Settings Trigger Button */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 transition ml-1"
            title="Bot Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
