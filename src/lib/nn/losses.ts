import type { LossName } from '@/types';

const EPS = 1e-7;

export interface LossFn {
  compute: (predicted: number[], actual: number[]) => number;
  gradient: (predicted: number[], actual: number[]) => number[];
  label: string;
}

const mse: LossFn = {
  compute: (predicted, actual) => {
    const n = predicted.length;
    return predicted.reduce((sum, p, i) => sum + (p - actual[i]) ** 2, 0) / n;
  },
  gradient: (predicted, actual) => {
    const n = predicted.length;
    return predicted.map((p, i) => (2 * (p - actual[i])) / n);
  },
  label: 'Mean Squared Error',
};

const binaryCrossEntropy: LossFn = {
  compute: (predicted, actual) => {
    const n = predicted.length;
    return (
      -predicted.reduce((sum, p, i) => {
        const pClamped = Math.max(EPS, Math.min(1 - EPS, p));
        return sum + actual[i] * Math.log(pClamped) + (1 - actual[i]) * Math.log(1 - pClamped);
      }, 0) / n
    );
  },
  gradient: (predicted, actual) => {
    const n = predicted.length;
    return predicted.map((p, i) => {
      const pClamped = Math.max(EPS, Math.min(1 - EPS, p));
      return (-(actual[i] / pClamped) + (1 - actual[i]) / (1 - pClamped)) / n;
    });
  },
  label: 'Binary Cross-Entropy',
};

const crossEntropy: LossFn = {
  compute: (predicted, actual) => {
    const n = predicted.length;
    return (
      -predicted.reduce((sum, p, i) => {
        return sum + actual[i] * Math.log(Math.max(EPS, p));
      }, 0) / n
    );
  },
  gradient: (predicted, actual) => {
    const n = predicted.length;
    return predicted.map((p, i) => (-actual[i] / Math.max(EPS, p)) / n);
  },
  label: 'Cross-Entropy',
};

export const losses: Record<LossName, LossFn> = {
  mse,
  'binary-cross-entropy': binaryCrossEntropy,
  'cross-entropy': crossEntropy,
};

export function computeLoss(predicted: number[], actual: number[], name: LossName): number {
  return losses[name].compute(predicted, actual);
}

export function computeAccuracy(predictions: number[][], actuals: number[][]): number {
  let correct = 0;
  for (let i = 0; i < predictions.length; i++) {
    const predLabel = predictions[i][0] >= 0.5 ? 1 : 0;
    const trueLabel = actuals[i][0];
    if (predLabel === trueLabel) correct++;
  }
  return correct / predictions.length;
}
