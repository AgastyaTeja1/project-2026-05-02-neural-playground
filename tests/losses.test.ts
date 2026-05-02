import { describe, it, expect } from 'vitest';
import { losses, computeLoss, computeAccuracy } from '../src/lib/nn/losses';

describe('Loss Functions', () => {
  describe('MSE', () => {
    it('returns 0 for perfect predictions', () => {
      expect(losses.mse.compute([1, 0], [1, 0])).toBeCloseTo(0, 5);
    });

    it('returns correct MSE', () => {
      expect(losses.mse.compute([0, 1], [1, 0])).toBeCloseTo(1, 5);
    });

    it('gradient points toward actual', () => {
      const grads = losses.mse.gradient([0.8], [1.0]);
      expect(grads[0]).toBeLessThan(0);
    });

    it('gradient is 0 for perfect prediction', () => {
      const grads = losses.mse.gradient([0.5], [0.5]);
      expect(grads[0]).toBeCloseTo(0, 5);
    });
  });

  describe('Binary Cross-Entropy', () => {
    it('returns 0 for near-perfect predictions', () => {
      const loss = losses['binary-cross-entropy'].compute([0.9999], [1]);
      expect(loss).toBeLessThan(0.01);
    });

    it('is high for wrong predictions', () => {
      const loss = losses['binary-cross-entropy'].compute([0.0001], [1]);
      expect(loss).toBeGreaterThan(5);
    });

    it('gradient is negative for underprediction', () => {
      const grads = losses['binary-cross-entropy'].gradient([0.3], [1]);
      expect(grads[0]).toBeLessThan(0);
    });

    it('handles extreme values without NaN', () => {
      const loss = losses['binary-cross-entropy'].compute([0], [1]);
      expect(loss).not.toBeNaN();
      expect(isFinite(loss)).toBe(true);
    });
  });

  describe('Cross-Entropy', () => {
    it('is low for correct predictions', () => {
      const loss = losses['cross-entropy'].compute([0.9], [1]);
      expect(loss).toBeLessThan(0.15);
    });

    it('handles zero probability without NaN', () => {
      const loss = losses['cross-entropy'].compute([0], [1]);
      expect(loss).not.toBeNaN();
    });
  });

  describe('computeLoss helper', () => {
    it('dispatches to correct loss', () => {
      const loss = computeLoss([0.5], [0.5], 'mse');
      expect(loss).toBeCloseTo(0, 5);
    });
  });

  describe('computeAccuracy', () => {
    it('returns 1.0 for perfect predictions', () => {
      const acc = computeAccuracy([[0.9], [0.1]], [[1], [0]]);
      expect(acc).toBe(1.0);
    });

    it('returns 0.0 for all wrong', () => {
      const acc = computeAccuracy([[0.1], [0.9]], [[1], [0]]);
      expect(acc).toBe(0.0);
    });

    it('returns 0.5 for half correct', () => {
      const acc = computeAccuracy([[0.9], [0.9]], [[1], [0]]);
      expect(acc).toBe(0.5);
    });
  });
});
