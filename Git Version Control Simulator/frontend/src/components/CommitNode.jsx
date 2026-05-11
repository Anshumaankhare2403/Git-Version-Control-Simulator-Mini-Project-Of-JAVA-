import { Handle, Position } from 'reactflow';

export default function CommitNode({ data }) {
  const { label, branchName, isHead, message, timestamp, learningMode } = data;
  
  let borderColor = '#58a6ff'; // main -> blue
  let shadowColor = 'rgba(88,166,255,0.3)';
  
  if (branchName?.startsWith('feature')) {
     borderColor = '#2ea043'; shadowColor = 'rgba(46,160,67,0.3)';
  } else if (branchName?.startsWith('bugfix')) {
     borderColor = '#d29922'; shadowColor = 'rgba(210,153,34,0.3)';
  } else if (branchName?.startsWith('hotfix')) {
     borderColor = '#f85149'; shadowColor = 'rgba(248,81,73,0.3)';
  }

  return (
    <div className={`relative flex flex-col p-3 rounded-xl border-2 min-w-[180px] bg-[#161b22] transition-all duration-300 hover:scale-105 group ${isHead ? 'ring-2 ring-offset-2 ring-offset-[#0d1117]' : ''}`} 
         style={{ borderColor: borderColor, boxShadow: `0 0 15px ${shadowColor}`, '--tw-ring-color': borderColor }}>
      <Handle type="target" position={Position.Left} className="w-2 h-2 bg-[#8b949e] border-0" />
      
      {/* Branch Label Badge */}
      <div className="absolute -top-3 left-3 bg-[#1f2428] border rounded px-2 py-0.5 text-[10px] font-bold z-20 shadow-md" style={{ borderColor: borderColor, color: borderColor }}>
        {branchName}
      </div>

      {/* Main Title: Commit Message */}
      <div className="text-white font-bold text-[13px] mt-1 mb-2 truncate max-w-[160px]" title={message}>
        ✔ {message}
      </div>

      {/* Secondary Info */}
      <div className="flex items-center justify-between text-[#8b949e] text-[9px] font-mono">
        <span className="bg-[#21262d] px-1.5 py-0.5 rounded border border-[#30363d]">{branchName}-{label}</span>
        <span>{timestamp?.split(' ')?.[1]} {timestamp?.split(' ')?.[2]}</span>
      </div>

      <Handle type="source" position={Position.Right} className="w-2 h-2 bg-[#8b949e] border-0" />
      
      {/* Tooltip on hover */}
      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-64 bg-[#21262d] border border-[#30363d] p-4 rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-xs text-left z-50 pointer-events-none">
        <p className="text-white font-bold text-sm mb-2 leading-relaxed">{message}</p>
        <p className="text-[#c9d1d9] mb-1"><span className="text-[#8b949e]">ID:</span> {branchName}-{label}</p>
        <p className="text-[#c9d1d9] mb-1"><span className="text-[#8b949e]">Branch:</span> <span style={{ color: borderColor }} className="font-bold">{branchName}</span></p>
        <p className="text-[#8b949e] text-[10px] mt-3 border-t border-[#30363d] pt-2">{timestamp}</p>
        
        {learningMode && (
          <div className="mt-2 pt-2 border-t border-[#30363d]">
            <p className="text-[#e3b341] font-bold">💡 Internal Context:</p>
            <p className="text-[#8b949e] text-[10px] mt-1 leading-relaxed">
              {isHead ? "This is the current HEAD of this branch. Future commits will be appended here." : "This is a historical snapshot. It serves as a parent to subsequent commits in the DAG."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
