import React, { useState } from 'react';
import { X, Copy, Check, Code } from 'lucide-react';

interface CodeViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  language: string;
  code: string;
}

export const CodeViewerModal: React.FC<CodeViewerModalProps> = ({
  isOpen,
  onClose,
  title,
  language,
  code,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-3xl p-6 relative shadow-2xl border border-slate-700 max-h-[85vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3 pr-8">
          <div className="flex items-center gap-2">
            <Code className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="text-base font-bold text-white">{title}</h2>
              <span className="text-xs text-indigo-300 font-semibold uppercase">{language}</span>
            </div>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Code'}
          </button>
        </div>

        {/* Code Content */}
        <div className="flex-1 bg-slate-950 rounded-xl p-4 font-mono text-xs text-slate-200 overflow-y-auto border border-slate-900 leading-relaxed shadow-inner">
          <pre>{code}</pre>
        </div>
      </div>
    </div>
  );
};
