import React from 'react';

// Pure CSS 3D “2x2 cube” spinner inspired by the style.
// Usage:
//   <RubiksCubeSpinner size={140} label="Loading…" />
export default function RubiksCubeSpinner({ size = 140, label = 'Loading…' }) {
  return (
    <div style={styles.wrap} aria-label={label}>
      <div className="spinner3d" style={{ ['--size']: `${size}px` }}>
        <div className="cube">
          <div className="cube-face face-front">
            <Tile /> <Tile /> <Tile /> <Tile />
          </div>
          <div className="cube-face face-back">
            <Tile /> <Tile /> <Tile /> <Tile />
          </div>
          <div className="cube-face face-right">
            <Tile /> <Tile /> <Tile /> <Tile />
          </div>
          <div className="cube-face face-left">
            <Tile /> <Tile /> <Tile /> <Tile />
          </div>
          <div className="cube-face face-top">
            <Tile /> <Tile /> <Tile /> <Tile />
          </div>
          <div className="cube-face face-bottom">
            <Tile /> <Tile /> <Tile /> <Tile />
          </div>
        </div>
      </div>
      <div className="label">{label}</div>

      <style>{styles.css}</style>
    </div>
  );
}

function Tile() {
  return <div className="tile" />;
}

const styles = {
  wrap: {
    background: '#0b0b0f',
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
  },
  css: `
    .spinner3d {
      --gap: 10px;
      width: var(--size);
      height: var(--size);
      perspective: 800px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cube {
      width: 100%;
      height: 100%;
      position: relative;
      transform-style: preserve-3d;
      animation: spin 1.05s linear infinite;
    }

    .cube-face {
      position: absolute;
      inset: 0;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(2, 1fr);
      gap: var(--gap);
      padding: 10px;
      box-sizing: border-box;
      border-radius: 10px;
      background: transparent;
    }

    .tile {
      border-radius: 8px;
      background: #11111a;
      border: 1px solid rgba(255,255,255,0.06);
      box-shadow:
        inset 0 0 0 1px rgba(0,0,0,0.25),
        0 10px 24px rgba(0, 0, 0, 0.35);
    }

    .face-front  { transform: rotateY(0deg)   translateZ(calc(var(--size) / 2 - 8px)); }
    .face-back   { transform: rotateY(180deg) translateZ(calc(var(--size) / 2 - 8px)); }
    .face-right  { transform: rotateY(90deg)  translateZ(calc(var(--size) / 2 - 8px)); }
    .face-left   { transform: rotateY(-90deg) translateZ(calc(var(--size) / 2 - 8px)); }
    .face-top    { transform: rotateX(90deg)  translateZ(calc(var(--size) / 2 - 8px)); }
    .face-bottom { transform: rotateX(-90deg) translateZ(calc(var(--size) / 2 - 8px)); }

    .cube-face::after {
      content: '';
      position: absolute;
      inset: -1px;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0));
      pointer-events: none;
    }

    .label {
      margin-top: 14px;
      color: #8a8a99;
      font-size: 13px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      animation: pulse 0.95s ease-in-out infinite;
      width: 100%;
      text-align: center;
    }

    @keyframes spin {
      0%   { transform: rotateX(-18deg) rotateY(0deg); }
      100% { transform: rotateX(-18deg) rotateY(360deg); }
    }

    @keyframes pulse {
      0%, 100% { opacity: 0.55; transform: translateY(0); }
      50% { opacity: 1; transform: translateY(-1px); }
    }
  `,
};

