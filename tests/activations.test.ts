import { describe, it, expect } from 'vitest';
import { activations, applyActivation, activationDerivative, softmax } from '../src/lib/nn/activations';

describe('Activation Functions', () => {
  describe('ReLU', () => {
    it('returns x for positive inputs', () => {
      expect(activations.relu.forward(2)).toBe(2);
      expect(activations.relu.forward(0.5)).toBe(0.5);
    });

    it('returns 0 for negative inputs', () => {
      expect(activations.relu.forward(-1)).toBe(0);
      expect(activations.relu.forward(-100)).toBe(0);
    });

    it('derivative is 1 for positive, 0 for negative', () => {
      expect(activations.relu.derivative(1)).toBe(1);
      expect(activations.relu.derivative(-1)).toBe(0);
    });
  });

  describe('Sigmoid', () => {
    it('maps 0 to 0.5', () => {
      expect(activations.sigmoid.forward(0)).toBeCloseTo(0.5, 5);
    });

    it('maps large positive to near 1', () => {
      expect(activations.sigmoid.forward(100)).toBeCloseTo(1, 5);
    });

    it('maps large negative to near 0', () => {
      expect(activations.sigmoid.forward(-100)).toBeCloseTo(0, 5);
    });

    it('derivative at 0 is 0.25', () => {
      expect(activations.sigmoid.derivative(0)).toBeCloseTo(0.25, 5);
    });

    it('handles extreme values without NaN', () => {
      expect(activations.sigmoid.forward(1000)).not.toBeNaN();
      expect(activations.sigmoid.forward(-1000)).not.toBeNaN();
    });
  });

  describe('Tanh', () => {
    it('maps 0 to 0', () => {
      expect(activations.tanh.forward(0)).toBeCloseTo(0, 5);
    });

    it('output is in range [-1, 1]', () => {
      expect(activations.tanh.forward(1000)).toBeCloseTo(1, 5);
      expect(activations.tanh.forward(-1000)).toBeCloseTo(-1, 5);
    });

    it('derivative at 0 is 1', () => {
      expect(activations.tanh.derivative(0)).toBeCloseTo(1, 5);
    });
  });

  describe('Linear', () => {
    it('is identity function', () => {
      expect(activations.linear.forward(5)).toBe(5);
      expect(activations.linear.forward(-3.14)).toBe(-3.14);
    });

    it('derivative is always 1', () => {
      expect(activations.linear.derivative(0)).toBe(1);
      expect(activations.linear.derivative(100)).toBe(1);
    });
  });

  describe('Leaky ReLU', () => {
    it('returns x for positive', () => {
      expect(activations.leakyrelu.forward(3)).toBe(3);
    });

    it('returns 0.01x for negative', () => {
      expect(activations.leakyrelu.forward(-2)).toBeCloseTo(-0.02, 5);
    });
  });

  describe('Swish', () => {
    it('returns 0 at x=0', () => {
      expect(activations.swish.forward(0)).toBeCloseTo(0, 5);
    });

    it('converges to x for large positive', () => {
      expect(activations.swish.forward(10)).toBeCloseTo(10, 0);
    });

    it('handles extreme values without NaN', () => {
      expect(activations.swish.forward(1000)).not.toBeNaN();
      expect(activations.swish.forward(-1000)).not.toBeNaN();
    });
  });

  describe('applyActivation helper', () => {
    it('dispatches to correct activation', () => {
      expect(applyActivation(0, 'sigmoid')).toBeCloseTo(0.5, 5);
      expect(applyActivation(-1, 'relu')).toBe(0);
    });
  });

  describe('activationDerivative helper', () => {
    it('returns correct derivative', () => {
      expect(activationDerivative(0, 'tanh')).toBeCloseTo(1, 5);
      expect(activationDerivative(1, 'linear')).toBe(1);
    });
  });

  describe('softmax', () => {
    it('outputs sum to 1', () => {
      const result = softmax([1, 2, 3]);
      const sum = result.reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 5);
    });

    it('largest input gets largest probability', () => {
      const result = softmax([1, 5, 2]);
      expect(result[1]).toBeGreaterThan(result[0]);
      expect(result[1]).toBeGreaterThan(result[2]);
    });

    it('handles uniform inputs', () => {
      const result = softmax([1, 1, 1]);
      result.forEach(v => expect(v).toBeCloseTo(1 / 3, 5));
    });
  });
});
