import { motion } from 'framer-motion';
import type { TrainingMetrics } from '@/types';

interface Props {
  metrics?: TrainingMetrics;
  epoch: number;
  totalParams: number;
}

interface StatCardProps {
  label: string;
  value: string;
  subValue?: string;
  color: string;
  gradient: string;
}

function StatCard({ label, value, subValue, color, gradient }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative p-3 rounded-xl border border-white/10 bg-white/5 overflow-hidden`}
    >
      <div
        className="absolute inset-0 opacity-10"
        style={{ background: gradient }}
      />
      <p className="relative text-[10px] uppercase tracking-wider text-white/40 mb-1 font-semibold">{label}</p>
      <p className={`relative text-xl font-bold font-mono ${color}`}>{value}</p>
      {subValue && <p className="relative text-[10px] font-mono text-white/30 mt-0.5">{subValue}</p>}
    </motion.div>
  );
}

function computeAccuracyPct(acc?: number): string {
  if (acc === undefined || acc === null || isNaN(acc)) return '--';
  return `${(acc * 100).toFixed(1)}%`;
}

function formatLoss(loss?: number): string {
  if (loss === undefined || loss === null || isNaN(loss)) return '--';
  if (loss < 0.001) return loss.toExponential(2);
  return loss.toFixed(4);
}

export function StatsPanel({ metrics, epoch, totalParams }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <StatCard
        label="Train Loss"
        value={formatLoss(metrics?.loss)}
        color="text-neural-300"
        gradient="linear-gradient(135deg, #6366f1, #8b5cf6)"
      />
      <StatCard
        label="Val Loss"
        value={formatLoss(metrics?.valLoss)}
        color="text-cyan-300"
        gradient="linear-gradient(135deg, #06b6d4, #3b82f6)"
      />
      <StatCard
        label="Train Acc"
        value={computeAccuracyPct(metrics?.accuracy)}
        color="text-emerald-300"
        gradient="linear-gradient(135deg, #10b981, #059669)"
      />
      <StatCard
        label="Val Acc"
        value={computeAccuracyPct(metrics?.valAccuracy)}
        color="text-yellow-300"
        gradient="linear-gradient(135deg, #f59e0b, #d97706)"
      />
      <StatCard
        label="Epoch"
        value={epoch.toLocaleString()}
        color="text-white"
        gradient="linear-gradient(135deg, #374151, #1f2937)"
      />
      <StatCard
        label="Parameters"
        value={totalParams.toLocaleString()}
        color="text-pink-300"
        gradient="linear-gradient(135deg, #ec4899, #be185d)"
      />
    </div>
  );
}

export function computeTotalParams(config: { hiddenLayers: { neurons: number }[]; inputFeatures: number; outputNeurons: number }): number {
  const sizes = [config.inputFeatures, ...config.hiddenLayers.map(l => l.neurons), config.outputNeurons];
  let total = 0;
  for (let i = 1; i < sizes.length; i++) {
    total += sizes[i] * sizes[i - 1] + sizes[i];
  }
  return total;
}
