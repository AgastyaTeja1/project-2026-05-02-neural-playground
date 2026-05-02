import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { NeuralNetwork } from '@/lib/nn';
import type { NetworkConfig } from '@/types';
import { activations } from '@/lib/nn/activations';

interface Props {
  network: NeuralNetwork;
  config: NetworkConfig;
  isTraining: boolean;
}

const NODE_RADIUS = 18;
const LAYER_WIDTH = 120;

export function NetworkCanvas({ network, config, isTraining }: Props) {
  const layout = useMemo(() => {
    const allSizes = [
      config.inputFeatures,
      ...config.hiddenLayers.map(l => l.neurons),
      config.outputNeurons,
    ];
    const numLayers = allSizes.length;
    const svgWidth = numLayers * LAYER_WIDTH + 80;
    const maxNeurons = Math.max(...allSizes);
    const svgHeight = Math.max(200, maxNeurons * 50 + 60);

    const layers = allSizes.map((size, li) => {
      const x = 40 + li * LAYER_WIDTH;
      const startY = (svgHeight - size * 50 + 50) / 2;
      const neurons = Array.from({ length: size }, (_, ni) => ({
        x,
        y: startY + ni * 50,
        idx: ni,
      }));
      return { x, size, neurons };
    });

    const getActivationLabel = (li: number) => {
      if (li === 0) return 'Input';
      if (li === allSizes.length - 1) return config.outputActivation;
      return config.hiddenLayers[li - 1]?.activation ?? 'relu';
    };

    const getActivationColor = (li: number) => {
      if (li === 0) return '#6366f1';
      const name = getActivationLabel(li);
      return activations[name as keyof typeof activations]?.color ?? '#6366f1';
    };

    return { layers, svgWidth, svgHeight, getActivationLabel, getActivationColor };
  }, [config]);

  const getWeightColor = (weight: number): string => {
    const abs = Math.min(Math.abs(weight), 3);
    const intensity = abs / 3;
    if (weight > 0) {
      const r = Math.round(99 + (6 - 99) * intensity);
      const g = Math.round(102 + (182 - 102) * intensity);
      const b = Math.round(241 + (212 - 241) * intensity);
      return `rgb(${r},${g},${b})`;
    } else {
      const r = Math.round(99 + (236 - 99) * intensity);
      const g = Math.round(102 + (72 - 102) * intensity);
      const b = Math.round(241 + (153 - 241) * intensity);
      return `rgb(${r},${g},${b})`;
    }
  };

  const getWeightOpacity = (weight: number): number => {
    return 0.15 + Math.min(Math.abs(weight), 3) / 3 * 0.7;
  };

  const getNeuronColor = (activation: number, layerIdx: number): string => {
    if (layerIdx === 0) return '#6366f1';
    const intensity = Math.max(0, Math.min(1, activation));
    const r = Math.round(30 * (1 - intensity) + 6 * intensity);
    const g = Math.round(27 * (1 - intensity) + 182 * intensity);
    const b = Math.round(75 * (1 - intensity) + 212 * intensity);
    return `rgb(${r},${g},${b})`;
  };

  const { layers, svgWidth, svgHeight, getActivationLabel, getActivationColor } = layout;

  return (
    <div className="relative w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full"
        style={{ minWidth: `${svgWidth}px`, height: `${svgHeight}px` }}
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-strong">
            <feGaussianBlur stdDeviation="6" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {layers.slice(0, -1).map((srcLayer, li) => {
          const dstLayer = layers[li + 1];
          const layerWeights = li < network.layers.length ? network.layers[li].weights : null;
          return srcLayer.neurons.map(src =>
            dstLayer.neurons.map(dst => {
              const weight = layerWeights?.[dst.idx]?.[src.idx] ?? 0;
              return (
                <line
                  key={`${li}-${src.idx}-${dst.idx}`}
                  x1={src.x}
                  y1={src.y}
                  x2={dst.x}
                  y2={dst.y}
                  stroke={getWeightColor(weight)}
                  strokeWidth={Math.max(0.5, Math.min(3, Math.abs(weight) * 1.5))}
                  strokeOpacity={getWeightOpacity(weight)}
                />
              );
            })
          );
        })}

        {layers.map((layer, li) => {
          const layerNeuronStates =
            li > 0 && li <= network.layers.length
              ? network.layers[li - 1].neurons
              : null;

          const color = getActivationColor(li);
          void getActivationLabel(li);

          return layer.neurons.map(n => {
            const activation = layerNeuronStates?.[n.idx]?.activation ?? 0;
            const fillColor = getNeuronColor(activation, li);

            return (
              <g key={`${li}-${n.idx}`}>
                {isTraining && (
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={NODE_RADIUS + 8}
                    fill="none"
                    stroke={color}
                    strokeWidth={1}
                    strokeOpacity={0.2 + Math.abs(activation) * 0.3}
                    filter="url(#glow)"
                  />
                )}
                <motion.circle
                  cx={n.x}
                  cy={n.y}
                  r={NODE_RADIUS}
                  fill={fillColor}
                  stroke={color}
                  strokeWidth={2}
                  filter={isTraining ? 'url(#glow)' : undefined}
                  animate={isTraining ? { r: [NODE_RADIUS, NODE_RADIUS + 2, NODE_RADIUS] } : {}}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: n.idx * 0.1 }}
                />
                {li === 0 && (
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fontSize="9"
                    fill="white"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {n.idx === 0 ? 'x₁' : 'x₂'}
                  </text>
                )}
                {li === layers.length - 1 && (
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fontSize="9"
                    fill="white"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    ŷ
                  </text>
                )}
                {li > 0 && li < layers.length - 1 && (
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fontSize="8"
                    fill="rgba(255,255,255,0.7)"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {activation.toFixed(2)}
                  </text>
                )}
              </g>
            );
          });
        })}

        {layers.map((layer, li) => (
          <text
            key={`label-${li}`}
            x={layer.x}
            y={svgHeight - 8}
            textAnchor="middle"
            fontSize="10"
            fill="rgba(255,255,255,0.5)"
            fontFamily="JetBrains Mono, monospace"
          >
            {li === 0
              ? 'Input'
              : li === layers.length - 1
              ? 'Output'
              : getActivationLabel(li)}
          </text>
        ))}
      </svg>
    </div>
  );
}
