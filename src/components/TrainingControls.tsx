import { motion } from 'framer-motion';
import { Play, Pause, Square, RefreshCw, Shuffle } from 'lucide-react';
import type { TrainingStatus } from '@/types';

interface Props {
  status: TrainingStatus;
  currentEpoch: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onRegenData: () => void;
}

export function TrainingControls({
  status,
  currentEpoch,
  onStart,
  onPause,
  onResume,
  onStop,
  onRegenData,
}: Props) {
  const isTraining = status === 'training';
  const isPaused = status === 'paused';
  const isIdle = status === 'idle';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        {isIdle && (
          <motion.button
            onClick={onStart}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm
              bg-gradient-to-r from-neural-600 to-neural-500 hover:from-neural-500 hover:to-neural-400
              shadow-lg shadow-neural-500/30 text-white transition-all active:scale-95"
          >
            <Play className="w-4 h-4 fill-current" />
            Start Training
          </motion.button>
        )}

        {isTraining && (
          <motion.button
            onClick={onPause}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm
              bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/40 text-yellow-400
              transition-all active:scale-95"
          >
            <Pause className="w-4 h-4 fill-current" />
            Pause
          </motion.button>
        )}

        {isPaused && (
          <motion.button
            onClick={onResume}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm
              bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-400
              transition-all active:scale-95"
          >
            <Play className="w-4 h-4 fill-current" />
            Resume
          </motion.button>
        )}

        {!isIdle && (
          <motion.button
            onClick={onStop}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="px-4 flex items-center justify-center gap-1.5 py-3 rounded-xl font-semibold text-sm
              bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400
              transition-all active:scale-95"
            title="Stop and reset"
          >
            <Square className="w-4 h-4 fill-current" />
          </motion.button>
        )}
      </div>

      <div className="flex gap-2">
        <motion.button
          onClick={onRegenData}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm
            bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white/80
            transition-all active:scale-95"
          title="Regenerate dataset"
        >
          <Shuffle className="w-3.5 h-3.5" />
          New Data
        </motion.button>

        <motion.button
          onClick={onStop}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm
            bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white/80
            transition-all active:scale-95"
          title="Reset network weights"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset
        </motion.button>
      </div>

      {(isTraining || isPaused) && (
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isTraining ? 'bg-emerald-400 animate-pulse' : 'bg-yellow-400'
            }`}
          />
          <span className="text-xs font-mono text-white/50">
            {isTraining ? 'Training' : 'Paused'} — Epoch {currentEpoch}
          </span>
        </div>
      )}
    </div>
  );
}
