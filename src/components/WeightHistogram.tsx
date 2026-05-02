import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { NeuralNetwork } from '@/lib/nn';

interface Props {
  network: NeuralNetwork;
}

export function WeightHistogram({ network }: Props) {
  const data = useMemo(() => {
    const allWeights: number[] = [];
    for (const layer of network.layers) {
      allWeights.push(...layer.weights.flat());
    }

    if (allWeights.length === 0) return [];

    const min = Math.min(...allWeights);
    const max = Math.max(...allWeights);
    const bins = 20;
    const binWidth = (max - min) / bins || 0.1;

    const counts = new Array(bins).fill(0);
    for (const w of allWeights) {
      const binIdx = Math.min(bins - 1, Math.floor((w - min) / binWidth));
      counts[binIdx]++;
    }

    return counts.map((count, i) => ({
      range: (min + i * binWidth).toFixed(2),
      count,
    }));
  }, [network.layers]);

  if (data.length === 0) {
    return (
      <div className="w-full h-32 flex items-center justify-center text-white/30 text-xs font-mono">
        No weights yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={120}>
      <BarChart data={data} margin={{ top: 5, right: 5, left: -30, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="range"
          tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 8, fontFamily: 'JetBrains Mono' }}
          stroke="rgba(255,255,255,0.1)"
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 8, fontFamily: 'JetBrains Mono' }}
          stroke="rgba(255,255,255,0.1)"
        />
        <Tooltip
          contentStyle={{
            background: 'rgba(30,27,75,0.95)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 8,
            fontSize: 11,
            fontFamily: 'JetBrains Mono',
            color: 'white',
          }}
          formatter={(v: number) => [v, 'count']}
        />
        <Bar dataKey="count" fill="#6366f1" opacity={0.8} radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
