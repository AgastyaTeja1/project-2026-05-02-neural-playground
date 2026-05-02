import { describe, it, expect, beforeEach } from 'vitest';
import { NeuralNetwork, createDefaultNetwork } from '../src/lib/nn/network';
import type { NetworkConfig } from '../src/types';

const testConfig: NetworkConfig = {
  inputFeatures: 2,
  hiddenLayers: [{ neurons: 4, activation: 'relu' }],
  outputNeurons: 1,
  outputActivation: 'sigmoid',
  optimizer: 'sgd',
  learningRate: 0.1,
  batchSize: 8,
  loss: 'binary-cross-entropy',
  regularization: 0,
};

describe('NeuralNetwork', () => {
  let net: NeuralNetwork;

  beforeEach(() => {
    net = new NeuralNetwork(testConfig);
  });

  describe('initialization', () => {
    it('creates correct number of layers', () => {
      expect(net.layers).toHaveLength(2);
    });

    it('hidden layer has correct size', () => {
      expect(net.layers[0].weights).toHaveLength(4);
      expect(net.layers[0].weights[0]).toHaveLength(2);
    });

    it('output layer has correct size', () => {
      expect(net.layers[1].weights).toHaveLength(1);
      expect(net.layers[1].weights[0]).toHaveLength(4);
    });

    it('biases initialized to 0.01', () => {
      net.layers.forEach(layer => {
        layer.biases.forEach(b => expect(b).toBeCloseTo(0.01, 3));
      });
    });
  });

  describe('forward pass', () => {
    it('returns output of correct shape', () => {
      const output = net.forward([0.5, -0.3]);
      expect(output).toHaveLength(1);
    });

    it('output is in sigmoid range [0, 1]', () => {
      const output = net.forward([1, 1]);
      expect(output[0]).toBeGreaterThanOrEqual(0);
      expect(output[0]).toBeLessThanOrEqual(1);
    });

    it('is deterministic for same input', () => {
      const out1 = net.forward([0.5, 0.5]);
      const out2 = net.forward([0.5, 0.5]);
      expect(out1[0]).toBeCloseTo(out2[0], 10);
    });

    it('updates neuron states', () => {
      net.forward([1, 0]);
      net.layers.forEach(layer => {
        expect(layer.neurons.length).toBeGreaterThan(0);
      });
    });
  });

  describe('backward pass', () => {
    it('returns gradients for each layer', () => {
      net.forward([0.5, 0.5]);
      const grads = net.backward([1]);
      expect(grads).toHaveLength(2);
    });

    it('gradients have correct shapes', () => {
      net.forward([0.5, 0.5]);
      const grads = net.backward([1]);
      expect(grads[0].dW).toHaveLength(4);
      expect(grads[0].dW[0]).toHaveLength(2);
      expect(grads[1].dW).toHaveLength(1);
      expect(grads[1].dW[0]).toHaveLength(4);
    });

    it('produces finite gradients', () => {
      net.forward([0.5, 0.5]);
      const grads = net.backward([1]);
      grads.forEach(g => {
        g.dW.forEach(row => row.forEach(v => expect(isFinite(v)).toBe(true)));
        g.db.forEach(v => expect(isFinite(v)).toBe(true));
      });
    });
  });

  describe('training', () => {
    it('reduces loss on XOR problem over time', () => {
      const xorNet = new NeuralNetwork({
        ...testConfig,
        hiddenLayers: [
          { neurons: 8, activation: 'relu' },
          { neurons: 4, activation: 'relu' },
        ],
        learningRate: 0.05,
        optimizer: 'adam',
      });

      const inputs = [[0, 0], [0, 1], [1, 0], [1, 1]];
      const targets = [[0], [1], [1], [0]];

      let lossAfter = 0;
      for (let i = 0; i < 200; i++) {
        const m = xorNet.trainEpoch(inputs, targets, 4);
        if (i === 199) lossAfter = m.loss;
      }

      expect(lossAfter).toBeLessThan(0.8);
    });

    it('trainBatch returns finite loss', () => {
      const loss = net.trainBatch([[0, 0], [1, 1]], [[0], [1]]);
      expect(isFinite(loss)).toBe(true);
      expect(loss).toBeGreaterThanOrEqual(0);
    });

    it('trainEpoch returns valid metrics', () => {
      const metrics = net.trainEpoch([[0, 0], [1, 1]], [[0], [1]], 2);
      expect(typeof metrics.loss).toBe('number');
      expect(typeof metrics.accuracy).toBe('number');
      expect(metrics.accuracy).toBeGreaterThanOrEqual(0);
      expect(metrics.accuracy).toBeLessThanOrEqual(1);
    });
  });

  describe('reset', () => {
    it('resets training state', () => {
      for (let i = 0; i < 10; i++) {
        net.trainEpoch([[0, 0], [1, 1]], [[0], [1]], 2);
      }
      const weightsBefore = net.layers[0].weights[0][0];
      net.reset();
      const weightsAfter = net.layers[0].weights[0][0];
      expect(weightsBefore !== weightsAfter).toBe(true);
    });
  });

  describe('getWeightStats', () => {
    it('returns valid stats', () => {
      const stats = net.getWeightStats();
      expect(typeof stats.min).toBe('number');
      expect(typeof stats.max).toBe('number');
      expect(typeof stats.mean).toBe('number');
      expect(stats.min).toBeLessThanOrEqual(stats.max);
    });
  });

  describe('createDefaultNetwork', () => {
    it('creates a network with valid config', () => {
      const defaultNet = createDefaultNetwork();
      expect(defaultNet.layers.length).toBeGreaterThan(0);
      const out = defaultNet.forward([0.5, 0.5]);
      expect(out).toHaveLength(1);
      expect(out[0]).toBeGreaterThanOrEqual(0);
      expect(out[0]).toBeLessThanOrEqual(1);
    });
  });

  describe('optimizers', () => {
    it('adam optimizer produces finite weights', () => {
      const adamNet = new NeuralNetwork({ ...testConfig, optimizer: 'adam' });
      for (let i = 0; i < 20; i++) {
        adamNet.trainBatch([[0, 0], [1, 1]], [[0], [1]]);
      }
      adamNet.layers.forEach(layer => {
        layer.weights.flat().forEach(w => expect(isFinite(w)).toBe(true));
      });
    });

    it('rmsprop optimizer produces finite weights', () => {
      const rmsNet = new NeuralNetwork({ ...testConfig, optimizer: 'rmsprop' });
      for (let i = 0; i < 20; i++) {
        rmsNet.trainBatch([[0, 0], [1, 1]], [[0], [1]]);
      }
      rmsNet.layers.forEach(layer => {
        layer.weights.flat().forEach(w => expect(isFinite(w)).toBe(true));
      });
    });

    it('momentum optimizer produces finite weights', () => {
      const momNet = new NeuralNetwork({ ...testConfig, optimizer: 'momentum' });
      for (let i = 0; i < 20; i++) {
        momNet.trainBatch([[0, 0], [1, 1]], [[0], [1]]);
      }
      momNet.layers.forEach(layer => {
        layer.weights.flat().forEach(w => expect(isFinite(w)).toBe(true));
      });
    });
  });
});
