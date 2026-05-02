import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart2, Network, Database, Settings2, ChevronDown } from 'lucide-react';

import { Header } from '@/components/Header';
import { NetworkCanvas } from '@/components/NetworkCanvas';
import { DecisionBoundary } from '@/components/DecisionBoundary';
import { LossChart } from '@/components/LossChart';
import { DatasetSelector } from '@/components/DatasetSelector';
import { NetworkConfigPanel } from '@/components/NetworkConfig';
import { TrainingControls } from '@/components/TrainingControls';
import { StatsPanel, computeTotalParams } from '@/components/StatsPanel';
import { WeightHistogram } from '@/components/WeightHistogram';

import { useNetwork } from '@/hooks/useNetwork';
import { useTraining } from '@/hooks/useTraining';

type TabId = 'boundary' | 'loss' | 'accuracy' | 'weights';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'boundary', label: 'Decision Boundary', icon: Network },
  { id: 'loss', label: 'Loss Curve', icon: BarChart2 },
  { id: 'accuracy', label: 'Accuracy', icon: BarChart2 },
  { id: 'weights', label: 'Weight Dist.', icon: Settings2 },
];

function Panel({ title, children, className = '' }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`backdrop-blur-md bg-white/[0.04] border border-white/10 rounded-2xl p-4 ${className}`}
    >
      {title && (
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}

function Collapsible({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="backdrop-blur-md bg-white/[0.04] border border-white/10 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-neural-400" />
          <span className="text-xs font-semibold uppercase tracking-widest text-white/40">{title}</span>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4 text-white/30" />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const {
    config,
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
  } = useNetwork();

  const {
    status,
    currentEpoch,
    metrics,
    currentMetrics,
    datasetName,
    trainData,
    valData,
    start,
    pause,
    resume,
    stop,
    generateNewDataset,
    regenerateData,
  } = useTraining(networkRef);

  const [activeTab, setActiveTab] = useState<TabId>('boundary');

  const isTraining = status === 'training';
  const totalParams = computeTotalParams(config);

  const handleStop = useCallback(() => {
    stop();
    resetNetwork();
  }, [stop, resetNetwork]);

  const handleDatasetChange = useCallback(
    (name: Parameters<typeof generateNewDataset>[0]) => {
      if (isTraining) {
        pause();
        setTimeout(() => {
          generateNewDataset(name);
        }, 50);
      } else {
        generateNewDataset(name);
        handleStop();
      }
    },
    [isTraining, pause, generateNewDataset, handleStop]
  );

  return (
    <div className="min-h-screen bg-neural-950 text-white overflow-x-hidden">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 20% 20%, rgba(99,102,241,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(139,92,246,0.06) 0%, transparent 60%)',
        }}
      />

      <div
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(rgba(99,102,241,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.08) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <Header />

      <main className="relative max-w-screen-2xl mx-auto pt-20 pb-8 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-neural-300 to-accent-purple bg-clip-text text-transparent">
            Build. Train. Visualize.
          </h2>
          <p className="text-sm text-white/40 mt-1">
            Design a neural network, pick a dataset, and watch it learn in real-time.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr_300px] gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <Collapsible title="Dataset" icon={Database}>
              <DatasetSelector
                selected={datasetName}
                onSelect={handleDatasetChange}
                disabled={isTraining}
              />
            </Collapsible>

            <Collapsible title="Architecture" icon={Network}>
              <NetworkConfigPanel
                config={config}
                onAddLayer={addLayer}
                onRemoveLayer={removeLayer}
                onSetNeurons={setNeuronsInLayer}
                onSetActivation={setActivationInLayer}
                onSetLearningRate={setLearningRate}
                onSetOptimizer={setOptimizer}
                onSetLoss={setLoss}
                onSetBatchSize={setBatchSize}
                onSetRegularization={setRegularization}
                disabled={isTraining}
              />
            </Collapsible>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <Panel>
              <div className="flex flex-wrap gap-1 mb-4 p-1 bg-white/5 rounded-xl">
                {TABS.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-neural-500 text-white shadow-lg shadow-neural-500/30'
                        : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                    }`}
                  >
                    <tab.icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === 'boundary' && (
                    <DecisionBoundary
                      network={networkRef.current}
                      trainData={trainData}
                      valData={valData}
                      isTraining={isTraining}
                      resolution={70}
                    />
                  )}
                  {activeTab === 'loss' && (
                    <div className="py-2">
                      <LossChart metrics={metrics} showAccuracy={false} />
                    </div>
                  )}
                  {activeTab === 'accuracy' && (
                    <div className="py-2">
                      <LossChart metrics={metrics} showAccuracy={true} />
                    </div>
                  )}
                  {activeTab === 'weights' && (
                    <div className="py-2">
                      <p className="text-xs text-white/40 mb-3 font-mono">Weight distribution across all layers</p>
                      <WeightHistogram network={networkRef.current} />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </Panel>

            <Panel title="Network Architecture">
              <NetworkCanvas
                network={networkRef.current}
                config={config}
                isTraining={isTraining}
              />
            </Panel>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <Panel title="Controls">
              <TrainingControls
                status={status}
                currentEpoch={currentEpoch}
                onStart={start}
                onPause={pause}
                onResume={resume}
                onStop={handleStop}
                onRegenData={regenerateData}
              />
            </Panel>

            <Panel title="Live Metrics">
              <StatsPanel
                metrics={currentMetrics}
                epoch={currentEpoch}
                totalParams={totalParams}
              />
            </Panel>

            <Panel title="How it works">
              <div className="space-y-3 text-xs text-white/50 leading-relaxed">
                <div className="p-3 rounded-xl bg-neural-500/10 border border-neural-500/20">
                  <p className="font-semibold text-neural-300 mb-1">Forward Pass</p>
                  <p>Input → Weighted sum → Activation → Output. Neuron brightness shows activation strength.</p>
                </div>
                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                  <p className="font-semibold text-cyan-300 mb-1">Backpropagation</p>
                  <p>Error flows backward through the network. Weights are updated to minimize loss.</p>
                </div>
                <div className="p-3 rounded-xl bg-pink-500/10 border border-pink-500/20">
                  <p className="font-semibold text-pink-300 mb-1">Decision Boundary</p>
                  <p>Purple = class 0, Cyan = class 1. Confidence shown by color intensity.</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="font-semibold text-emerald-300 mb-1">Weight Colors</p>
                  <p>Blue connections = positive weights, Red/Pink = negative. Thickness = magnitude.</p>
                </div>
              </div>
            </Panel>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
