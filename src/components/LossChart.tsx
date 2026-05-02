import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { TrainingMetrics } from '@/types';

interface Props {
  metrics: TrainingMetrics[];
  showAccuracy?: boolean;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: number;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-neural-900/95 border border-white/10 rounded-lg p-3 backdrop-blur-sm text-xs">
      <p className="text-white/60 mb-1 font-mono">Epoch {label}</p>
      {payload.map(entry => (
        <p key={entry.name} style={{ color: entry.color }} className="font-mono">
          {entry.name}: {entry.value.toFixed(4)}
        </p>
      ))}
    </div>
  );
}

export function LossChart({ metrics, showAccuracy = false }: Props) {
  if (metrics.length === 0) {
    return (
      <div className="w-full h-48 flex items-center justify-center text-white/30 text-sm font-mono">
        Start training to see metrics
      </div>
    );
  }

  const displayed = metrics.length > 200 ? metrics.filter((_, i) => i % Math.ceil(metrics.length / 200) === 0) : metrics;

  const dataKey = showAccuracy ? 'accuracy' : 'loss';
  const valDataKey = showAccuracy ? 'valAccuracy' : 'valLoss';

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={displayed} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="epoch"
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
          stroke="rgba(255,255,255,0.1)"
        />
        <YAxis
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontFamily: 'JetBrains Mono' }}
          stroke="rgba(255,255,255,0.1)"
          tickFormatter={v => v.toFixed(3)}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 11, fontFamily: 'JetBrains Mono', color: 'rgba(255,255,255,0.6)' }}
        />
        <Line
          type="monotone"
          dataKey={dataKey}
          stroke="#6366f1"
          strokeWidth={2}
          dot={false}
          name={showAccuracy ? 'Train Acc' : 'Train Loss'}
          isAnimationActive={false}
        />
        <Line
          type="monotone"
          dataKey={valDataKey}
          stroke="#06b6d4"
          strokeWidth={2}
          dot={false}
          strokeDasharray="5 3"
          name={showAccuracy ? 'Val Acc' : 'Val Loss'}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
