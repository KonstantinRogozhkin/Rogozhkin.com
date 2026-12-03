import { FC, useEffect, useRef } from 'react';
import { useTheme } from '@/entities/theme';
import { AsciiCanvasEngine } from '../lib/renderer';

export const AsciiBackground: FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<AsciiCanvasEngine | null>(null);

  const { theme } = useTheme();
  const isDark = theme === 'dark';

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new AsciiCanvasEngine({
      canvas: canvasRef.current,
      isDark,
    });
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // Theme updates are applied in-place without tearing down the canvas
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setTheme(isDark);
  }, [isDark]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-clip select-none"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-x-0 top-0 block will-change-transform"
      />
    </div>
  );
};
