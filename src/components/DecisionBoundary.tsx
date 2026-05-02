import { useEffect, useRef, useCallback } from 'react';
import type { NeuralNetwork } from '@/lib/nn';
import type { DataPoint } from '@/types';

interface Props {
  network: NeuralNetwork;
  trainData: DataPoint[];
  valData: DataPoint[];
  isTraining: boolean;
  resolution?: number;
}

const PADDING = 0.2;

export function DecisionBoundary({
  network,
  trainData,
  valData,
  isTraining,
  resolution = 60,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const cellW = W / resolution;
    const cellH = H / resolution;

    for (let row = 0; row < resolution; row++) {
      for (let col = 0; col < resolution; col++) {
        const nx = (col / (resolution - 1)) * (2 + PADDING * 2) - 1 - PADDING;
        const ny = (row / (resolution - 1)) * (2 + PADDING * 2) - 1 - PADDING;
        const pred = network.predict([nx, ny])[0];

        const r = Math.round(pred * 6 + (1 - pred) * 236);
        const g = Math.round(pred * 182 + (1 - pred) * 72);
        const b = Math.round(pred * 212 + (1 - pred) * 153);
        const alpha = 0.35 + Math.abs(pred - 0.5) * 0.3;

        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fillRect(col * cellW, row * cellH, cellW + 1, cellH + 1);
      }
    }

    const allData = [...trainData, ...valData];
    const dataRange = 1 + PADDING;

    const toCanvas = (val: number, size: number) =>
      ((val + dataRange) / (dataRange * 2)) * size;

    allData.forEach(pt => {
      const cx = toCanvas(pt.x, W);
      const cy = toCanvas(pt.y, H);
      const isVal = valData.includes(pt);

      ctx.beginPath();
      ctx.arc(cx, cy, isVal ? 4 : 5, 0, 2 * Math.PI);

      if (pt.label === 1) {
        ctx.fillStyle = 'rgba(6,182,212,0.9)';
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      } else {
        ctx.fillStyle = 'rgba(236,72,153,0.9)';
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      }

      ctx.fill();
      ctx.lineWidth = isVal ? 1.5 : 2;
      ctx.stroke();

      if (isVal) {
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, 2 * Math.PI);
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    const midX = toCanvas(0, W);
    const midY = toCanvas(0, H);
    ctx.beginPath();
    ctx.moveTo(midX, 0);
    ctx.lineTo(midX, H);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(W, midY);
    ctx.stroke();
  }, [network, trainData, valData, resolution]);

  useEffect(() => {
    if (isTraining) {
      const loop = () => {
        draw();
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    } else {
      draw();
    }
  }, [isTraining, draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div className="relative w-full aspect-square rounded-xl overflow-hidden border border-white/10">
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="w-full h-full"
        style={{ imageRendering: 'pixelated' }}
      />
      <div className="absolute bottom-2 left-2 flex gap-3 text-xs">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-cyan-400 inline-block" />
          <span className="text-white/60">Class 1</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-pink-400 inline-block" />
          <span className="text-white/60">Class 0</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full border border-white/40 inline-block" />
          <span className="text-white/60">Val</span>
        </span>
      </div>
    </div>
  );
}
