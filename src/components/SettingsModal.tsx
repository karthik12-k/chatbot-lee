import React, { useState, useEffect } from 'react';
import { BotSettings } from '../types';
import { X, Save, Key, Cpu, Eye, ShieldAlert } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: BotSettings;
  onSave: (newSettings: Partial<BotSettings>) => Promise<void>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
}) => {
  const [formData, setFormData] = useState<BotSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      await onSave(formData);
      setMessage('Settings saved successfully!');
      setTimeout(() => {
        setMessage(null);
        onClose();
      }, 1200);
    } catch (err: any) {
      setMessage(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-lg p-6 relative shadow-2xl border border-slate-700 animate-in fade-in zoom-in duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2 mb-5 border-b border-slate-800 pb-3">
          <Cpu className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold text-white">Bot Configuration & Settings</h2>
        </div>

        {message && (
          <div
            className={`p-3 rounded-lg text-xs font-semibold mb-4 ${
              message.includes('failed')
                ? 'bg-rose-500/10 text-rose-300 border border-rose-500/30'
                : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* AI Provider */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              AI Solution Provider
            </label>
            <select
              value={formData.aiProvider}
              onChange={(e) =>
                setFormData({ ...formData, aiProvider: e.target.value as 'gemini' | 'openai' })
              }
              className="w-full glass-input bg-slate-900 text-xs"
            >
              <option value="gemini">Google Gemini AI (Recommended)</option>
              <option value="openai">OpenAI (Custom Endpoint)</option>
            </select>
          </div>

          {/* Gemini API Key */}
          {formData.aiProvider === 'gemini' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <Key className="w-3.5 h-3.5 text-amber-400" />
                Gemini API Key
              </label>
              <input
                type="password"
                value={formData.geminiApiKey}
                onChange={(e) => setFormData({ ...formData, geminiApiKey: e.target.value })}
                placeholder="AIzaSy..."
                className="w-full glass-input text-xs font-mono"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Obtain free API key from Google AI Studio (ai.google.dev).
              </p>
            </div>
          )}

          {/* AI Model Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              AI Model Target
            </label>
            <select
              value={formData.aiModel}
              onChange={(e) => setFormData({ ...formData, aiModel: e.target.value })}
              className="w-full glass-input bg-slate-900 text-xs"
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash (Fastest & Accurate)</option>
              <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep Reasoning)</option>
              <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
            </select>
          </div>

          {/* Execution Settings Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Max Retries / Problem
              </label>
              <input
                type="number"
                min={0}
                max={5}
                value={formData.maxRetriesPerProblem}
                onChange={(e) =>
                  setFormData({ ...formData, maxRetriesPerProblem: Number(e.target.value) })
                }
                className="w-full glass-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Submission Delay (ms)
              </label>
              <input
                type="number"
                min={1000}
                max={15000}
                step={500}
                value={formData.submissionDelayMs}
                onChange={(e) =>
                  setFormData({ ...formData, submissionDelayMs: Number(e.target.value) })
                }
                className="w-full glass-input text-xs"
              />
            </div>
          </div>

          {/* Headful Mode Toggle */}
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <input
                type="checkbox"
                checked={formData.headfulMode}
                onChange={(e) => setFormData({ ...formData, headfulMode: e.target.checked })}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 accent-indigo-500"
              />
              <div>
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-cyan-400" />
                  Headful Mode (Visible Browser Window)
                </span>
                <p className="text-[11px] text-slate-500">
                  Uncheck for background headless browser execution.
                </p>
              </div>
            </label>
          </div>

          {/* Submit */}
          <div className="pt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 flex items-center gap-1.5 transition disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
