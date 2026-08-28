import React from 'react';
import { HistoryItem } from '../types';
import { History, ExternalLink, Code2, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface HistoryTableProps {
  history: HistoryItem[];
  onSelectCode: (item: HistoryItem) => void;
}

export const HistoryTable: React.FC<HistoryTableProps> = ({ history, onSelectCode }) => {
  const getVerdictBadge = (verdict: string) => {
    if (verdict === 'Accepted') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          Accepted
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
        <XCircle className="w-3 h-3 text-rose-400" />
        {verdict}
      </span>
    );
  };

  return (
    <div className="glass-panel p-5">
      <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-slate-100">Submission Analytics & History</h3>
        </div>
        <span className="text-xs text-slate-400 font-medium">{history.length} attempts total</span>
      </div>

      {history.length === 0 ? (
        <div className="py-12 text-center text-slate-500 text-xs italic">
          No submission history yet. Start the bot to solve problems!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                <th className="py-2.5 px-3">Platform</th>
                <th className="py-2.5 px-3">Problem Title</th>
                <th className="py-2.5 px-3">Verdict</th>
                <th className="py-2.5 px-3">Language</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {history.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        item.platform === 'gfg'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}
                    >
                      {item.platform}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-200">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-indigo-400 flex items-center gap-1.5 transition"
                    >
                      {item.title}
                      <ExternalLink className="w-3 h-3 text-slate-500" />
                    </a>
                  </td>
                  <td className="py-3 px-3">{getVerdictBadge(item.verdict)}</td>
                  <td className="py-3 px-3 font-mono text-slate-300 uppercase">{item.language}</td>
                  <td className="py-3 px-3 text-slate-400 flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {item.code ? (
                      <button
                        onClick={() => onSelectCode(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 text-[11px] font-semibold border border-slate-700 transition"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        View Code
                      </button>
                    ) : (
                      <span className="text-slate-600">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
