import { Brain, Github, Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

export function Header() {
  const [dark, setDark] = useState(true);

  const toggleTheme = () => {
    setDark(d => {
      if (d) {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
      return !d;
    });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-neural-950/80 border-b border-white/10">
      <div className="max-w-screen-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neural-500 to-accent-purple flex items-center justify-center shadow-lg shadow-neural-500/30">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">Neural Playground</h1>
            <p className="text-[10px] text-white/40 font-mono leading-none">Interactive Neural Net Trainer</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          <span className="hidden sm:inline text-xs font-mono text-white/30 px-2 py-1 rounded-md bg-white/5 border border-white/10">
            v1.0.0
          </span>
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <a
            href="https://github.com/AgastyaTeja1"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
        </motion.div>
      </div>
    </header>
  );
}
