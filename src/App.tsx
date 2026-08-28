import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { RunnerControls } from './components/RunnerControls';
import { LiveConsole } from './components/LiveConsole';
import { HistoryTable } from './components/HistoryTable';
import { SettingsModal } from './components/SettingsModal';
import { CodeViewerModal } from './components/CodeViewerModal';
import { BotSettings, BotStatus, HistoryItem, LogEntry, Platform } from './types';

export const App: React.FC = () => {
  const [status, setStatus] = useState<BotStatus>('idle');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [selectedCodeItem, setSelectedCodeItem] = useState<HistoryItem | null>(null);

  const [settings, setSettings] = useState<BotSettings>({
    geminiApiKey: '',
    openaiApiKey: '',
    aiProvider: 'gemini',
    aiModel: 'gemini-2.5-flash',
    defaultLanguage: 'python3',
    maxRetriesPerProblem: 2,
    submissionDelayMs: 3000,
    headfulMode: false,
    userDataDir: '',
  });

  const wsRef = useRef<WebSocket | null>(null);

  // Fetch Settings & Initial Data
  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
      }
    } catch (e) {
      console.error('Failed to fetch settings:', e);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      if (data.success && data.history) {
        setHistory(data.history);
      }
    } catch (e) {
      console.error('Failed to fetch history:', e);
    }
  };

  // Connect WebSocket
  useEffect(() => {
    fetchSettings();
    fetchHistory();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = window.location.port === '5173' ? `${window.location.hostname}:3001` : window.location.host;
    const wsUrl = `${protocol}//${wsHost}`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('Connected to AutoSolve WebSocket server');
      setWsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'INIT_STATE') {
          setStatus(message.status);
          setLogs(message.logs || []);
          setHistory(message.history || []);
        } else if (message.type === 'LOG') {
          setLogs((prev) => [...prev, message.data]);
        } else if (message.type === 'STATUS') {
          setStatus(message.status);
        } else if (message.type === 'HISTORY_ADD') {
          setHistory((prev) => [message.data, ...prev]);
        } else if (message.type === 'CLEAR_LOGS') {
          setLogs([]);
        }
      } catch (err) {
        console.error('WebSocket parse error:', err);
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from AutoSolve WebSocket');
      setWsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, []);

  const handleSaveSettings = async (newSettings: Partial<BotSettings>) => {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSettings),
    });
    const data = await res.json();
    if (data.success) {
      setSettings(data.settings);
    } else {
      throw new Error(data.error);
    }
  };

  const handleStartBot = async (options: {
    platform: Platform;
    urls: string[];
    language: string;
    maxProblems: number;
    autoNext: boolean;
  }) => {
    try {
      const res = await fetch('/api/bot/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options),
      });
      const data = await res.json();
      if (!data.success) {
        alert(`Failed to start bot: ${data.error}`);
      }
    } catch (e: any) {
      alert(`Error starting bot: ${e.message}`);
    }
  };

  const handleStopBot = async () => {
    try {
      await fetch('/api/bot/stop', { method: 'POST' });
    } catch (e: any) {
      console.error('Stop error:', e);
    }
  };

  const handleClearLogs = async () => {
    try {
      await fetch('/api/bot/clear-logs', { method: 'POST' });
      setLogs([]);
    } catch (e: any) {
      console.error('Clear logs error:', e);
    }
  };

  const handleGuidedLogin = async (platform: 'leetcode' | 'gfg') => {
    try {
      const res = await fetch('/api/login/guided', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform }),
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
      } else {
        alert(`Login launcher error: ${data.error}`);
      }
    } catch (e: any) {
      alert(`Login launcher exception: ${e.message}`);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <Header
        status={status}
        wsConnected={wsConnected}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onGuidedLogin={handleGuidedLogin}
      />

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Launcher Controls */}
        <div className="lg:col-span-5">
          <RunnerControls
            status={status}
            onStart={handleStartBot}
            onStop={handleStopBot}
          />
        </div>

        {/* Right Column: Real-time Terminal */}
        <div className="lg:col-span-7">
          <LiveConsole logs={logs} onClearLogs={handleClearLogs} />
        </div>
      </div>

      {/* Full Width History & Analytics */}
      <div className="mt-6">
        <HistoryTable
          history={history}
          onSelectCode={(item) => setSelectedCodeItem(item)}
        />
      </div>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={handleSaveSettings}
      />

      {selectedCodeItem && (
        <CodeViewerModal
          isOpen={!!selectedCodeItem}
          onClose={() => setSelectedCodeItem(null)}
          title={selectedCodeItem.title}
          language={selectedCodeItem.language}
          code={selectedCodeItem.code}
        />
      )}
    </div>
  );
};

export default App;
