import { describe, it, expect } from 'vitest';
import { NeuralNetwork } from '../src/lib/nn/network';
import { generateXOR, generateCircle, dataToTensors } from '../src/lib/datasets';

describe('Integration: Training on Datasets', () => {
  it('network can learn XOR pattern', () => {
    const net = new NeuralNetwork({
      inputFeatures: 2,
      hiddenLayers: [
        { neurons: 8, activation: 'relu' },
        { neurons: 4, activation: 'relu' },
      ],
      outputNeurons: 1,
      outputActivation: 'sigmoid',
      optimizer: 'adam',
      learningRate: 0.05,
      batchSize: 16,
      loss: 'binary-cross-entropy',
      regularization: 0,
    });

    const xorData = generateXOR(200);
    const { inputs, targets } = dataToTensors(xorData);

    let finalMetrics = { loss: Infinity, accuracy: 0, epoch: 0 };
    for (let i = 0; i < 300; i++) {
      finalMetrics = net.trainEpoch(inputs, targets, 16);
    }

    expect(finalMetrics.loss).toBeLessThan(0.7);
    expect(finalMetrics.accuracy).toBeGreaterThan(0.55);
  });

  it('network can learn circle pattern', () => {
    const net = new NeuralNetwork({
      inputFeatures: 2,
      hiddenLayers: [{ neurons: 6, activation: 'relu' }],
      outputNeurons: 1,
      outputActivation: 'sigmoid',
      optimizer: 'adam',
      learningRate: 0.05,
      batchSize: 32,
      loss: 'binary-cross-entropy',
      regularization: 0,
    });

    const circleData = generateCircle(200);
    const { inputs, targets } = dataToTensors(circleData);

    let finalMetrics = { loss: Infinity, accuracy: 0, epoch: 0 };
    for (let i = 0; i < 200; i++) {
      finalMetrics = net.trainEpoch(inputs, targets, 32);
    }

    expect(finalMetrics.accuracy).toBeGreaterThan(0.6);
  });

  it('all outputs are in [0, 1] range after training', () => {
    const net = new NeuralNetwork({
      inputFeatures: 2,
      hiddenLayers: [{ neurons: 4, activation: 'sigmoid' }],
      outputNeurons: 1,
      outputActivation: 'sigmoid',
      optimizer: 'sgd',
      learningRate: 0.01,
      batchSize: 4,
      loss: 'binary-cross-entropy',
      regularization: 0,
    });

    const data = generateXOR(50);
    const { inputs, targets } = dataToTensors(data);

    for (let i = 0; i < 50; i++) {
      net.trainEpoch(inputs, targets, 4);
    }

    for (const input of inputs) {
      const output = net.predict(input);
      expect(output[0]).toBeGreaterThanOrEqual(0);
      expect(output[0]).toBeLessThanOrEqual(1);
      expect(isFinite(output[0])).toBe(true);
    }
  });

  it('multi-layer networks maintain numerical stability', () => {
    const net = new NeuralNetwork({
      inputFeatures: 2,
      hiddenLayers: [
        { neurons: 8, activation: 'relu' },
        { neurons: 8, activation: 'relu' },
        { neurons: 4, activation: 'relu' },
      ],
      outputNeurons: 1,
      outputActivation: 'sigmoid',
      optimizer: 'adam',
      learningRate: 0.001,
      batchSize: 16,
      loss: 'binary-cross-entropy',
      regularization: 0.001,
    });

    const data = generateCircle(100);
    const { inputs, targets } = dataToTensors(data);

    for (let i = 0; i < 100; i++) {
      net.trainEpoch(inputs, targets, 16);
    }

    net.layers.forEach(layer => {
      layer.weights.flat().forEach(w => {
        expect(isFinite(w)).toBe(true);
        expect(isNaN(w)).toBe(false);
      });
    });
  });
});
