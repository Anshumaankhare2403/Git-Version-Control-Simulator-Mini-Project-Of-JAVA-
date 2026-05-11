import React, { useState } from 'react';
import { Book, GitCommit, GitBranch, Cloud, Play, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const tutorials = [
  {
    id: 'basics',
    title: 'Git Basics',
    icon: <Book size={16} />,
    content: (
      <div className="space-y-4 text-sm">
        <h2 className="text-xl font-bold text-white mb-2">What is Git?</h2>
        <p className="text-[#8b949e]">Git is a distributed Version Control System (VCS) that tracks changes in any set of computer files, usually used for coordinating work among programmers.</p>
        
        <div className="bg-[#0d1117] p-4 rounded border border-[#30363d]">
          <h3 className="font-bold text-[#58a6ff] mb-2">The Three Areas of Git:</h3>
          <ul className="list-disc pl-5 space-y-2 text-[#c9d1d9]">
            <li><strong className="text-white">Working Directory:</strong> Your actual files on your computer.</li>
            <li><strong className="text-white">Staging Area (Index):</strong> Where you place files you want to commit using <code className="bg-[#161b22] px-1 rounded text-[#a371f7]">git add</code>.</li>
            <li><strong className="text-white">Repository (.git):</strong> Where Git permanently stores the snapshot using <code className="bg-[#161b22] px-1 rounded text-[#a371f7]">git commit</code>.</li>
          </ul>
        </div>
      </div>
    )
  },
  {
    id: 'internals',
    title: 'Internal Working',
    icon: <GitCommit size={16} />,
    content: (
      <div className="space-y-4 text-sm">
        <h2 className="text-xl font-bold text-white mb-2">How Git Works Internally</h2>
        <p className="text-[#8b949e]">Git does not store differences (diffs). Instead, it stores a stream of snapshots!</p>
        
        <div className="bg-[#0d1117] p-4 rounded border border-[#30363d]">
          <h3 className="font-bold text-[#58a6ff] mb-2">Objects in Git:</h3>
          <ul className="space-y-3 text-[#c9d1d9]">
            <li>🟣 <strong className="text-white">Blob:</strong> Stores file data (the contents, not the filename).</li>
            <li>🟢 <strong className="text-white">Tree:</strong> Represents a directory. It points to blobs and other trees.</li>
            <li>🔵 <strong className="text-white">Commit:</strong> Points to a Tree and contains metadata (Author, Date, Parent Commit).</li>
          </ul>
        </div>
        <p className="text-[#8b949e] italic">Try selecting a commit in the Simulator to view the Snapshot Tree!</p>
      </div>
    )
  },
  {
    id: 'branching',
    title: 'Branching & Merging',
    icon: <GitBranch size={16} />,
    content: (
      <div className="space-y-4 text-sm">
        <h2 className="text-xl font-bold text-white mb-2">Branching Strategies</h2>
        <p className="text-[#8b949e]">A branch in Git is simply a lightweight movable pointer to a commit. The default branch name is usually <code>main</code> or <code>master</code>.</p>
        
        <div className="bg-[#0d1117] p-4 rounded border border-[#30363d]">
          <h3 className="font-bold text-[#58a6ff] mb-2">Merging:</h3>
          <p className="mb-2">When you use <code className="bg-[#161b22] px-1 rounded text-[#a371f7]">git merge feature</code>, Git finds a common ancestor between your current branch and the feature branch, and creates a new "Merge Commit" tying them together.</p>
          <div className="text-center font-mono text-[#e3b341]">
            C1 → C2 → C4 (main)<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;↘&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;↙<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;C3 (feature)
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'github',
    title: 'GitHub & Collaboration',
    icon: <Cloud size={16} />,
    content: (
      <div className="space-y-4 text-sm">
        <h2 className="text-xl font-bold text-white mb-2">What is GitHub?</h2>
        <p className="text-[#8b949e]">GitHub is a cloud hosting platform for Git repositories. It adds features like Pull Requests, Issues, and Actions.</p>
        
        <div className="bg-[#0d1117] p-4 rounded border border-[#30363d]">
          <h3 className="font-bold text-[#58a6ff] mb-2">Standard Workflow:</h3>
          <ol className="list-decimal pl-5 space-y-2 text-[#c9d1d9]">
            <li><code className="bg-[#161b22] px-1 rounded text-[#a371f7]">git clone</code> - Download a remote repository.</li>
            <li><code className="bg-[#161b22] px-1 rounded text-[#a371f7]">git fetch</code> - Get latest updates without merging.</li>
            <li><code className="bg-[#161b22] px-1 rounded text-[#a371f7]">git pull</code> - Fetch and merge automatically.</li>
            <li><code className="bg-[#161b22] px-1 rounded text-[#a371f7]">git push</code> - Send local commits to GitHub.</li>
          </ol>
        </div>
      </div>
    )
  }
];

export default function LearnPanel() {
  const [activeTab, setActiveTab] = useState(tutorials[0].id);

  const currentTab = tutorials.find(t => t.id === activeTab);

  return (
    <div className="flex h-full bg-[#0d1117] text-[#c9d1d9]">
      <div className="w-64 bg-[#161b22] border-r border-[#30363d] flex flex-col">
        <div className="p-4 font-bold text-white border-b border-[#30363d]">Git Learning Module</div>
        <div className="flex-1 overflow-y-auto">
          {tutorials.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`w-full flex items-center gap-3 p-3 text-sm transition-colors text-left ${activeTab === t.id ? 'bg-[#30363d] text-white border-r-4 border-[#58a6ff]' : 'text-[#8b949e] hover:bg-[#21262d] hover:text-[#c9d1d9]'}`}
            >
              {t.icon} {t.title}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 p-8 overflow-y-auto relative">
        <div className="absolute inset-0 pattern-dots pattern-[#30363d] pattern-bg-transparent pattern-opacity-10 pattern-size-4" />
        <motion.div 
          key={activeTab} 
          initial={{ opacity: 0, y: 10 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="relative max-w-3xl mx-auto bg-[#161b22] border border-[#30363d] p-8 rounded-xl shadow-2xl"
        >
          {currentTab?.content}
        </motion.div>
      </div>
    </div>
  );
}
