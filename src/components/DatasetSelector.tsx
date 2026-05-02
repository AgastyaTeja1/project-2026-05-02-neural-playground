import { motion } from 'framer-motion';
import { datasetMeta } from '@/lib/datasets';
import type { DatasetName } from '@/types';

interface Props {
  selected: DatasetName;
  onSelect: (name: DatasetName) => void;
  disabled?: boolean;
}

const DATASETS: DatasetName[] = ['xor', 'circle', 'spiral', 'moon', 'checkerboard', 'gaussian'];

const difficultyColor: Record<string, string> = {
  Easy: 'text-emerald-400 bg-emerald-400/10',
  Medium: 'text-yellow-400 bg-yellow-400/10',
  Hard: 'text-red-400 bg-red-400/10',
};

export function DatasetSelector({ selected, onSelect, disabled }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {DATASETS.map(name => {
        const meta = datasetMeta[name];
        const isActive = selected === name;
        return (
          <motion.button
            key={name}
            onClick={() => !disabled && onSelect(name)}
            disabled={disabled}
            whileHover={!disabled ? { scale: 1.02 } : {}}
            whileTap={!disabled ? { scale: 0.98 } : {}}
            className={`relative p-3 rounded-xl border text-left transition-all duration-200 ${
              isActive
                ? 'border-neural-500 bg-neural-500/20 shadow-lg shadow-neural-500/20'
                : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {isActive && (
              <motion.div
                layoutId="dataset-indicator"
                className="absolute inset-0 rounded-xl bg-neural-500/10 border border-neural-400/30"
                initial={false}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
            <div className="relative">
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">{meta.icon}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono font-semibold ${difficultyColor[meta.difficulty]}`}
                >
                  {meta.difficulty}
                </span>
              </div>
              <p className="text-sm font-semibold text-white">{meta.label}</p>
              <p className="text-[10px] text-white/40 mt-0.5 leading-tight">{meta.description}</p>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
