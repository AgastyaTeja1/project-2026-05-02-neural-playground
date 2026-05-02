import { useState, useCallback, useRef } from 'react';
import { NeuralNetwork } from '@/lib/nn';
import type { NetworkConfig, LayerConfig, ActivationName, OptimizerName, LossName } from '@/types';

const DEFAULT_CONFIG: NetworkConfig = {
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

export function useNetwork() {
  const [config, setConfig] = useState<NetworkConfig>(DEFAULT_CONFIG);
  const networkRef = useRef<NeuralNetwork>(new NeuralNetwork(DEFAULT_CONFIG));

  const updateConfig = useCallback((updates: Partial<NetworkConfig>) => {
    setConfig(prev => {
      const next = { ...prev, ...updates };
      networkRef.current = new NeuralNetwork(next);
      return next;
    });
  }, []);

  const addLayer = useCallback(() => {
    setConfig(prev => {
      if (prev.hiddenLayers.length >= 6) return prev;
      const next = {
        ...prev,
        hiddenLayers: [...prev.hiddenLayers, { neurons: 4, activation: 'relu' as ActivationName }],
      };
      networkRef.current = new NeuralNetwork(next);
      return next;
    });
  }, []);

  const removeLayer = useCallback((index: number) => {
    setConfig(prev => {
      if (prev.hiddenLayers.length <= 1) return prev;
      const next = {
        ...prev,
        hiddenLayers: prev.hiddenLayers.filter((_, i) => i !== index),
      };
      networkRef.current = new NeuralNetwork(next);
      return next;
    });
  }, []);

  const updateLayer = useCallback((index: number, updates: Partial<LayerConfig>) => {
    setConfig(prev => {
      const newLayers = prev.hiddenLayers.map((l, i) =>
        i === index ? { ...l, ...updates } : l
      );
      const next = { ...prev, hiddenLayers: newLayers };
      networkRef.current = new NeuralNetwork(next);
      return next;
    });
  }, []);

  const setNeuronsInLayer = useCallback((index: number, neurons: number) => {
    updateLayer(index, { neurons: Math.max(1, Math.min(8, neurons)) });
  }, [updateLayer]);

  const setActivationInLayer = useCallback((index: number, activation: ActivationName) => {
    updateLayer(index, { activation });
  }, [updateLayer]);

  const setLearningRate = useCallback((lr: number) => {
    setConfig(prev => {
      const next = { ...prev, learningRate: lr };
      networkRef.current.config = next;
      return next;
    });
  }, []);

  const setOptimizer = useCallback((opt: OptimizerName) => {
    updateConfig({ optimizer: opt });
  }, [updateConfig]);

  const setLoss = useCallback((loss: LossName) => {
    updateConfig({ loss });
  }, [updateConfig]);

  const setBatchSize = useCallback((batchSize: number) => {
    setConfig(prev => {
      const next = { ...prev, batchSize };
      networkRef.current.config = next;
      return next;
    });
  }, []);

  const setRegularization = useCallback((regularization: number) => {
    setConfig(prev => {
      const next = { ...prev, regularization };
      networkRef.current.config = next;
      return next;
    });
  }, []);

  const resetNetwork = useCallback(() => {
    networkRef.current = new NeuralNetwork(config);
  }, [config]);

  return {
    config,
    network: networkRef.current,
    networkRef,
    addLayer,
    removeLayer,
    setNeuronsInLayer,
    setActivationInLayer,
    setLearningRate,
    setOptimizer,
    setLoss,
    setBatchSize,
    setRegularization,
    resetNetwork,
  };
}
