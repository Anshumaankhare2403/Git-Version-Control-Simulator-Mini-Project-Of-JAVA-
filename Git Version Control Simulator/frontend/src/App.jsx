import React, { useEffect, useState, useCallback, useRef } from 'react';
import ReactFlow, { Background, Controls, MiniMap, MarkerType } from 'reactflow';
import 'reactflow/dist/style.css';
import { fetchHistory, fetchBranches, fetchActiveBranch, commitCode, createBranch, switchBranch, mergeBranch, stageFile, getStagedFiles, initRepo, restoreCommit } from './api';
import CommitNode from './components/CommitNode';
import GitTerminal from './components/Terminal';
import LearnPanel from './components/LearnPanel';
import QuizPanel from './components/QuizPanel';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, GitCommit, GitMerge, LayoutDashboard, Terminal, UploadCloud, FolderPlus, FileText, RotateCcw, X, Play, Pause, SkipBack, SkipForward, BookOpen, BrainCircuit, GraduationCap, GitPullRequest, Info } from 'lucide-react';

const nodeTypes = {
  customCommit: CommitNode,
};

function App() {
  const [activeTab, setActiveTab] = useState('simulator');
  
  const [commits, setCommits] = useState([]);
  const [branches, setBranches] = useState([]);
  const [activeBranch, setActiveBranch] = useState('');
  const [stagedFiles, setStagedFiles] = useState([]);
  const [selectedCommit, setSelectedCommit] = useState(null);
  
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Terminal State
  const [terminalHistory, setTerminalHistory] = useState([
    { type: 'output', text: 'Realistic Git Simulator running.\nType "git init" to begin.' }
  ]);

  // Internal Explanation State
  const [internalLog, setInternalLog] = useState({ title: 'Welcome', steps: ['Awaiting your first command.'] });

  // Educational Features
  const [learningMode, setLearningMode] = useState(true);
  const [playbackIndex, setPlaybackIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const fileInputRef = useRef(null);

  const showToast = useCallback((msg, type = 'success') => {
    if(type === 'error') setError(msg);
    else setSuccess(msg);
    setTimeout(() => {
      setError('');
      setSuccess('');
    }, 4000);
  }, []);

  const addTermLog = (type, text) => {
    setTerminalHistory(prev => [...prev, { type, text }]);
  };

  const updateInternalExplanation = (title, steps) => {
    setInternalLog({ title, steps });
  };

  const buildGraph = useCallback((commitsList, branchesList, currentPlaybackIndex, isLearningMode) => {
    const visibleCommits = currentPlaybackIndex >= 0 
      ? commitsList.slice(0, currentPlaybackIndex + 1) 
      : commitsList;

    const branchMap = {};
    branchesList.forEach((b, i) => {
      branchMap[b.name] = i;
    });

    const xMap = {};
    visibleCommits.forEach((c, i) => {
      xMap[c.id] = i;
    });

    const newNodes = visibleCommits.map((c) => {
      const isHead = branchesList.some(b => b.headCommitId === c.id);
      return {
        id: c.id,
        type: 'customCommit',
        position: { x: xMap[c.id] * 200 + 50, y: branchMap[c.branchName] * 120 + 100 }, // Increased X spacing to 200
        data: {
          label: c.id,
          branchName: c.branchName,
          isHead,
          message: c.message,
          timestamp: c.timestamp,
          files: c.files || [],
          author: c.author || 'Developer',
          learningMode: isLearningMode,
          onNodeClick: () => setSelectedCommit(c)
        },
        sourcePosition: 'right',
        targetPosition: 'left'
      };
    });

    const newEdges = [];
    visibleCommits.forEach(c => {
      if (c.parentId && visibleCommits.some(vc => vc.id === c.parentId)) {
        newEdges.push({
          id: `e-${c.parentId}-${c.id}`,
          source: c.parentId,
          target: c.id,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#8b949e', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#8b949e' }
        });
      }
      if (c.mergeSourceBranch) {
        const sourceCommits = visibleCommits.filter(sc => sc.branchName === c.mergeSourceBranch && xMap[sc.id] < xMap[c.id]);
        if(sourceCommits.length > 0) {
          const sourceCommit = sourceCommits[sourceCommits.length - 1];
          newEdges.push({
            id: `m-${sourceCommit.id}-${c.id}`,
            source: sourceCommit.id,
            target: c.id,
            type: 'default',
            animated: true,
            style: { stroke: '#a371f7', strokeWidth: 2, strokeDasharray: '5 5' },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#a371f7' }
          });
        }
      }
    });

    setNodes(newNodes);
    setEdges(newEdges);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [histRes, branchRes, activeRes, stagedRes] = await Promise.all([
        fetchHistory(),
        fetchBranches(),
        fetchActiveBranch(),
        getStagedFiles()
      ]);
      setCommits(histRes.data);
      setBranches(branchRes.data);
      setActiveBranch(activeRes.data.activeBranch);
      setStagedFiles(stagedRes.data);
      
      buildGraph(histRes.data, branchRes.data, playbackIndex, learningMode);
    } catch (err) {
      console.error(err);
    }
  }, [buildGraph, playbackIndex, learningMode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    buildGraph(commits, branches, playbackIndex, learningMode);
  }, [playbackIndex, learningMode, commits, branches, buildGraph]);

  // File Upload Handling
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if(!file) return;
    try {
      await stageFile(file);
      showToast(`Staged ${file.name}`);
      addTermLog('success', `git add ${file.name}`);
      updateInternalExplanation('git add', [
        `File '${file.name}' was compressed into a Blob object.`,
        `The file was copied to the Staging Area index.`,
        `Git is now tracking the changes for the next commit.`
      ]);
      loadData();
    } catch(err) {
      showToast('File upload failed', 'error');
    }
  };

  const handleRestore = async (commitId) => {
    try {
      await restoreCommit(commitId);
      showToast(`Restored to ${commitId}`);
      updateInternalExplanation('git restore', [
        `Workspace cleared.`,
        `Files from snapshot '${commitId}' copied to working directory.`,
        `Working directory now matches historical snapshot exactly.`
      ]);
      setSelectedCommit(null);
    } catch(err) {
      showToast('Failed to restore', 'error');
    }
  };

  // ----- Realistic Terminal Command Parser -----
  const parseTerminalCommand = async (rawInput) => {
    addTermLog('input', rawInput);
    const cmd = rawInput.trim();
    const parts = cmd.split(' ').filter(p => p.length > 0);
    
    if (parts[0] !== 'git') {
      return addTermLog('error', `bash: ${parts[0]}: command not found`);
    }

    const command = parts[1];

    switch(command) {
      case 'init':
        try {
          await initRepo();
          addTermLog('success', 'Initialized empty Git repository in .gitsimulator/');
          updateInternalExplanation('git init', [
            `Created '.gitsimulator' hidden directory.`,
            `Created subdirectories: objects, refs, branches, commits, staging.`,
            `Set HEAD pointer to 'main' branch reference.`
          ]);
          loadData();
        } catch(err) { addTermLog('error', 'Failed to initialize repo.'); }
        break;

      case 'status':
        addTermLog('output', `On branch ${activeBranch || 'none'}`);
        if (stagedFiles.length > 0) {
          addTermLog('success', `Changes to be committed:\n  (use "git restore --staged <file>..." to unstage)\n\tnew file:   ${stagedFiles.join('\n\tnew file:   ')}`);
        } else {
          addTermLog('output', 'nothing to commit, working tree clean');
        }
        updateInternalExplanation('git status', [
          `Git compares the Working Directory to the Staging Area.`,
          `Git compares the Staging Area to the HEAD Commit Tree.`,
          `Outputs the resulting differences.`
        ]);
        break;

      case 'add':
        if(parts[2] === '.' || parts[2] === '-A') {
          addTermLog('output', 'Uploading all files (Simulation: Click "Upload File" in sidebar)');
        } else if (parts[2]) {
          addTermLog('output', `Uploading ${parts[2]} (Simulation: Click "Upload File" in sidebar)`);
        } else {
          addTermLog('error', 'Nothing specified, nothing added.');
        }
        updateInternalExplanation('git add', [`Awaiting physical file selection via the GUI.`]);
        break;

      case 'commit': {
        const msgIdx = parts.indexOf('-m');
        if (msgIdx === -1 || !parts[msgIdx + 1]) {
          addTermLog('error', 'Aborting commit due to empty commit message.');
          break;
        }
        const message = cmd.substring(cmd.indexOf(parts[msgIdx + 1])).replace(/['"]/g, '');
        try {
          await commitCode(message, 'Terminal User');
          addTermLog('success', `[${activeBranch}] ${message}`);
          updateInternalExplanation('git commit', [
            `Created a Tree object capturing the current Staging Area.`,
            `Created a Commit object pointing to the Tree object.`,
            `Linked the new Commit to its parent commit.`,
            `Advanced the '${activeBranch}' branch pointer to this new Commit hash.`
          ]);
          setPlaybackIndex(-1);
          loadData();
        } catch(err) { addTermLog('error', 'Commit failed.'); }
        break;
      }

      case 'branch': {
        if (parts.length === 2) {
          addTermLog('output', branches.map(b => (b.name === activeBranch ? `* ${b.name}` : `  ${b.name}`)).join('\n'));
          updateInternalExplanation('git branch', [`Read all files in .gitsimulator/refs/heads/`, `Identified active branch from HEAD file.`]);
        } else {
          try {
            await createBranch(parts[2]);
            addTermLog('success', `Created branch ${parts[2]}`);
            updateInternalExplanation('git branch ' + parts[2], [
              `Created a new file .gitsimulator/refs/heads/${parts[2]}.`,
              `Wrote the current HEAD commit hash into this new file.`,
              `No files were duplicated; it's just a 41-byte pointer!`
            ]);
            loadData();
          } catch(err) { addTermLog('error', 'Failed to create branch.'); }
        }
        break;
      }

      case 'switch':
      case 'checkout': {
        let target = parts[2];
        if (parts[1] === 'checkout' && parts[2] === '-b') {
           target = parts[3];
           await createBranch(target);
        } else if (parts[1] === 'switch' && parts[2] === '-c') {
           target = parts[3];
           await createBranch(target);
        }
        try {
          await switchBranch(target);
          addTermLog('success', `Switched to branch '${target}'`);
          updateInternalExplanation(`git ${parts[1]}`, [
            `Updated HEAD pointer to point to refs/heads/${target}.`,
            `Read the Commit object pointed to by ${target}.`,
            `Cleared the Working Directory.`,
            `Copied files from the Commit's Snapshot Tree into the Working Directory.`
          ]);
          loadData();
        } catch(err) { addTermLog('error', `error: pathspec '${target}' did not match any file(s) known to git`); }
        break;
      }

      case 'merge': {
        if (parts.length < 3) return addTermLog('error', 'Usage: git merge <branch>');
        try {
          await mergeBranch(parts[2]);
          addTermLog('success', `Merge made by the 'recursive' strategy.`);
          updateInternalExplanation('git merge', [
            `Identified common ancestor between '${activeBranch}' and '${parts[2]}'.`,
            `Calculated 3-way diff between ancestor and the two branch heads.`,
            `Generated a new Merge Commit containing two parent hashes.`,
            `Advanced HEAD to the new Merge Commit.`
          ]);
          setPlaybackIndex(-1);
          loadData();
        } catch(err) { addTermLog('error', `merge: ${parts[2]} - not something we can merge`); }
        break;
      }

      case 'log': {
        const logs = commits.map(c => `commit ${c.id}\nAuthor: ${c.author}\nDate: ${c.timestamp}\n\n    ${c.message}\n`).reverse().join('\n');
        addTermLog('output', logs || 'No commits yet.');
        updateInternalExplanation('git log', [`Traversed parent references backwards starting from HEAD.`, `Read and formatted commit metadata objects.`]);
        break;
      }

      case 'reset':
      case 'restore':
      case 'stash':
      case 'pull':
      case 'push':
      case 'clone':
        addTermLog('output', `[Simulation Mode] The command 'git ${command}' was recognized but depends on remote or deep file integration. Checkout the 'Learn' tab to understand how it works!`);
        break;

      case 'clear':
        setTerminalHistory([]);
        break;

      default:
        if (command) addTermLog('error', `git: '${command}' is not a git command. See 'git --help'.`);
        break;
    }
  };

  const computeFileDifferences = (commit) => {
    if (!commit) return { added: [], kept: [], deleted: [] };
    const parent = commits.find(c => c.id === commit.parentId);
    const parentFiles = parent?.files || [];
    const currentFiles = commit.files || [];
    const added = currentFiles.filter(f => !parentFiles.includes(f));
    const kept = currentFiles.filter(f => parentFiles.includes(f));
    const deleted = parentFiles.filter(f => !currentFiles.includes(f));
    return { added, kept, deleted };
  };

  const diffs = computeFileDifferences(selectedCommit);

  return (
    <div className="flex h-screen bg-[#0d1117] text-[#c9d1d9] font-sans overflow-hidden">
      <AnimatePresence>
        {success && (
          <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }} className="fixed top-5 right-5 bg-[#2ea043] text-white px-4 py-2 rounded shadow-lg z-50 flex items-center gap-2">
            <GitCommit size={16} /> {success}
          </motion.div>
        )}
        {error && (
          <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }} className="fixed top-5 right-5 bg-[#f85149] text-white px-4 py-2 rounded shadow-lg z-50 flex items-center gap-2">
            <Terminal size={16} /> {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Sidebar Menu */}
      <div className="w-16 bg-[#161b22] border-r border-[#30363d] flex flex-col items-center py-4 space-y-6 z-20">
        <button onClick={() => setActiveTab('simulator')} className={`p-3 rounded-xl transition-all ${activeTab === 'simulator' ? 'bg-[#58a6ff]/20 text-[#58a6ff]' : 'text-[#8b949e] hover:text-white hover:bg-[#30363d]'}`} title="Visual Simulator">
          <GitPullRequest size={24} />
        </button>
        <button onClick={() => setActiveTab('learn')} className={`p-3 rounded-xl transition-all ${activeTab === 'learn' ? 'bg-[#e3b341]/20 text-[#e3b341]' : 'text-[#8b949e] hover:text-white hover:bg-[#30363d]'}`} title="Learn Git & GitHub">
          <GraduationCap size={24} />
        </button>
        <button onClick={() => setActiveTab('quiz')} className={`p-3 rounded-xl transition-all ${activeTab === 'quiz' ? 'bg-[#a371f7]/20 text-[#a371f7]' : 'text-[#8b949e] hover:text-white hover:bg-[#30363d]'}`} title="Practice Quiz">
          <BrainCircuit size={24} />
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        
        {activeTab === 'learn' && <LearnPanel />}
        {activeTab === 'quiz' && <QuizPanel />}

        {activeTab === 'simulator' && (
          <div className="flex-1 flex bg-[#0d1117]">
            {/* Context Sidebar for Simulator */}
            <motion.div initial={{ x: -300 }} animate={{ x: 0 }} className="w-64 bg-[#161b22] border-r border-[#30363d] flex flex-col z-10 shadow-2xl">
              <div className="p-4 border-b border-[#30363d] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#238636] flex items-center justify-center shadow-[0_0_10px_rgba(35,134,54,0.5)]">
                    <FolderPlus className="text-white" size={18} />
                  </div>
                  <h1 className="font-bold text-white text-sm">Git Explorer</h1>
                </div>
              </div>
              <div className="p-4 flex-1 overflow-y-auto space-y-5 custom-scrollbar">
                
                <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-3">
                  <div className="text-xs font-semibold text-[#8b949e] uppercase mb-1 flex items-center gap-1"><LayoutDashboard size={12}/> Current Branch</div>
                  <div className="font-mono text-[#58a6ff] text-base flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#58a6ff] animate-pulse"></span>
                    {activeBranch || 'N/A'}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#8b949e] uppercase flex items-center gap-1"><UploadCloud size={12}/> Staging Area</div>
                  <div className="border-2 border-dashed border-[#30363d] rounded-lg p-4 text-center cursor-pointer hover:border-[#58a6ff] transition-colors" onClick={() => fileInputRef.current?.click()}>
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                    <p className="text-xs text-[#8b949e]">Click to upload physical file</p>
                  </div>
                  {stagedFiles.length > 0 && (
                    <div className="bg-[#21262d] border border-[#30363d] rounded p-2">
                      {stagedFiles.map((f, i) => (
                        <div key={i} className="text-xs text-[#c9d1d9] flex items-center gap-1"><FileText size={10} className="text-[#2ea043]"/> {f}</div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Live Internal Explainer */}
                <div className="border-t border-[#30363d] pt-4 mt-4">
                  <div className="text-xs font-semibold text-[#e3b341] uppercase flex items-center gap-1 mb-2"><Info size={12}/> What happened internally?</div>
                  <div className="bg-[#e3b341]/10 border border-[#e3b341]/30 rounded p-3 text-xs text-[#e3b341]">
                    <span className="font-bold border-b border-[#e3b341]/30 pb-1 mb-2 block font-mono">[{internalLog.title}]</span>
                    <ul className="list-disc pl-4 space-y-1">
                      {internalLog.steps.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>

              </div>
            </motion.div>

            {/* Graph + Terminal Area */}
            <div className="flex-1 flex flex-col relative">
              
              <div className="h-12 border-b border-[#30363d] bg-[#161b22] flex items-center justify-between px-4 z-10">
                <button onClick={() => setLearningMode(!learningMode)} className={`flex items-center gap-2 text-xs px-3 py-1 rounded-full font-semibold border transition-colors ${learningMode ? 'bg-[#e3b341]/20 border-[#e3b341] text-[#e3b341]' : 'bg-[#21262d] border-[#30363d] text-[#8b949e] hover:text-[#c9d1d9]'}`}>
                  <BookOpen size={14}/> Node Tooltips: {learningMode ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Main Graph Viewer */}
              <div className="flex-1 relative">
                <div className="absolute inset-0 pattern-dots pattern-[#30363d] pattern-bg-transparent pattern-opacity-10 pattern-size-4" />
                <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView className="z-0" onNodeClick={(e, node) => node.data.onNodeClick()}>
                  <Background color="#30363d" gap={16} />
                  <Controls />
                </ReactFlow>

                {/* Selected Commit Panel */}
                <AnimatePresence>
                  {selectedCommit && (
                    <motion.div initial={{ x: 400, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 400, opacity: 0 }} className="absolute top-5 right-5 w-72 bg-[#161b22] border border-[#30363d] rounded-lg shadow-2xl p-4 z-20 flex flex-col max-h-[70vh]">
                      <div className="flex justify-between items-center mb-3 border-b border-[#30363d] pb-2">
                        <h2 className="text-lg font-bold text-white font-mono flex items-center gap-2"><GitCommit size={16} className="text-[#58a6ff]"/> {selectedCommit.id}</h2>
                        <button onClick={() => setSelectedCommit(null)} className="text-[#8b949e] hover:text-[#f85149]"><X size={16}/></button>
                      </div>
                      <div className="flex-1 overflow-y-auto space-y-3 text-sm pr-1 custom-scrollbar">
                        <div className="text-[#c9d1d9] bg-[#0d1117] p-2 rounded border border-[#30363d] text-xs">{selectedCommit.message}</div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div><span className="text-[#8b949e]">Author:</span> <br/>{selectedCommit.author}</div>
                          <div><span className="text-[#8b949e]">Branch:</span> <br/><span className="text-[#58a6ff] font-mono">{selectedCommit.branchName}</span></div>
                        </div>
                        <div className="pt-2 border-t border-[#30363d]">
                          <span className="text-[#8b949e] text-xs uppercase font-bold flex items-center gap-1 mb-2"><FolderPlus size={12}/> Snapshot Diff</span>
                          <div className="bg-[#0d1117] rounded border border-[#30363d] p-2 text-xs font-mono max-h-32 overflow-y-auto">
                            {diffs.added.length > 0 && <div className="text-[#2ea043] mb-1">+ Added: {diffs.added.join(', ')}</div>}
                            {diffs.deleted.length > 0 && <div className="text-[#f85149] mb-1 line-through">- Deleted: {diffs.deleted.join(', ')}</div>}
                            {diffs.kept.length > 0 && <div className="text-[#8b949e] mb-1">~ Kept: {diffs.kept.join(', ')}</div>}
                          </div>
                        </div>
                      </div>
                      <button onClick={() => handleRestore(selectedCommit.id)} className="mt-3 w-full bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-white py-1.5 rounded text-xs transition-colors flex items-center justify-center gap-1">
                        <RotateCcw size={14} /> Restore Snapshot
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Terminal Component */}
              <GitTerminal onCommand={parseTerminalCommand} outputHistory={terminalHistory} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
