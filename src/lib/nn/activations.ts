import type { ActivationName } from '@/types';

export interface ActivationFn {
  forward: (x: number) => number;
  derivative: (x: number) => number;
  label: string;
  color: string;
}

const relu: ActivationFn = {
  forward: x => Math.max(0, x),
  derivative: x => (x > 0 ? 1 : 0),
  label: 'ReLU',
  color: '#6366f1',
};

const sigmoid: ActivationFn = {
  forward: x => 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x)))),
  derivative: x => {
    const s = 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, x))));
    return s * (1 - s);
  },
  label: 'Sigmoid',
  color: '#06b6d4',
};

const tanh: ActivationFn = {
  forward: x => Math.tanh(x),
  derivative: x => 1 - Math.tanh(x) ** 2,
  label: 'Tanh',
  color: '#ec4899',
};

const linear: ActivationFn = {
  forward: x => x,
  derivative: _ => 1,
  label: 'Linear',
  color: '#10b981',
};

const leakyrelu: ActivationFn = {
  forward: x => (x > 0 ? x : 0.01 * x),
  derivative: x => (x > 0 ? 1 : 0.01),
  label: 'Leaky ReLU',
  color: '#f59e0b',
};

const swish: ActivationFn = {
  forward: x => {
    const clamped = Math.max(-500, Math.min(500, x));
    return clamped / (1 + Math.exp(-clamped));
  },
  derivative: x => {
    const clamped = Math.max(-500, Math.min(500, x));
    const s = 1 / (1 + Math.exp(-clamped));
    return s + clamped * s * (1 - s);
  },
  label: 'Swish',
  color: '#8b5cf6',
};

export const activations: Record<ActivationName, ActivationFn> = {
  relu,
  sigmoid,
  tanh,
  linear,
  leakyrelu,
  swish,
};

export function applyActivation(z: number, name: ActivationName): number {
  return activations[name].forward(z);
}

export function activationDerivative(z: number, name: ActivationName): number {
  return activations[name].derivative(z);
}

export function softmax(values: number[]): number[] {
  const maxVal = Math.max(...values);
  const exps = values.map(v => Math.exp(v - maxVal));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / sum);
}
