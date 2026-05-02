import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Layers } from 'lucide-react';
import { activations } from '@/lib/nn/activations';
import type { NetworkConfig as INetworkConfig, ActivationName, OptimizerName, LossName } from '@/types';

interface Props {
  config: INetworkConfig;
  onAddLayer: () => void;
  onRemoveLayer: (index: number) => void;
  onSetNeurons: (index: number, n: number) => void;
  onSetActivation: (index: number, a: ActivationName) => void;
  onSetLearningRate: (lr: number) => void;
  onSetOptimizer: (opt: OptimizerName) => void;
  onSetLoss: (loss: LossName) => void;
  onSetBatchSize: (bs: number) => void;
  onSetRegularization: (reg: number) => void;
  disabled?: boolean;
}

const ACTIVATION_OPTIONS: ActivationName[] = ['relu', 'sigmoid', 'tanh', 'linear', 'leakyrelu', 'swish'];
const OPTIMIZER_OPTIONS: OptimizerName[] = ['adam', 'sgd', 'rmsprop', 'momentum'];
const LOSS_OPTIONS: LossName[] = ['binary-cross-entropy', 'mse'];

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-xs text-white/60">{label}</span>
        <span className="text-xs font-mono text-neural-300">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        disabled={disabled}
        className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-neural-500 cursor-pointer disabled:opacity-50"
      />
    </div>
  );
}

function SelectRow({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="text-xs text-white/60 block mb-1">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-neural-500 transition-colors disabled:opacity-50"
      >
        {options.map(o => (
          <option key={o.value} value={o.value} className="bg-neural-900">
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function NetworkConfigPanel({
  config,
  onAddLayer,
  onRemoveLayer,
  onSetNeurons,
  onSetActivation,
  onSetLearningRate,
  onSetOptimizer,
  onSetLoss,
  onSetBatchSize,
  onSetRegularization,
  disabled,
}: Props) {
  const activationOptions = ACTIVATION_OPTIONS.map(a => ({
    value: a,
    label: activations[a].label,
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-neural-400" />
          <span className="text-sm font-semibold text-white">Hidden Layers</span>
        </div>
        <div className="flex gap-1">
          <motion.button
            onClick={onAddLayer}
            disabled={disabled || config.hiddenLayers.length >= 6}
            whileTap={{ scale: 0.9 }}
            className="w-7 h-7 rounded-lg bg-neural-600/50 hover:bg-neural-500/60 border border-neural-500/30 flex items-center justify-center text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Add layer"
          >
            <Plus className="w-3.5 h-3.5" />
          </motion.button>
          <motion.button
            onClick={() => onRemoveLayer(config.hiddenLayers.length - 1)}
            disabled={disabled || config.hiddenLayers.length <= 1}
            whileTap={{ scale: 0.9 }}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Remove last layer"
          >
            <Minus className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {config.hiddenLayers.map((layer, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white/5 rounded-xl p-3 border border-white/10 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white/70 font-mono">
                Layer {i + 1}
              </span>
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: activations[layer.activation].color }}
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-xs text-white/60">Neurons</span>
                <span className="text-xs font-mono text-neural-300">{layer.neurons}</span>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                  <motion.button
                    key={n}
                    onClick={() => onSetNeurons(i, n)}
                    disabled={disabled}
                    whileTap={{ scale: 0.85 }}
                    className={`flex-1 h-6 rounded text-[10px] font-mono font-bold transition-all ${
                      layer.neurons === n
                        ? 'bg-neural-500 text-white shadow-lg shadow-neural-500/40'
                        : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/70'
                    } disabled:opacity-40`}
                  >
                    {n}
                  </motion.button>
                ))}
              </div>
            </div>

            <SelectRow
              label="Activation"
              value={layer.activation}
              options={activationOptions}
              onChange={v => onSetActivation(i, v as ActivationName)}
              disabled={disabled}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="pt-2 border-t border-white/10 space-y-3">
        <p className="text-xs font-semibold text-white/50 uppercase tracking-wider">Training</p>

        <SliderRow
          label="Learning Rate"
          value={config.learningRate}
          min={0.001}
          max={0.5}
          step={0.001}
          format={v => v.toFixed(3)}
          onChange={onSetLearningRate}
          disabled={disabled}
        />

        <SliderRow
          label="Regularization (L2)"
          value={config.regularization}
          min={0}
          max={0.1}
          step={0.001}
          format={v => v.toFixed(3)}
          onChange={onSetRegularization}
          disabled={disabled}
        />

        <SelectRow
          label="Optimizer"
          value={config.optimizer}
          options={OPTIMIZER_OPTIONS.map(o => ({ value: o, label: o.toUpperCase() }))}
          onChange={v => onSetOptimizer(v as OptimizerName)}
          disabled={disabled}
        />

        <SelectRow
          label="Loss Function"
          value={config.loss}
          options={LOSS_OPTIONS.map(l => ({
            value: l,
            label: l === 'binary-cross-entropy' ? 'Binary Cross-Entropy' : 'MSE',
          }))}
          onChange={v => onSetLoss(v as LossName)}
          disabled={disabled}
        />

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-xs text-white/60">Batch Size</span>
            <span className="text-xs font-mono text-neural-300">{config.batchSize}</span>
          </div>
          <div className="flex gap-1">
            {[8, 16, 32, 64].map(bs => (
              <motion.button
                key={bs}
                onClick={() => onSetBatchSize(bs)}
                disabled={disabled}
                whileTap={{ scale: 0.9 }}
                className={`flex-1 h-7 rounded text-xs font-mono font-semibold transition-all ${
                  config.batchSize === bs
                    ? 'bg-neural-500 text-white shadow-lg shadow-neural-500/30'
                    : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/70'
                } disabled:opacity-40`}
              >
                {bs}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
