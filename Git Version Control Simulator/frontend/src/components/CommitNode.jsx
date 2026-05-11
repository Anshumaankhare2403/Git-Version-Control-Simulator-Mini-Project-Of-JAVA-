import { Handle, Position } from 'reactflow';

export default function CommitNode({ data }) {
  const { label, branchName, isHead, message, timestamp, learningMode } = data;
  
  return (
    <div className={`relative flex flex-col items-center p-2 rounded-lg border-2 min-w-[100px] shadow-[0_0_15px_rgba(88,166,255,0.4)] bg-[#161b22] transition-colors duration-300 ${isHead ? 'border-[#2ea043] shadow-[0_0_15px_rgba(46,160,67,0.6)]' : 'border-[#58a6ff]'}`}>
      <Handle type="target" position={Position.Left} className="w-2 h-2 bg-[#58a6ff] border-0" />
      
      {/* Branch Label Badge */}
      <div className="absolute -top-3 right-[-10px] bg-[#1f2428] border border-[#30363d] rounded px-1.5 py-0.5 text-[9px] font-bold text-[#a371f7] z-20">
        {branchName}
      </div>

      <div className="font-mono font-bold text-[#c9d1d9] text-xs z-10">{label}</div>
      <div className="text-[9px] text-[#8b949e] max-w-[80px] truncate text-center mt-1">{message}</div>

      <Handle type="source" position={Position.Right} className="w-2 h-2 bg-[#58a6ff] border-0" />
      
      {/* Tooltip on hover */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 w-56 bg-[#21262d] border border-[#30363d] p-3 rounded-md shadow-lg opacity-0 hover:opacity-100 transition-opacity duration-200 text-xs text-left z-50 pointer-events-none group-hover:pointer-events-auto">
        <p className="text-[#58a6ff] font-mono font-bold text-sm mb-1">{branchName}/{label}</p>
        <p className="text-[#c9d1d9] mb-1"><span className="text-[#8b949e]">Msg:</span> {message}</p>
        <p className="text-[#c9d1d9] mb-1"><span className="text-[#8b949e]">Branch:</span> <span className="bg-[#161b22] px-1 rounded text-[#a371f7]">{branchName}</span></p>
        <p className="text-[#8b949e] text-[10px]">{timestamp}</p>
        
        {learningMode && (
          <div className="mt-2 pt-2 border-t border-[#30363d]">
            <p className="text-[#e3b341] font-bold">💡 Internal Context:</p>
            <p className="text-[#8b949e] text-[10px] mt-1">
              {isHead ? "This is the current HEAD of this branch. Future commits will be appended here." : "This is a historical snapshot. It serves as a parent to subsequent commits in the DAG."}
            </p>
          </div>
        )}
      </div>
      
      <div className="absolute inset-[-10px] rounded group"></div>
    </div>
  );
}
