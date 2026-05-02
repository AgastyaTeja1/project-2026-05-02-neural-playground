import { applyActivation, activationDerivative } from './activations';
import { computeLoss, computeAccuracy } from './losses';
import type { NetworkConfig, LayerState, WeightGradient, TrainingMetrics } from '@/types';

function randn(): number {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function heInit(fanIn: number): number {
  return randn() * Math.sqrt(2 / fanIn);
}

function xavierInit(fanIn: number, fanOut: number): number {
  return randn() * Math.sqrt(2 / (fanIn + fanOut));
}

export class NeuralNetwork {
  layers: LayerState[];
  config: NetworkConfig;
  private cachedZs: number[][];
  private cachedAs: number[][];
  private mW: number[][][];
  private vW: number[][][];
  private mb: number[][];
  private vb: number[][];
  private velocityW: number[][][];
  private velocityb: number[][];
  private t: number;

  constructor(config: NetworkConfig) {
    this.config = config;
    this.cachedZs = [];
    this.cachedAs = [];
    this.t = 0;
    this.layers = [];
    this.mW = [];
    this.vW = [];
    this.mb = [];
    this.vb = [];
    this.velocityW = [];
    this.velocityb = [];
    this.initializeWeights();
  }

  private initializeWeights(): void {
    const allLayerSizes = this.getLayerSizes();
    this.layers = [];
    this.mW = [];
    this.vW = [];
    this.mb = [];
    this.vb = [];
    this.velocityW = [];
    this.velocityb = [];

    for (let l = 1; l < allLayerSizes.length; l++) {
      const fanIn = allLayerSizes[l - 1];
      const fanOut = allLayerSizes[l];
      const activation = this.getActivationForLayer(l - 1);

      const weights: number[][] = [];
      for (let j = 0; j < fanOut; j++) {
        const row: number[] = [];
        for (let i = 0; i < fanIn; i++) {
          const w =
            activation === 'relu' || activation === 'leakyrelu' || activation === 'swish'
              ? heInit(fanIn)
              : xavierInit(fanIn, fanOut);
          row.push(w);
        }
        weights.push(row);
      }

      const biases = new Array(fanOut).fill(0).map(() => 0.01);

      this.layers.push({
        neurons: new Array(fanOut).fill({ activation: 0, z: 0 }),
        weights,
        biases,
      });

      this.mW.push(weights.map(row => row.map(() => 0)));
      this.vW.push(weights.map(row => row.map(() => 0)));
      this.mb.push(biases.map(() => 0));
      this.vb.push(biases.map(() => 0));
      this.velocityW.push(weights.map(row => row.map(() => 0)));
      this.velocityb.push(biases.map(() => 0));
    }
  }

  private getLayerSizes(): number[] {
    return [
      this.config.inputFeatures,
      ...this.config.hiddenLayers.map(l => l.neurons),
      this.config.outputNeurons,
    ];
  }

  private getActivationForLayer(layerIdx: number): string {
    if (layerIdx < this.config.hiddenLayers.length) {
      return this.config.hiddenLayers[layerIdx].activation;
    }
    return this.config.outputActivation;
  }

  forward(input: number[]): number[] {
    this.cachedAs = [input];
    this.cachedZs = [];
    let current = input;

    for (let l = 0; l < this.layers.length; l++) {
      const layer = this.layers[l];
      const activation = this.getActivationForLayer(l);
      const z: number[] = [];
      const a: number[] = [];

      for (let j = 0; j < layer.weights.length; j++) {
        let sum = layer.biases[j];
        for (let i = 0; i < current.length; i++) {
          sum += layer.weights[j][i] * current[i];
        }
        z.push(sum);
        a.push(applyActivation(sum, activation as Parameters<typeof applyActivation>[1]));
      }

      this.cachedZs.push(z);
      this.cachedAs.push(a);

      this.layers[l] = {
        ...layer,
        neurons: z.map((zi, idx) => ({ z: zi, activation: a[idx] })),
      };

      current = a;
    }

    return current;
  }

  backward(target: number[]): WeightGradient[] {
    const numLayers = this.layers.length;
    const gradients: WeightGradient[] = new Array(numLayers);

    const output = this.cachedAs[numLayers];
    const reg = this.config.regularization;

    let delta: number[] = output.map((o, i) => {
      const lossGrad = o - target[i];
      const activationGrad = activationDerivative(
        this.cachedZs[numLayers - 1][i],
        this.getActivationForLayer(numLayers - 1) as Parameters<typeof activationDerivative>[1]
      );
      return lossGrad * activationGrad;
    });

    for (let l = numLayers - 1; l >= 0; l--) {
      const prevA = this.cachedAs[l];
      const dW: number[][] = this.layers[l].weights.map((row, j) =>
        row.map((w, i) => delta[j] * prevA[i] + reg * w)
      );
      const db: number[] = delta.slice();

      gradients[l] = { dW, db };

      if (l > 0) {
        const activation = this.getActivationForLayer(l - 1) as Parameters<
          typeof activationDerivative
        >[1];
        const newDelta: number[] = new Array(this.layers[l - 1].weights.length).fill(0);
        for (let i = 0; i < newDelta.length; i++) {
          let sum = 0;
          for (let j = 0; j < delta.length; j++) {
            sum += this.layers[l].weights[j][i] * delta[j];
          }
          newDelta[i] = sum * activationDerivative(this.cachedZs[l - 1][i], activation);
        }
        delta = newDelta;
      }
    }

    return gradients;
  }

  private updateWeights(gradients: WeightGradient[]): void {
    const lr = this.config.learningRate;
    const opt = this.config.optimizer;
    const beta1 = 0.9;
    const beta2 = 0.999;
    const epsilon = 1e-8;
    const momentum = 0.9;
    this.t++;

    for (let l = 0; l < this.layers.length; l++) {
      const layer = this.layers[l];
      const { dW, db } = gradients[l];

      const newWeights: number[][] = layer.weights.map((row, j) =>
        row.map((w, i) => {
          const g = dW[j][i];

          if (opt === 'adam') {
            this.mW[l][j][i] = beta1 * this.mW[l][j][i] + (1 - beta1) * g;
            this.vW[l][j][i] = beta2 * this.vW[l][j][i] + (1 - beta2) * g * g;
            const mHat = this.mW[l][j][i] / (1 - beta1 ** this.t);
            const vHat = this.vW[l][j][i] / (1 - beta2 ** this.t);
            return w - lr * (mHat / (Math.sqrt(vHat) + epsilon));
          } else if (opt === 'rmsprop') {
            this.vW[l][j][i] = beta2 * this.vW[l][j][i] + (1 - beta2) * g * g;
            return w - lr * (g / (Math.sqrt(this.vW[l][j][i]) + epsilon));
          } else if (opt === 'momentum') {
            this.velocityW[l][j][i] = momentum * this.velocityW[l][j][i] - lr * g;
            return w + this.velocityW[l][j][i];
          } else {
            return w - lr * g;
          }
        })
      );

      const newBiases: number[] = layer.biases.map((b, j) => {
        const g = db[j];

        if (opt === 'adam') {
          this.mb[l][j] = beta1 * this.mb[l][j] + (1 - beta1) * g;
          this.vb[l][j] = beta2 * this.vb[l][j] + (1 - beta2) * g * g;
          const mHat = this.mb[l][j] / (1 - beta1 ** this.t);
          const vHat = this.vb[l][j] / (1 - beta2 ** this.t);
          return b - lr * (mHat / (Math.sqrt(vHat) + epsilon));
        } else if (opt === 'rmsprop') {
          this.vb[l][j] = beta2 * this.vb[l][j] + (1 - beta2) * g * g;
          return b - lr * (g / (Math.sqrt(this.vb[l][j]) + epsilon));
        } else if (opt === 'momentum') {
          this.velocityb[l][j] = momentum * this.velocityb[l][j] - lr * g;
          return b + this.velocityb[l][j];
        } else {
          return b - lr * g;
        }
      });

      this.layers[l] = { ...layer, weights: newWeights, biases: newBiases };
    }
  }

  trainBatch(inputs: number[][], targets: number[][]): number {
    const batchGradients: WeightGradient[] = this.layers.map(layer => ({
      dW: layer.weights.map(row => row.map(() => 0)),
      db: layer.biases.map(() => 0),
    }));

    let totalLoss = 0;

    for (let i = 0; i < inputs.length; i++) {
      const output = this.forward(inputs[i]);
      totalLoss += computeLoss(output, targets[i], this.config.loss);
      const grads = this.backward(targets[i]);

      for (let l = 0; l < this.layers.length; l++) {
        for (let j = 0; j < batchGradients[l].dW.length; j++) {
          for (let k = 0; k < batchGradients[l].dW[j].length; k++) {
            batchGradients[l].dW[j][k] += grads[l].dW[j][k] / inputs.length;
          }
          batchGradients[l].db[j] += grads[l].db[j] / inputs.length;
        }
      }
    }

    this.updateWeights(batchGradients);
    return totalLoss / inputs.length;
  }

  trainEpoch(
    inputs: number[][],
    targets: number[][],
    batchSize: number
  ): TrainingMetrics {
    const indices = Array.from({ length: inputs.length }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    let totalLoss = 0;
    const numBatches = Math.ceil(inputs.length / batchSize);

    for (let b = 0; b < numBatches; b++) {
      const batchIndices = indices.slice(b * batchSize, (b + 1) * batchSize);
      const batchInputs = batchIndices.map(i => inputs[i]);
      const batchTargets = batchIndices.map(i => targets[i]);
      totalLoss += this.trainBatch(batchInputs, batchTargets);
    }

    const predictions = inputs.map(x => this.forward(x));
    const accuracy = computeAccuracy(predictions, targets);

    return {
      epoch: this.t,
      loss: totalLoss / numBatches,
      accuracy,
    };
  }

  predict(input: number[]): number[] {
    return this.forward(input);
  }

  reset(): void {
    this.t = 0;
    this.initializeWeights();
  }

  getWeightStats(): { min: number; max: number; mean: number } {
    let allWeights: number[] = [];
    for (const layer of this.layers) {
      allWeights = allWeights.concat(layer.weights.flat());
    }
    if (allWeights.length === 0) return { min: 0, max: 0, mean: 0 };
    const min = Math.min(...allWeights);
    const max = Math.max(...allWeights);
    const mean = allWeights.reduce((a, b) => a + b, 0) / allWeights.length;
    return { min, max, mean };
  }
}

export function createDefaultNetwork(): NeuralNetwork {
  const config: NetworkConfig = {
    inputFeatures: 2,
    hiddenLayers: [
      { neurons: 4, activation: 'relu' },
      { neurons: 4, activation: 'relu' },
    ],
    outputNeurons: 1,
    outputActivation: 'sigmoid',
    optimizer: 'adam',
    learningRate: 0.03,
    batchSize: 32,
    loss: 'binary-cross-entropy',
    regularization: 0.001,
  };
  return new NeuralNetwork(config);
}
