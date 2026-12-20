import React, { useMemo } from 'react';

interface SnowfallOverlayProps {
  enabled: boolean;
  variant?: 'sidebar' | 'backdrop';
}

interface FlakeConfig {
  id: number;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  opacity: number;
}

export const SnowfallOverlay: React.FC<SnowfallOverlayProps> = ({
  enabled,
  variant = 'sidebar',
}) => {
  const flakes = useMemo<FlakeConfig[]>(() => {
    const count = variant === 'sidebar' ? 18 : 22;
    return Array.from({ length: count }, (_, i) => {
      const seed = (i + 1) * 37;
      return {
        id: i,
        leftPercent: (seed * 19) % 96 + 2,
        sizePx: (i % 3) + 2,
        durationSec: 11 + (i % 7) * 2.1,
        delaySec: -((i * 1.9) % 14),
        swayPx: (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 6),
        opacity: variant === 'sidebar' ? 0.22 + (i % 4) * 0.08 : 0.3 + (i % 3) * 0.1,
      };
    });
  }, [variant]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake-particle"
          style={
            {
              left: `${flake.leftPercent}%`,
              width: `${flake.sizePx}px`,
              height: `${flake.sizePx}px`,
              backgroundColor:
                variant === 'sidebar'
                  ? 'rgba(250, 247, 240, 0.85)'
                  : 'rgba(200, 162, 83, 0.55)',
              '--flake-duration': `${flake.durationSec}s`,
              '--flake-delay': `${flake.delaySec}s`,
              '--flake-sway': `${flake.swayPx}px`,
              '--flake-opacity': flake.opacity,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
