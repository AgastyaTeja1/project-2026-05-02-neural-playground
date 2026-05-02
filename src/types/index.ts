export type ActivationName = 'relu' | 'sigmoid' | 'tanh' | 'linear' | 'leakyrelu' | 'swish';

export type OptimizerName = 'sgd' | 'adam' | 'rmsprop' | 'momentum';

export type LossName = 'mse' | 'cross-entropy' | 'binary-cross-entropy';

export type DatasetName = 'xor' | 'circle' | 'spiral' | 'moon' | 'checkerboard' | 'gaussian';

export interface LayerConfig {
  neurons: number;
  activation: ActivationName;
}

export interface NetworkConfig {
  inputFeatures: number;
  hiddenLayers: LayerConfig[];
  outputNeurons: number;
  outputActivation: ActivationName;
  optimizer: OptimizerName;
  learningRate: number;
  batchSize: number;
  loss: LossName;
  regularization: number;
}

export interface DataPoint {
  x: number;
  y: number;
  label: number;
}

export interface TrainingMetrics {
  epoch: number;
  loss: number;
  accuracy: number;
  valLoss?: number;
  valAccuracy?: number;
}

export interface NeuronState {
  activation: number;
  z: number;
}

export interface LayerState {
  neurons: NeuronState[];
  weights: number[][];
  biases: number[];
}

export interface NetworkState {
  layers: LayerState[];
  isTraining: boolean;
  currentEpoch: number;
  metrics: TrainingMetrics[];
  config: NetworkConfig;
}

export interface WeightGradient {
  dW: number[][];
  db: number[];
}

export interface BoundaryPoint {
  x: number;
  y: number;
  confidence: number;
  label: number;
}

export type TrainingStatus = 'idle' | 'training' | 'paused' | 'complete' | 'error';

export interface OptimizerState {
  name: OptimizerName;
  learningRate: number;
  beta1?: number;
  beta2?: number;
  epsilon?: number;
  decay?: number;
  momentum?: number;
  mW?: number[][][];
  vW?: number[][][];
  mb?: number[][];
  vb?: number[][];
  velocityW?: number[][][];
  velocityb?: number[][];
  t: number;
}
