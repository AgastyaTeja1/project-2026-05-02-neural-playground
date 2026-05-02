import { useState, useCallback, useRef, useEffect } from 'react';
import { generateDataset, dataToTensors } from '@/lib/datasets';
import type { NeuralNetwork } from '@/lib/nn';
import type { DataPoint, TrainingMetrics, TrainingStatus, DatasetName } from '@/types';

const EPOCHS_PER_FRAME = 5;
const MAX_METRICS_HISTORY = 500;

export function useTraining(networkRef: React.MutableRefObject<NeuralNetwork>) {
  const [status, setStatus] = useState<TrainingStatus>('idle');
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [metrics, setMetrics] = useState<TrainingMetrics[]>([]);
  const [datasetName, setDatasetName] = useState<DatasetName>('circle');
  const [trainData, setTrainData] = useState<DataPoint[]>([]);
  const [valData, setValData] = useState<DataPoint[]>([]);
  const [sampleSize, setSampleSize] = useState(300);

  const rafRef = useRef<number | null>(null);
  const isRunningRef = useRef(false);
  const epochRef = useRef(0);

  const generateNewDataset = useCallback(
    (name: DatasetName = datasetName, n: number = sampleSize) => {
      const { train, val } = generateDataset(name, n);
      setTrainData(train);
      setValData(val);
      setDatasetName(name);
      setSampleSize(n);
      return { train, val };
    },
    [datasetName, sampleSize]
  );

  useEffect(() => {
    generateNewDataset('circle', 300);
  }, []);

  const trainLoop = useCallback(
    (trainInputs: number[][], trainTargets: number[][], valInputs: number[][], valTargets: number[][]) => {
      if (!isRunningRef.current) return;

      const net = networkRef.current;

      for (let i = 0; i < EPOCHS_PER_FRAME; i++) {
        const m = net.trainEpoch(trainInputs, trainTargets, net.config.batchSize);

        const valPreds = valInputs.map(x => net.predict(x));
        let valLoss = 0;
        let valCorrect = 0;
        for (let j = 0; j < valPreds.length; j++) {
          const pred = valPreds[j][0];
          valLoss += -( valTargets[j][0] * Math.log(Math.max(1e-7, pred)) + (1 - valTargets[j][0]) * Math.log(Math.max(1e-7, 1 - pred)));
          if ((pred >= 0.5 ? 1 : 0) === valTargets[j][0]) valCorrect++;
        }

        epochRef.current++;
        const metric: TrainingMetrics = {
          epoch: epochRef.current,
          loss: m.loss,
          accuracy: m.accuracy,
          valLoss: valLoss / valInputs.length,
          valAccuracy: valCorrect / valInputs.length,
        };

        setMetrics(prev => {
          const next = [...prev, metric];
          return next.length > MAX_METRICS_HISTORY ? next.slice(-MAX_METRICS_HISTORY) : next;
        });
      }

      setCurrentEpoch(epochRef.current);

      if (isRunningRef.current) {
        rafRef.current = requestAnimationFrame(() =>
          trainLoop(trainInputs, trainTargets, valInputs, valTargets)
        );
      }
    },
    [networkRef]
  );

  const start = useCallback(() => {
    if (trainData.length === 0) return;

    const { inputs: trainInputs, targets: trainTargets } = dataToTensors(trainData);
    const { inputs: valInputs, targets: valTargets } = dataToTensors(valData);

    isRunningRef.current = true;
    setStatus('training');

    rafRef.current = requestAnimationFrame(() =>
      trainLoop(trainInputs, trainTargets, valInputs, valTargets)
    );
  }, [trainData, valData, trainLoop]);

  const pause = useCallback(() => {
    isRunningRef.current = false;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setStatus('paused');
  }, []);

  const resume = useCallback(() => {
    if (trainData.length === 0) return;
    const { inputs: trainInputs, targets: trainTargets } = dataToTensors(trainData);
    const { inputs: valInputs, targets: valTargets } = dataToTensors(valData);
    isRunningRef.current = true;
    setStatus('training');
    rafRef.current = requestAnimationFrame(() =>
      trainLoop(trainInputs, trainTargets, valInputs, valTargets)
    );
  }, [trainData, valData, trainLoop]);

  const stop = useCallback(() => {
    isRunningRef.current = false;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setStatus('idle');
    setCurrentEpoch(0);
    epochRef.current = 0;
    setMetrics([]);
    networkRef.current.reset();
  }, [networkRef]);

  const regenerateData = useCallback(() => {
    const wasTraining = isRunningRef.current;
    if (wasTraining) pause();
    generateNewDataset();
    if (wasTraining) setTimeout(resume, 100);
  }, [generateNewDataset, pause, resume]);

  useEffect(() => {
    return () => {
      isRunningRef.current = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const currentMetrics = metrics[metrics.length - 1];

  return {
    status,
    currentEpoch,
    metrics,
    currentMetrics,
    datasetName,
    trainData,
    valData,
    sampleSize,
    start,
    pause,
    resume,
    stop,
    generateNewDataset,
    regenerateData,
    setSampleSize,
  };
}
