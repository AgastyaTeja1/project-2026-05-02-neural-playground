import { describe, it, expect } from 'vitest';
import {
  generateXOR,
  generateCircle,
  generateSpiral,
  generateMoon,
  generateCheckerboard,
  generateGaussian,
  generateDataset,
  dataToTensors,
  datasetGenerators,
  datasetMeta,
} from '../src/lib/datasets';

function validatePoints(points: { x: number; y: number; label: number }[], n: number) {
  expect(points).toHaveLength(n);
  points.forEach(p => {
    expect(typeof p.x).toBe('number');
    expect(typeof p.y).toBe('number');
    expect(p.label === 0 || p.label === 1).toBe(true);
    expect(isFinite(p.x)).toBe(true);
    expect(isFinite(p.y)).toBe(true);
  });
}

describe('Dataset Generators', () => {
  describe('XOR', () => {
    it('generates correct number of points', () => {
      const pts = generateXOR(100);
      validatePoints(pts, 100);
    });

    it('has both classes', () => {
      const pts = generateXOR(200);
      const labels = new Set(pts.map(p => p.label));
      expect(labels.has(0)).toBe(true);
      expect(labels.has(1)).toBe(true);
    });

    it('points are in range [-1, 1]', () => {
      const pts = generateXOR(200);
      pts.forEach(p => {
        expect(p.x).toBeGreaterThanOrEqual(-1);
        expect(p.x).toBeLessThanOrEqual(1);
        expect(p.y).toBeGreaterThanOrEqual(-1);
        expect(p.y).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('Circle', () => {
    it('generates correct number of points', () => {
      const pts = generateCircle(150);
      validatePoints(pts, 150);
    });

    it('has both classes', () => {
      const pts = generateCircle(100);
      const labels = new Set(pts.map(p => p.label));
      expect(labels.size).toBe(2);
    });
  });

  describe('Spiral', () => {
    it('generates correct number of points', () => {
      const pts = generateSpiral(100);
      validatePoints(pts, 100);
    });

    it('produces interleaved classes', () => {
      const pts = generateSpiral(200);
      const class0 = pts.filter(p => p.label === 0);
      const class1 = pts.filter(p => p.label === 1);
      expect(class0.length).toBeGreaterThan(0);
      expect(class1.length).toBeGreaterThan(0);
    });
  });

  describe('Moon', () => {
    it('generates correct number of points', () => {
      const pts = generateMoon(80);
      validatePoints(pts, 80);
    });
  });

  describe('Checkerboard', () => {
    it('generates correct number of points', () => {
      const pts = generateCheckerboard(120);
      validatePoints(pts, 120);
    });
  });

  describe('Gaussian', () => {
    it('generates correct number of points', () => {
      const pts = generateGaussian(100);
      validatePoints(pts, 100);
    });
  });

  describe('datasetGenerators map', () => {
    it('has all six datasets', () => {
      const keys = Object.keys(datasetGenerators);
      expect(keys).toContain('xor');
      expect(keys).toContain('circle');
      expect(keys).toContain('spiral');
      expect(keys).toContain('moon');
      expect(keys).toContain('checkerboard');
      expect(keys).toContain('gaussian');
    });

    it('each generator works', () => {
      Object.values(datasetGenerators).forEach(gen => {
        const pts = gen(50);
        expect(pts).toHaveLength(50);
      });
    });
  });

  describe('datasetMeta', () => {
    it('has metadata for all datasets', () => {
      expect(datasetMeta.xor.label).toBe('XOR');
      expect(datasetMeta.circle.difficulty).toBe('Easy');
      expect(datasetMeta.spiral.difficulty).toBe('Hard');
    });
  });

  describe('generateDataset', () => {
    it('splits into train and val', () => {
      const { train, val } = generateDataset('xor', 100);
      expect(train.length + val.length).toBe(100);
      expect(train.length).toBeGreaterThan(val.length);
    });

    it('80/20 split', () => {
      const { train, val } = generateDataset('circle', 100);
      expect(train.length).toBe(80);
      expect(val.length).toBe(20);
    });
  });

  describe('dataToTensors', () => {
    it('converts points to input/target arrays', () => {
      const pts = [
        { x: 0.5, y: -0.3, label: 1 },
        { x: -0.1, y: 0.8, label: 0 },
      ];
      const { inputs, targets } = dataToTensors(pts);
      expect(inputs).toHaveLength(2);
      expect(inputs[0]).toEqual([0.5, -0.3]);
      expect(targets[0]).toEqual([1]);
      expect(targets[1]).toEqual([0]);
    });
  });
});
