import type { DataPoint, DatasetName } from '@/types';

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateXOR(n = 200): DataPoint[] {
  const points: DataPoint[] = [];
  for (let i = 0; i < n; i++) {
    const x = Math.random() * 2 - 1;
    const y = Math.random() * 2 - 1;
    const label = (x > 0) !== (y > 0) ? 1 : 0;
    points.push({ x, y, label });
  }
  return shuffleArray(points);
}

export function generateCircle(n = 200): DataPoint[] {
  const points: DataPoint[] = [];
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * 2 * Math.PI;
    const inner = i < n / 2;
    const radius = inner
      ? Math.random() * 0.5
      : 0.7 + Math.random() * 0.3;
    const noise = (Math.random() - 0.5) * 0.1;
    points.push({
      x: Math.cos(angle) * radius + noise,
      y: Math.sin(angle) * radius + noise,
      label: inner ? 0 : 1,
    });
  }
  return shuffleArray(points);
}

export function generateSpiral(n = 200): DataPoint[] {
  const points: DataPoint[] = [];
  const perClass = n / 2;
  for (let c = 0; c < 2; c++) {
    for (let i = 0; i < perClass; i++) {
      const r = (i / perClass) * 0.95 + 0.05;
      const t = (i / perClass) * 4 * Math.PI + c * Math.PI + Math.random() * 0.3;
      const noise = (Math.random() - 0.5) * 0.08;
      points.push({
        x: r * Math.cos(t) + noise,
        y: r * Math.sin(t) + noise,
        label: c,
      });
    }
  }
  return shuffleArray(points);
}

export function generateMoon(n = 200): DataPoint[] {
  const points: DataPoint[] = [];
  const perClass = n / 2;
  for (let c = 0; c < 2; c++) {
    for (let i = 0; i < perClass; i++) {
      const angle = (Math.PI * i) / perClass;
      const noise = (Math.random() - 0.5) * 0.2;
      const x = Math.cos(angle) + noise + (c === 0 ? 0 : 0.5);
      const y = Math.sin(angle) * (c === 0 ? 1 : -1) + noise;
      points.push({ x: x - 0.5, y: y - 0.2, label: c });
    }
  }
  return shuffleArray(points);
}

export function generateCheckerboard(n = 200): DataPoint[] {
  const points: DataPoint[] = [];
  for (let i = 0; i < n; i++) {
    const x = Math.random() * 2 - 1;
    const y = Math.random() * 2 - 1;
    const cellX = Math.floor((x + 1) * 2);
    const cellY = Math.floor((y + 1) * 2);
    const label = (cellX + cellY) % 2;
    const noise = (Math.random() - 0.5) * 0.05;
    points.push({ x: x + noise, y: y + noise, label });
  }
  return shuffleArray(points);
}

export function generateGaussian(n = 200): DataPoint[] {
  const points: DataPoint[] = [];
  const centers = [
    { x: -0.5, y: -0.5, label: 0 },
    { x: 0.5, y: 0.5, label: 1 },
    { x: -0.5, y: 0.5, label: 0 },
    { x: 0.5, y: -0.5, label: 1 },
  ];
  for (let i = 0; i < n; i++) {
    const center = centers[i % centers.length];
    const noise = () => (Math.random() - 0.5) * 0.5;
    points.push({
      x: center.x + noise(),
      y: center.y + noise(),
      label: center.label,
    });
  }
  return shuffleArray(points);
}

export const datasetGenerators: Record<DatasetName, (n?: number) => DataPoint[]> = {
  xor: generateXOR,
  circle: generateCircle,
  spiral: generateSpiral,
  moon: generateMoon,
  checkerboard: generateCheckerboard,
  gaussian: generateGaussian,
};

export const datasetMeta: Record<DatasetName, { label: string; description: string; icon: string; difficulty: string }> = {
  xor: {
    label: 'XOR',
    description: 'Classic XOR problem — non-linearly separable quadrants',
    icon: '⊕',
    difficulty: 'Easy',
  },
  circle: {
    label: 'Circle',
    description: 'Inner vs outer ring — requires learning circular boundaries',
    icon: '◎',
    difficulty: 'Easy',
  },
  spiral: {
    label: 'Spiral',
    description: 'Interleaved spirals — complex non-linear boundary',
    icon: '🌀',
    difficulty: 'Hard',
  },
  moon: {
    label: 'Moon',
    description: 'Two crescent-shaped clusters — medium complexity',
    icon: '🌙',
    difficulty: 'Medium',
  },
  checkerboard: {
    label: 'Checkerboard',
    description: '4-cell checker pattern — requires multiple non-linear features',
    icon: '♟',
    difficulty: 'Hard',
  },
  gaussian: {
    label: 'Gaussian',
    description: 'Overlapping Gaussian blobs in 4 quadrants',
    icon: '○',
    difficulty: 'Medium',
  },
};

export function generateDataset(name: DatasetName, n = 300): {
  train: DataPoint[];
  val: DataPoint[];
} {
  const all = datasetGenerators[name](n);
  const splitIdx = Math.floor(n * 0.8);
  return {
    train: all.slice(0, splitIdx),
    val: all.slice(splitIdx),
  };
}

export function dataToTensors(points: DataPoint[]): {
  inputs: number[][];
  targets: number[][];
} {
  return {
    inputs: points.map(p => [p.x, p.y]),
    targets: points.map(p => [p.label]),
  };
}
