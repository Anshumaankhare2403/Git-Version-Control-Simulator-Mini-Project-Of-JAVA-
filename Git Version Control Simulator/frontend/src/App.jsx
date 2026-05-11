import React, { useEffect, useState, useCallback, useRef } from 'react';
import ReactFlow, { Background, Controls, MarkerType } from 'reactflow';
import 'reactflow/dist/style.css';
import { fetchHistory, fetchBranches, fetchActiveBranch, commitCode, createBranch, switchBranch, mergeBranch, stageFile, getStagedFiles, initRepo, restoreCommit, resetRepo } from './api';
import CommitNode from './components/CommitNode';
import GitTerminal from './components/Terminal';
import LearnPanel from './components/LearnPanel';
import QuizPanel from './components/QuizPanel';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, GitCommit, GitMerge, LayoutDashboard, Terminal, UploadCloud, FolderPlus, FileText, RotateCcw, BookOpen, BrainCircuit, GraduationCap, GitPullRequest, Info, Cloud, Download, Trash2, ArrowRight, Menu, X } from 'lucide-react';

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
  
  const [guiCommitMsg, setGuiCommitMsg] = useState('');
  const [guiAuthor, setGuiAuthor] = useState('');
  const [guiCreateBranch, setGuiCreateBranch] = useState('');
  const [guiSwitchBranch, setGuiSwitchBranch] = useState('');
  const [guiMergeBranch, setGuiMergeBranch] = useState('');

  // Mobile layout state
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);

  // Terminal State
  const [terminalHistory, setTerminalHistory] = useState([
    { type: 'output', text: 'Realistic Git Simulator running.\nType "git init" to begin.' }
  ]);

  // Internal Explanation State
  const [internalLog, setInternalLog] = useState({ title: 'Welcome', steps: ['Awaiting your first command.'] });

  // Educational Features
  const [learningMode, setLearningMode] = useState(true);
  const [playbackIndex, setPlaybackIndex] = useState(-1);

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
        position: { x: xMap[c.id] * 200 + 50, y: branchMap[c.branchName] * 120 + 100 },
        data: {
          label: c.id,
          branchName: c.branchName,
          isHead,
          message: c.message,
          timestamp: c.timestamp,
          files: c.files || [],
          author: c.author || 'Developer',
          learningMode: isLearningMode,
          onNodeClick: () => {
            setSelectedCommit(c);
            if (window.innerWidth < 768) setRightSidebarOpen(true); // Auto-open right sidebar on mobile
          }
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
    } catch {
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
    } catch {
      showToast('Failed to restore', 'error');
    }
  };

  const handleReset = async () => {
    try {
      await resetRepo();
      showToast('Repository memory cleared!');
      setTerminalHistory([{ type: 'output', text: 'Realistic Git Simulator running.\nType "git init" to begin.' }]);
      setInternalLog({ title: 'System Reset', steps: ['In-Memory structures cleared.'] });
      setSelectedCommit(null);
      setPlaybackIndex(-1);
      loadData();
    } catch {
      showToast('Failed to reset', 'error');
    }
  };

  const handleInitRepo = async () => {
    try {
      await initRepo();
      showToast('Repository Initialized');
      addTermLog('success', 'git init');
      updateInternalExplanation('git init', [
        `Created '.gitsimulator' hidden directory.`,
        `Created subdirectories: objects, refs, branches, commits, staging.`,
        `Set HEAD pointer to 'main' branch reference.`
      ]);
      loadData();
    } catch { showToast('Failed to init repo', 'error'); }
  };

  const handleGuiCommit = async () => {
    if (!guiCommitMsg.trim()) return showToast('Commit message is required', 'error');
    try {
      await commitCode(guiCommitMsg, guiAuthor || 'Developer');
      showToast(`Commit created on ${activeBranch}`);
      addTermLog('success', `[${activeBranch}] ${guiCommitMsg} (via GUI)`);
      updateInternalExplanation('git commit', [
        `Created a Tree object capturing the current Staging Area.`,
        `Created a Commit object pointing to the Tree object.`,
        `Linked the new Commit to its parent commit.`,
        `Advanced the '${activeBranch}' branch pointer to this new Commit hash.`
      ]);
      setGuiCommitMsg('');
      setPlaybackIndex(-1);
      if (window.innerWidth < 768) setLeftSidebarOpen(false); // Auto-close sidebar on mobile
      loadData();
    } catch(err) {
      showToast(err.response?.data?.error || 'Commit failed.', 'error');
    }
  };

  const handleGuiBranchCreate = async () => {
    if (!guiCreateBranch.trim()) return showToast('Branch name required', 'error');
    try {
      await createBranch(guiCreateBranch);
      showToast(`Branch ${guiCreateBranch} created`);
      addTermLog('success', `git branch ${guiCreateBranch}`);
      updateInternalExplanation('git branch', [`Created a new file .gitsimulator/refs/heads/${guiCreateBranch}.`, `Wrote the current HEAD commit hash into this new file.`]);
      setGuiCreateBranch('');
      loadData();
    } catch(err) { showToast(err.response?.data?.error || 'Failed to create branch', 'error'); }
  };

  const handleGuiBranchSwitch = async () => {
    if (!guiSwitchBranch.trim()) return showToast('Select a branch to switch', 'error');
    try {
      await switchBranch(guiSwitchBranch);
      showToast(`Switched to ${guiSwitchBranch}`);
      addTermLog('success', `git switch ${guiSwitchBranch}`);
      updateInternalExplanation('git switch', [`Updated HEAD pointer to point to refs/heads/${guiSwitchBranch}.`, `Cleared Working Directory.`, `Copied files from the Commit's Snapshot Tree.`]);
      if (window.innerWidth < 768) setLeftSidebarOpen(false); // Auto-close sidebar on mobile
      loadData();
    } catch(err) { showToast('Failed to switch branch', 'error'); }
  };

  const handleGuiMerge = async () => {
    if (!guiMergeBranch.trim()) return showToast('Select a branch to merge', 'error');
    try {
      await mergeBranch(guiMergeBranch);
      showToast(`Merged ${guiMergeBranch}`);
      addTermLog('success', `git merge ${guiMergeBranch}`);
      updateInternalExplanation('git merge', [`Identified common ancestor.`, `Calculated 3-way diff.`, `Generated a new Merge Commit.`]);
      setPlaybackIndex(-1);
      if (window.innerWidth < 768) setLeftSidebarOpen(false); // Auto-close sidebar on mobile
      loadData();
    } catch(err) { showToast(err.response?.data?.error || 'Merge failed', 'error'); }
  };

  const handleSimulatedAction = (cmd, title, desc) => {
    addTermLog('output', `[Simulation] git ${cmd} executed.`);
    showToast(`Simulated: ${cmd}`);
    updateInternalExplanation(`git ${cmd}`, [desc]);
    if (window.innerWidth < 768) setRightSidebarOpen(false); // Auto-close sidebar on mobile
  };

  // ----- Realistic Terminal Command Parser -----
  const parseTerminalCommand = async (rawInput) => {
    addTermLog('input', rawInput);
    const cmd = rawInput.trim();
    const parts = cmd.split(' ').filter(p => p.length > 0);
    
    if (parts[0] !== 'git') return addTermLog('error', `bash: ${parts[0]}: command not found`);
    const command = parts[1];

    switch(command) {
      case 'init': await handleInitRepo(); break;
      case 'status':
        addTermLog('output', `On branch ${activeBranch || 'none'}`);
        if (stagedFiles.length > 0) addTermLog('success', `Changes to be committed:\n\tnew file:   ${stagedFiles.join('\n\tnew file:   ')}`);
        else addTermLog('output', 'nothing to commit, working tree clean');
        break;
      case 'add':
        addTermLog('output', `Simulation: Click "Upload File" in sidebar to stage files.`);
        break;
      case 'commit': {
        const msgIdx = parts.indexOf('-m');
        if (msgIdx === -1 || !parts[msgIdx + 1]) { addTermLog('error', 'Aborting commit due to empty commit message.'); break; }
        const message = cmd.substring(cmd.indexOf(parts[msgIdx + 1])).replace(/['"]/g, '');
        try {
          await commitCode(message, 'Terminal User');
          addTermLog('success', `[${activeBranch}] ${message}`);
          loadData();
        } catch(err) { addTermLog('error', err.response?.data?.error || 'Commit failed.'); }
        break;
      }
      case 'branch': {
        if (parts.length === 2) addTermLog('output', branches.map(b => (b.name === activeBranch ? `* ${b.name}` : `  ${b.name}`)).join('\n'));
        else {
          try { await createBranch(parts[2]); addTermLog('success', `Created branch ${parts[2]}`); loadData(); } 
          catch(err) { addTermLog('error', err.response?.data?.error || 'Failed to create branch.'); }
        }
        break;
      }
      case 'switch':
      case 'checkout': {
        let target = parts[2];
        if ((parts[1] === 'checkout' && parts[2] === '-b') || (parts[1] === 'switch' && parts[2] === '-c')) {
           target = parts[3];
           await createBranch(target);
        }
        try { await switchBranch(target); addTermLog('success', `Switched to branch '${target}'`); loadData(); } 
        catch(err) { addTermLog('error', `error: pathspec '${target}' did not match any file(s) known to git`); }
        break;
      }
      case 'merge': {
        if (parts.length < 3) return addTermLog('error', 'Usage: git merge <branch>');
        try { await mergeBranch(parts[2]); addTermLog('success', `Merge made by the 'recursive' strategy.`); loadData(); } 
        catch(err) { addTermLog('error', `merge: ${parts[2]} - not something we can merge`); }
        break;
      }
      case 'log':
        const logs = commits.map(c => `commit ${c.id}\nAuthor: ${c.author}\nDate: ${c.timestamp}\n\n    ${c.message}\n`).reverse().join('\n');
        addTermLog('output', logs || 'No commits yet.');
        break;
      case 'clear': setTerminalHistory([]); break;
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
    <div className="flex flex-col-reverse md:flex-row h-screen bg-[#0d1117] text-[#c9d1d9] font-sans overflow-hidden">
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

      {/* Global Sidebar Menu (Bottom Nav on Mobile, Side on Desktop) */}
      <div className="w-full md:w-16 h-16 md:h-full bg-[#161b22] border-t md:border-t-0 md:border-r border-[#30363d] flex flex-row md:flex-col items-center justify-around md:justify-start md:py-4 z-50 shadow-[0_-5px_15px_rgba(0,0,0,0.3)] md:shadow-none md:space-y-6 shrink-0">
        <button onClick={() => setActiveTab('simulator')} className={`p-2 md:p-3 rounded-xl transition-all ${activeTab === 'simulator' ? 'bg-[#58a6ff]/20 text-[#58a6ff]' : 'text-[#8b949e] hover:text-white hover:bg-[#30363d]'}`} title="Visual Simulator">
          <LayoutDashboard size={24} />
        </button>
        <button onClick={() => setActiveTab('learn')} className={`p-2 md:p-3 rounded-xl transition-all ${activeTab === 'learn' ? 'bg-[#e3b341]/20 text-[#e3b341]' : 'text-[#8b949e] hover:text-white hover:bg-[#30363d]'}`} title="Learn Git & GitHub">
          <GraduationCap size={24} />
        </button>
        <button onClick={() => setActiveTab('quiz')} className={`p-2 md:p-3 rounded-xl transition-all ${activeTab === 'quiz' ? 'bg-[#a371f7]/20 text-[#a371f7]' : 'text-[#8b949e] hover:text-white hover:bg-[#30363d]'}`} title="Practice Quiz">
          <BrainCircuit size={24} />
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col relative overflow-hidden h-full">
        
        {activeTab === 'learn' && <LearnPanel />}
        {activeTab === 'quiz' && <QuizPanel />}

        {activeTab === 'simulator' && (
          <div className="flex-1 flex flex-col md:flex-row bg-[#0d1117] relative overflow-hidden h-full">
            
            {/* Mobile Header (Only visible on small screens) */}
            <div className="md:hidden flex items-center justify-between bg-[#161b22] border-b border-[#30363d] p-3 z-30 shrink-0">
              <button onClick={() => setLeftSidebarOpen(true)} className="p-1.5 bg-[#21262d] rounded text-white flex gap-2 items-center text-xs font-bold border border-[#30363d] hover:bg-[#30363d] transition-colors">
                <Menu size={16} /> Dashboard
              </button>
              <span className="font-bold text-[#58a6ff] text-sm truncate px-2 font-mono">{activeBranch ? `[${activeBranch}]` : 'Git Simulator'}</span>
              <button onClick={() => setRightSidebarOpen(true)} className="p-1.5 bg-[#21262d] rounded text-[#a371f7] flex gap-2 items-center text-xs font-bold border border-[#30363d] hover:bg-[#30363d] transition-colors">
                Logs <Info size={16} />
              </button>
            </div>

            {/* Mobile Overlay Backgrounds */}
            {leftSidebarOpen && <div className="md:hidden absolute inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={() => setLeftSidebarOpen(false)} />}
            {rightSidebarOpen && <div className="md:hidden absolute inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={() => setRightSidebarOpen(false)} />}

            {/* LEFT SIDEBAR: Operations Dashboard */}
            <div className={`absolute md:static top-0 left-0 h-full z-50 md:z-10 bg-[#161b22] border-r border-[#30363d] flex flex-col w-[85%] sm:w-[320px] transition-transform duration-300 ease-in-out ${leftSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} shadow-2xl shrink-0`}>
              <div className="p-4 border-b border-[#30363d] bg-[#0d1117] flex justify-between items-center shrink-0">
                <h1 className="font-bold text-white text-sm flex items-center gap-2"><LayoutDashboard size={16} className="text-[#58a6ff]"/> Git Operations</h1>
                <button onClick={() => setLeftSidebarOpen(false)} className="md:hidden text-[#8b949e] hover:text-white"><X size={20}/></button>
              </div>
              
              <div className="p-4 flex-1 overflow-y-auto space-y-6 custom-scrollbar pb-24 md:pb-4">
                
                {/* Status Panel */}
                <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-3">
                  <div className="text-xs font-semibold text-[#8b949e] uppercase mb-1 flex items-center gap-1"><GitPullRequest size={12}/> Current Branch</div>
                  <div className="font-mono text-[#58a6ff] text-base flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#58a6ff] animate-pulse"></span>
                    {activeBranch || 'N/A'}
                  </div>
                </div>

                {/* Repo Control Panel */}
                <div className="space-y-2 border-t border-[#30363d] pt-4">
                  <div className="text-xs font-semibold text-[#8b949e] uppercase flex items-center gap-1"><FolderPlus size={12}/> Repository</div>
                  <div className="flex gap-2">
                    <button onClick={handleInitRepo} className="flex-1 bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-white py-2 rounded-lg text-xs font-semibold transition-all shadow-md active:scale-95">Init Repo</button>
                    <button onClick={handleReset} className="flex-1 bg-[#f85149]/10 hover:bg-[#f85149] border border-[#f85149] text-[#f85149] hover:text-white py-2 rounded-lg text-xs font-semibold transition-all shadow-md active:scale-95 flex items-center justify-center gap-1"><Trash2 size={12}/> Reset</button>
                  </div>
                </div>

                {/* File Management Panel */}
                <div className="space-y-2 border-t border-[#30363d] pt-4">
                  <div className="text-xs font-semibold text-[#8b949e] uppercase flex items-center gap-1"><UploadCloud size={12}/> File Management</div>
                  <div className="border-2 border-dashed border-[#30363d] rounded-lg p-4 text-center cursor-pointer hover:border-[#58a6ff] hover:bg-[#58a6ff]/5 transition-colors group" onClick={() => fileInputRef.current?.click()}>
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                    <p className="text-xs text-[#8b949e] group-hover:text-[#c9d1d9] transition-colors">Click to upload physical file to Staging Area</p>
                  </div>
                  {stagedFiles.length > 0 && (
                    <div className="bg-[#21262d] border border-[#30363d] rounded-lg p-2 shadow-inner">
                      <div className="text-[10px] text-[#8b949e] mb-1 font-mono uppercase font-bold tracking-wider">Staged Files:</div>
                      {stagedFiles.map((f, i) => (
                        <div key={i} className="text-xs text-[#c9d1d9] flex items-center gap-1.5 py-1 border-b border-[#30363d] last:border-0"><FileText size={12} className="text-[#2ea043]"/> {f}</div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Commit Panel */}
                <div className="border-t border-[#30363d] pt-4">
                  <div className="text-xs font-semibold text-[#8b949e] uppercase flex items-center gap-1 mb-2"><GitCommit size={12}/> Create Commit</div>
                  <div className="bg-[#21262d] border border-[#30363d] rounded-lg p-3 relative overflow-hidden shadow-lg">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#2ea043]"></div>
                    <input type="text" placeholder="Commit Message..." className="w-full bg-[#0d1117] border border-[#30363d] rounded-md p-2.5 text-xs text-white mb-2 focus:border-[#58a6ff] focus:ring-1 focus:ring-[#58a6ff] outline-none placeholder-[#8b949e] transition-all" 
                      value={guiCommitMsg} onChange={e => setGuiCommitMsg(e.target.value)} />
                    <input type="text" placeholder="Author (optional)" className="w-full bg-[#0d1117] border border-[#30363d] rounded-md p-2.5 text-xs text-white mb-3 focus:border-[#58a6ff] focus:ring-1 focus:ring-[#58a6ff] outline-none placeholder-[#8b949e] transition-all" 
                      value={guiAuthor} onChange={e => setGuiAuthor(e.target.value)} />
                    <button onClick={handleGuiCommit} disabled={!guiCommitMsg.trim()} className="w-full bg-[#2ea043] hover:bg-[#238636] text-white font-bold py-2.5 rounded-md text-xs transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 flex justify-center items-center gap-2">
                      <GitCommit size={14} /> Commit Changes
                    </button>
                  </div>
                </div>

                {/* Branch Management Panel */}
                <div className="border-t border-[#30363d] pt-4">
                  <div className="text-xs font-semibold text-[#8b949e] uppercase flex items-center gap-1 mb-2"><GitBranch size={12}/> Branching</div>
                  
                  <div className="flex gap-2 mb-3">
                    <input type="text" placeholder="New branch..." className="flex-1 bg-[#0d1117] border border-[#30363d] rounded-md p-2 text-xs text-white focus:border-[#58a6ff] outline-none transition-all" 
                      value={guiCreateBranch} onChange={e => setGuiCreateBranch(e.target.value)} />
                    <button onClick={handleGuiBranchCreate} className="bg-[#21262d] border border-[#30363d] hover:bg-[#30363d] text-white px-3 rounded-md text-xs font-semibold transition-all active:scale-95 shadow-sm">Create</button>
                  </div>

                  <div className="flex gap-2">
                    <select className="flex-1 bg-[#0d1117] border border-[#30363d] rounded-md p-2 text-xs text-white focus:border-[#58a6ff] outline-none transition-all cursor-pointer"
                      value={guiSwitchBranch} onChange={e => setGuiSwitchBranch(e.target.value)}>
                      <option value="">Select branch...</option>
                      {branches.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
                    </select>
                    <button onClick={handleGuiBranchSwitch} className="bg-[#58a6ff] hover:bg-[#1f6feb] text-white px-3 rounded-md text-xs font-semibold transition-all active:scale-95 shadow-md">Switch</button>
                  </div>
                </div>

                {/* Merge Panel */}
                <div className="border-t border-[#30363d] pt-4">
                  <div className="text-xs font-semibold text-[#8b949e] uppercase flex items-center gap-1 mb-2"><GitPullRequest size={12}/> Merge</div>
                  <div className="bg-[#21262d] border border-[#30363d] rounded-lg p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-2 text-xs text-[#8b949e]">
                      Merge into <span className="text-[#58a6ff] font-mono bg-[#0d1117] px-1 rounded">{activeBranch}</span> from:
                    </div>
                    <select className="w-full bg-[#0d1117] border border-[#30363d] rounded-md p-2 text-xs text-white focus:border-[#a371f7] outline-none mb-3 cursor-pointer transition-all"
                      value={guiMergeBranch} onChange={e => setGuiMergeBranch(e.target.value)}>
                      <option value="">Select source branch...</option>
                      {branches.filter(b => b.name !== activeBranch).map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
                    </select>
                    <button onClick={handleGuiMerge} className="w-full bg-[#a371f7] hover:bg-[#8957e5] text-white py-2.5 rounded-md text-xs transition-all font-bold shadow-md active:scale-95 flex justify-center items-center gap-2">
                      <GitMerge size={14} /> Merge Branch
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* CENTER: Graph + Terminal Area */}
            <div className="flex-1 flex flex-col relative border-r border-[#30363d] min-w-0 h-full">
              
              <div className="h-10 md:h-12 border-b border-[#30363d] bg-[#161b22] flex items-center justify-between px-3 md:px-4 z-10 shrink-0">
                <div className="flex items-center gap-3">
                  <button onClick={() => setLearningMode(!learningMode)} className={`flex items-center gap-1.5 md:gap-2 text-[10px] md:text-xs px-2 md:px-3 py-1 md:py-1.5 rounded-full font-semibold border transition-all ${learningMode ? 'bg-[#e3b341]/20 border-[#e3b341] text-[#e3b341] shadow-[0_0_8px_rgba(227,179,65,0.3)]' : 'bg-[#21262d] border-[#30363d] text-[#8b949e] hover:text-[#c9d1d9]'}`}>
                    <BookOpen size={14}/> Educational Context: {learningMode ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* Main Graph Viewer */}
              <div className="flex-1 relative bg-[#0d1117] min-h-0 flex items-center justify-center">
                <div className="absolute inset-0 pattern-dots pattern-[#30363d] pattern-bg-transparent pattern-opacity-20 pattern-size-4" />
                {nodes.length > 0 ? (
                  <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView className="z-0 absolute inset-0" style={{ width: '100%', height: '100%' }} onNodeClick={(e, node) => node.data.onNodeClick()}>
                    <Background color="#30363d" gap={20} />
                    <Controls className="bg-[#21262d] border border-[#30363d] fill-white rounded-lg shadow-xl" />
                  </ReactFlow>
                ) : (
                  <div className="z-10 text-center flex flex-col items-center">
                    <div className="p-4 bg-[#21262d] rounded-full mb-4 border border-[#30363d]"><GitCommit size={32} className="text-[#8b949e]" /></div>
                    <p className="text-[#c9d1d9] font-bold text-lg">No commits available yet.</p>
                    <p className="text-[#8b949e] text-sm mt-2 max-w-sm text-center">Initialize the repository and make your first commit to see the graph.</p>
                  </div>
                )}
              </div>

              {/* Terminal Component */}
              <div className="h-[200px] md:h-64 border-t border-[#30363d] shrink-0">
                 <GitTerminal onCommand={parseTerminalCommand} outputHistory={terminalHistory} />
              </div>
            </div>

            {/* RIGHT SIDEBAR: Details & Explanations */}
            <div className={`absolute md:static top-0 right-0 h-full z-50 md:z-10 bg-[#161b22] flex flex-col w-[85%] sm:w-[320px] transition-transform duration-300 ease-in-out ${rightSidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'} shadow-[-10px_0_20px_rgba(0,0,0,0.5)] md:shadow-none shrink-0`}>
              <div className="p-4 border-b border-[#30363d] bg-[#0d1117] flex justify-between items-center shrink-0">
                <h1 className="font-bold text-white text-sm flex items-center gap-2"><Info size={16} className="text-[#a371f7]"/> Inspection & Logs</h1>
                <button onClick={() => setRightSidebarOpen(false)} className="md:hidden text-[#8b949e] hover:text-white"><X size={20}/></button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar pb-24 md:pb-4">
                
                {/* Live Internal Explainer */}
                <div>
                  <div className="text-xs font-semibold text-[#e3b341] uppercase flex items-center gap-1 mb-2"><Terminal size={12}/> What happened internally?</div>
                  <div className="bg-[#e3b341]/10 border border-[#e3b341]/30 rounded-lg p-3 text-xs text-[#e3b341] shadow-inner">
                    <span className="font-bold border-b border-[#e3b341]/30 pb-1.5 mb-2.5 block font-mono">[{internalLog.title}]</span>
                    <ul className="list-disc pl-4 space-y-1.5 leading-relaxed">
                      {internalLog.steps.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>

                {/* Selected Commit Panel */}
                <AnimatePresence mode="wait">
                  {selectedCommit ? (
                    <motion.div key={selectedCommit.id} initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }} className="bg-[#21262d] border border-[#30363d] rounded-xl shadow-lg p-4 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-[#58a6ff]"></div>
                      <div className="flex justify-between items-center mb-3 border-b border-[#30363d] pb-2">
                        <h2 className="text-sm font-bold text-white font-mono flex items-center gap-2"><GitCommit size={14} className="text-[#58a6ff]"/> {selectedCommit.id}</h2>
                      </div>
                      <div className="space-y-4 text-sm">
                        <div className="text-[#c9d1d9] bg-[#0d1117] p-2.5 rounded-md border border-[#30363d] text-xs font-bold shadow-inner leading-relaxed">{selectedCommit.message}</div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="bg-[#0d1117] p-2 rounded border border-[#30363d]"><span className="text-[#8b949e] text-[10px] uppercase font-bold tracking-wider mb-1 block">Author</span> <span className="text-white truncate block">{selectedCommit.author}</span></div>
                          <div className="bg-[#0d1117] p-2 rounded border border-[#30363d]"><span className="text-[#8b949e] text-[10px] uppercase font-bold tracking-wider mb-1 block">Branch</span> <span className="text-[#58a6ff] font-mono truncate block">{selectedCommit.branchName}</span></div>
                        </div>
                        <div className="pt-3 border-t border-[#30363d]">
                          <span className="text-[#8b949e] text-[10px] uppercase font-bold tracking-wider flex items-center gap-1 mb-2"><FolderPlus size={12}/> File Diff Viewer</span>
                          <div className="bg-[#0d1117] rounded-md border border-[#30363d] p-2.5 text-[11px] font-mono max-h-48 overflow-y-auto custom-scrollbar">
                            {diffs.added.length > 0 && diffs.added.map(f => <div key={f} className="text-[#2ea043] mb-1 truncate">+ Added: {f}</div>)}
                            {diffs.deleted.length > 0 && diffs.deleted.map(f => <div key={f} className="text-[#f85149] mb-1 line-through truncate">- Deleted: {f}</div>)}
                            {diffs.kept.length > 0 && diffs.kept.map(f => <div key={f} className="text-[#8b949e] mb-1 truncate">~ Kept: {f}</div>)}
                            {diffs.added.length === 0 && diffs.deleted.length === 0 && diffs.kept.length === 0 && <div className="text-[#8b949e] italic text-center py-2">No file changes</div>}
                          </div>
                        </div>
                      </div>
                      <button onClick={() => handleRestore(selectedCommit.id)} className="mt-4 w-full bg-[#30363d] hover:bg-[#f85149] hover:border-[#f85149] hover:text-white border border-[#8b949e] text-[#c9d1d9] py-2 rounded-md text-xs transition-all flex items-center justify-center gap-1.5 font-bold shadow-md active:scale-95">
                        <RotateCcw size={14} /> Restore This Snapshot
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border border-dashed border-[#30363d] rounded-xl p-8 text-center text-[#8b949e] text-xs flex flex-col items-center gap-3 bg-[#0d1117]">
                      <div className="p-3 bg-[#21262d] rounded-full"><GitCommit size={24} className="text-[#58a6ff]" /></div>
                      Click a commit node on the graph to inspect details and view file diffs.
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Simulated Remote Panel */}
                <div className="pt-4 border-t border-[#30363d]">
                  <div className="text-xs font-semibold text-[#8b949e] uppercase flex items-center gap-1 mb-3"><Cloud size={12}/> Remote Sync Simulation</div>
                  <div className="grid grid-cols-2 gap-2">
                     <button onClick={() => handleSimulatedAction('fetch origin', 'Simulated Network Request', 'Simulated fetching objects and refs from remote repository.')} className="bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-all shadow-sm active:scale-95"><Download size={14}/> Fetch</button>
                     <button onClick={() => handleSimulatedAction('push origin main', 'Simulated Network Upload', 'Simulated pushing local commits to remote origin.')} className="bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-all shadow-sm active:scale-95"><UploadCloud size={14}/> Push</button>
                     <button onClick={() => handleSimulatedAction('stash', 'Simulated Stash Save', 'Simulated saving uncommitted changes to temporary stash stack.')} className="bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-[#c9d1d9] py-2.5 rounded-lg flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-all shadow-sm active:scale-95 col-span-2"><ArrowRight size={14}/> Git Stash Changes</button>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default App;
