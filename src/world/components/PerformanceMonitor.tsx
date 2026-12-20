import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { PerformanceStats } from '../../types/game';

interface PerformanceMonitorProps {
  enabled: boolean;
  onStats: (stats: PerformanceStats) => void;
}

export function PerformanceMonitor({ enabled, onStats }: PerformanceMonitorProps) {
  const { gl } = useThree();
  const frameCountRef = useRef(0);
  const elapsedRef = useRef(0);

  useFrame((_, delta) => {
    if (!enabled) return;
    frameCountRef.current += 1;
    elapsedRef.current += delta;

    if (elapsedRef.current >= 0.5) {
      const fps = Math.round(frameCountRef.current / elapsedRef.current);
      onStats({
        fps,
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      });
      frameCountRef.current = 0;
      elapsedRef.current = 0;
    }
  });

  return null;
}

