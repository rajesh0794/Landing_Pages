import React, { useRef, useState, useEffect } from 'react';


/**
 * Speed-rolling preloader using the actual DotLottie animation.
 *
 * Put your exported file in:
 *   /public/rubiks-cube.lottie
 *
 * Usage:
 *   <RubiksCubePreloader speed={1.5} src="/rubiks-cube.lottie" />
 */
export default function RubiksCubePreloader({
  src = '/rubiks-cube.lottie',
  speed = 1,
  loop = true,
  autoplay = true,
  showControls = false,
  label = 'Loading…',
}) {
  const dotLottieRef = useRef(null);
  const [DotLottieComp, setDotLottieComp] = useState(null);

  useEffect(() => {
    let mounted = true;
    // Dynamically import the package so the app doesn't fail if it's not installed.
    import('@lottiefiles/dotlottie-react')
      .then((mod) => {
        if (!mounted) return;
        // Support both named and default exports
        const Comp = mod.DotLottieReact || mod.default || mod;
        setDotLottieComp(() => Comp);
      })
      .catch(() => {
        // If import fails, leave DotLottieComp as null to show fallback UI
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleRefCallback = (dotLottie) => {
    dotLottieRef.current = dotLottie;
    dotLottie.setSpeed(speed);

    dotLottie.addEventListener('play', () => console.log('Animation started'));
    dotLottie.addEventListener('complete', () => console.log('Animation completed'));
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.stage}>
        {DotLottieComp ? (
          <DotLottieComp
            src={src}
            loop={loop}
            autoplay={autoplay}
            dotLottieRefCallback={handleRefCallback}
            style={{ width: 140, height: 140 }}
          />
        ) : (
          <div style={{ ...styles.stage, justifyContent: 'center' }}>
            <div style={styles.fallback}>Animation unavailable</div>
          </div>
        )}
      </div>
      {label && <div style={styles.label}>{label}</div>}
      {showControls && (
        <div style={styles.controls}>
          <button style={styles.btn} onClick={() => dotLottieRef.current?.play()}>
            Play
          </button>
          <button style={styles.btn} onClick={() => dotLottieRef.current?.pause()}>
            Pause
          </button>
          <button style={styles.btn} onClick={() => dotLottieRef.current?.stop()}>
            Stop
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 20,
    background: '#0b0b0f',
    padding: 40,
    borderRadius: 16,
  },
  stage: {
    width: 140,
    height: 140,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: '#8a8a99',
    fontSize: 13,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  controls: {
    display: 'flex',
    gap: 8,
    marginTop: 4,
  },
  btn: {
    padding: '6px 12px',
    fontSize: 12,
    background: '#1c1c24',
    color: '#e7e7e7',
    border: '1px solid #2a2a35',
    borderRadius: 6,
    cursor: 'pointer',
  },
  fallback: {
    color: '#e7e7e7',
    fontSize: 13,
    padding: '8px 12px',
    background: '#111218',
    borderRadius: 8,
  },
};

