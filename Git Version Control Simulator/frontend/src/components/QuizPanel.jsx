import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';

const questions = [
  {
    q: "Which command initializes a new Git repository?",
    options: ["git start", "git init", "git new", "git repo"],
    answer: 1
  },
  {
    q: "What does 'git commit' actually do internally?",
    options: ["Uploads code to GitHub", "Saves a snapshot of staged files", "Creates a new branch", "Deletes un-tracked files"],
    answer: 1
  },
  {
    q: "Which Git object type stores the actual file contents?",
    options: ["Tree", "Commit", "Blob", "Tag"],
    answer: 2
  },
  {
    q: "If you want to combine branch 'feature' into 'main', which command sequence is correct?",
    options: ["git checkout feature -> git merge main", "git checkout main -> git merge feature", "git merge main feature", "git branch --merge feature"],
    answer: 1
  }
];

export default function QuizPanel() {
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const handleSelect = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === questions[currentQ].answer;
    setIsCorrect(correct);
    if (correct) setScore(s => s + 1);
  };

  const nextQ = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelected(null);
      setIsCorrect(null);
    } else {
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[#0d1117] text-white">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-[#161b22] p-10 rounded-xl border border-[#30363d] text-center shadow-2xl">
          <h2 className="text-3xl font-bold text-[#58a6ff] mb-4">Quiz Completed!</h2>
          <p className="text-xl mb-6">You scored {score} out of {questions.length}</p>
          <button onClick={() => { setFinished(false); setCurrentQ(0); setScore(0); setSelected(null); setIsCorrect(null); }} className="bg-[#2ea043] px-6 py-2 rounded font-bold hover:bg-[#238636] transition-colors">Retake Quiz</button>
        </motion.div>
      </div>
    );
  }

  const q = questions[currentQ];

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#0d1117] text-[#c9d1d9] p-4 relative">
      <div className="absolute inset-0 pattern-dots pattern-[#30363d] pattern-bg-transparent pattern-opacity-10 pattern-size-4" />
      <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="relative w-full max-w-2xl bg-[#161b22] border border-[#30363d] rounded-xl shadow-2xl p-8">
        <div className="text-xs text-[#8b949e] font-bold uppercase mb-4 tracking-wider">Question {currentQ + 1} of {questions.length}</div>
        <h2 className="text-xl text-white font-semibold mb-6">{q.q}</h2>
        
        <div className="space-y-3">
          {q.options.map((opt, i) => {
            let stateClass = "border-[#30363d] hover:border-[#58a6ff] bg-[#0d1117]";
            if (selected !== null) {
              if (i === q.answer) stateClass = "border-[#2ea043] bg-[#2ea043]/10 text-[#2ea043]";
              else if (i === selected) stateClass = "border-[#f85149] bg-[#f85149]/10 text-[#f85149]";
              else stateClass = "border-[#30363d] opacity-50 bg-[#0d1117]";
            }

            return (
              <button 
                key={i} 
                onClick={() => handleSelect(i)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 flex items-center justify-between ${stateClass}`}
              >
                {opt}
                {selected !== null && i === q.answer && <CheckCircle size={18} className="text-[#2ea043]" />}
                {selected === i && i !== q.answer && <XCircle size={18} className="text-[#f85149]" />}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 flex justify-end">
            <button onClick={nextQ} className="bg-[#58a6ff] hover:bg-[#318bf0] text-white px-6 py-2 rounded font-semibold transition-colors">
              {currentQ === questions.length - 1 ? "Finish" : "Next Question"}
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
