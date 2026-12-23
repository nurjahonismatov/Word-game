import React from 'react';

interface ParticleBurstProps {
  burstKey: number;
  variant: 'emerald' | 'gold' | 'celebration';
}

const PARTICLES_SMALL = Array.from({ length: 12 }).map((_, i) => {
  const angle = (Math.PI * 2 * i) / 12;
  const dist = 46 + (i % 3) * 20;
  return {
    id: i,
    tx: Math.round(Math.cos(angle) * dist),
    ty: Math.round(Math.sin(angle) * dist),
    size: i % 2 === 0 ? 7 : 5,
  };
});

const PARTICLES_BIG = Array.from({ length: 24 }).map((_, i) => {
  const angle = (Math.PI * 2 * i) / 24;
  const dist = 70 + (i % 4) * 34;
  return {
    id: i,
    tx: Math.round(Math.cos(angle) * dist),
    ty: Math.round(Math.sin(angle) * dist - 14),
    size: i % 3 === 0 ? 10 : 6,
  };
});

export const ParticleBurst: React.FC<ParticleBurstProps> = ({ burstKey, variant }) => {
  if (burstKey === 0) return null;
  const items = variant === 'celebration' ? PARTICLES_BIG : PARTICLES_SMALL;
  const palette =
    variant === 'gold'
      ? ['#C88A2E', '#E8B85F', '#F7D78C']
      : variant === 'celebration'
      ? ['#185C4B', '#34A88A', '#C88A2E', '#F0C165']
      : ['#185C4B', '#34A88A', '#E0A948'];

  return (
    <div
      key={burstKey}
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="relative w-1 h-1 -translate-y-12">
        {items.map((p) => (
          <span
            key={p.id}
            className="animate-particle absolute left-0 top-0 rounded-full"
            style={
              {
                width: p.size,
                height: p.size,
                backgroundColor: palette[p.id % palette.length],
                '--tx': `${p.tx}px`,
                '--ty': `${p.ty}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
};
