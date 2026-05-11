import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, ChevronRight } from 'lucide-react';

export default function GitTerminal({ onCommand, outputHistory }) {
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && input.trim()) {
      onCommand(input.trim());
      setInput('');
    }
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [outputHistory]);

  return (
    <div className="bg-[#0d1117] border-t border-[#30363d] h-64 flex flex-col font-mono text-xs">
      <div className="flex items-center gap-2 px-4 py-2 bg-[#161b22] border-b border-[#30363d] text-[#8b949e]">
        <TerminalIcon size={14} /> Interactive Git Terminal
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {outputHistory.map((log, i) => (
          <div key={i}>
            {log.type === 'input' && (
              <div className="flex items-center gap-2 text-[#58a6ff]">
                <ChevronRight size={14} /> {log.text}
              </div>
            )}
            {log.type === 'output' && (
              <div className="text-[#c9d1d9] ml-6 whitespace-pre-wrap">{log.text}</div>
            )}
            {log.type === 'error' && (
              <div className="text-[#f85149] ml-6 whitespace-pre-wrap">{log.text}</div>
            )}
            {log.type === 'success' && (
              <div className="text-[#2ea043] ml-6 whitespace-pre-wrap">{log.text}</div>
            )}
          </div>
        ))}
        <div className="flex items-center gap-2 text-[#c9d1d9]">
          <ChevronRight size={14} className="text-[#2ea043]" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none text-[#c9d1d9] placeholder-[#8b949e]"
            placeholder="Type 'git init', 'git commit -m msg', 'git branch new-branch', etc..."
            autoFocus
          />
        </div>
        <div ref={endRef} />
      </div>
    </div>
  );
}
