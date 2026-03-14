import React, { useEffect, useState } from 'react';
import { Target, Scan, ShieldAlert, ChevronRight } from 'lucide-react';

const CinematicHero = ({ onFinished }) => {
  const [phase, setPhase] = useState('initial'); // initial, zoom, scan, branding, complete

  useEffect(() => {
    // Phase 1: Inital reveal
    const t1 = setTimeout(() => setPhase('zoom'), 1000);
    // Phase 2: Zoom into the road
    const t2 = setTimeout(() => setPhase('scan'), 3500);
    // Phase 3: Tactical scan
    const t3 = setTimeout(() => setPhase('branding'), 6000);
    // Phase 4: Project Branding Reveal
    const t4 = setTimeout(() => setPhase('complete'), 8500);
    // Phase 5: Final transition
    const t5 = setTimeout(() => onFinished(), 10000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [onFinished]);

  return (
    <div className="cinematic-container">
      {/* Background Video with Drone Animation */}
      <video
        autoPlay
        muted
        playsInline
        loop
        className={`cinematic-bg ${phase}`} 
        style={{
          width: '100vw',
          height: '100vh',
          objectFit: 'cover',
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 1,
          transition: 'opacity 2s ease, filter 2s ease'
        }}
      >
        <source src={`/assets/landing_intro.mp4?v=${Date.now()}`} type="video/mp4" />
      </video>

      {/* Dynamic Scopes & Tactical UI */}
      <div className={`tactical-ui ${phase}`}>
        {phase === 'scan' && (
          <div className="scanner-overlay animate-pulse">
            <Scan size={120} color="var(--primary-blue)" className="scanner-frame" />
            <div className="scanner-line"></div>
            <div className="target-acquisition">
              <span className="pothole-marker animate-ping"></span>
              <p className="status-text">ANOMALY DETECTED: POTHOLE #842</p>
              <p className="coord-text">LAT: 21.2514 | LNG: 81.6296</p>
            </div>
          </div>
        )}

        {phase === 'branding' && (
          <div className="branding-reveal">
            <h1 className="raah-logo">R.A.A.H.</h1>
            <p className="raah-fullname">Road Anomaly Assessment & Hazard</p>
            <div className="accent-line"></div>
          </div>
        )}

        <div className="drone-hud">
          <div className="hud-corner top-left"></div>
          <div className="hud-corner top-right"></div>
          <div className="hud-corner bottom-left"></div>
          <div className="hud-corner bottom-right"></div>
          
          <div className="hud-data">
            <p>ALT: 420m</p>
            <p>SPD: 12.4m/s</p>
            <p>GPS: LOCKED</p>
          </div>

          <div className="raah-branding">
            <ShieldAlert size={24} color="#F37021" />
            <span>R.A.A.H. DRONE-FETCH [04]</span>
          </div>
        </div>

        {/* Skip Button */}
        <button 
          onClick={onFinished}
          className="skip-btn"
          style={{
            position: 'absolute',
            bottom: '4rem',
            right: '4rem',
            background: 'rgba(0,0,0,0.5)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'white',
            padding: '0.75rem 1.5rem',
            borderRadius: '40px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.8rem',
            fontWeight: 'bold',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            zIndex: 100,
            pointerEvents: 'auto',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.3s ease'
          }}
        >
          Skip Intro <ChevronRight size={16} />
        </button>
      </div>

      <style jsx>{`
        .cinematic-container {
          position: fixed;
          inset: 0;
          background: #000;
          overflow: hidden;
          z-index: 9999;
        }

        .cinematic-bg { filter: brightness(0.8); opacity: 1; }
        .cinematic-bg.initial { filter: brightness(0.3); }
        .cinematic-bg.complete { filter: brightness(0) blur(20px); opacity: 0; }

        .tactical-ui {
          position: relative;
          z-index: 2;
          width: 100%;
          height: 100%;
          color: white;
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          pointer-events: none;
          opacity: 0;
          transition: opacity 1s ease;
        }
        .tactical-ui.zoom, .tactical-ui.scan, .tactical-ui.branding { opacity: 1; }
        .tactical-ui.complete { opacity: 0; }

        .skip-btn:hover {
          background: rgba(255,255,255,0.1);
          border-color: var(--primary-blue);
          transform: translateX(5px);
          box-shadow: 0 0 20px rgba(0, 243, 255, 0.2);
        }

        .branding-reveal {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
          animation: logo-glow 2.5s ease-out;
        }

        .raah-logo {
          font-size: 8rem;
          font-weight: 900;
          letter-spacing: 20px;
          margin: 0;
          background: linear-gradient(180deg, #fff, rgba(255,255,255,0.5));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 0 30px rgba(0, 243, 255, 0.5));
        }

        .raah-fullname {
          font-size: 1.2rem;
          letter-spacing: 8px;
          color: rgba(0, 243, 255, 0.8);
          text-transform: uppercase;
          margin-top: -1rem;
        }

        .accent-line {
          width: 0;
          height: 2px;
          background: var(--primary-blue);
          margin: 1rem auto 0;
          animation: line-grow 2s forwards;
        }

        @keyframes logo-glow {
          0% { opacity: 0; transform: translate(-50%, -40%) scale(0.9); }
          50% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }

        @keyframes line-grow {
          to { width: 100%; }
        }

        .scanner-overlay {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .scanner-frame {
          opacity: 0.6;
          border: 2px solid rgba(0, 243, 255, 0.3);
          border-radius: 20px;
          padding: 2rem;
        }

        .scanner-line {
          position: absolute;
          width: 200px;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--primary-blue), transparent);
          animation: scan-vertical 2s linear infinite;
        }

        @keyframes scan-vertical {
          0% { top: 0; }
          100% { top: 100%; }
        }

        .target-acquisition {
          text-align: center;
          background: rgba(0,0,0,0.6);
          padding: 1rem;
          border-left: 4px solid var(--primary-blue);
          backdrop-filter: blur(4px);
        }

        .pothole-marker {
          display: block;
          width: 20px;
          height: 20px;
          border: 3px solid red;
          border-radius: 50%;
          margin: 0 auto 1rem;
        }

        .status-text { color: #ff4d4d; font-weight: bold; font-size: 1.2rem; }
        .coord-text { color: #00f3ff; font-size: 0.8rem; letter-spacing: 2px; }

        .drone-hud {
          position: absolute;
          inset: 2rem;
          border: 1px solid rgba(255,255,255,0.05);
        }

        .hud-corner {
          position: absolute;
          width: 30px;
          height: 30px;
          border: 2px solid var(--primary-blue);
        }
        .top-left { top: 0; left: 0; border-right: none; border-bottom: none; }
        .top-right { top: 0; right: 0; border-left: none; border-bottom: none; }
        .bottom-left { bottom: 0; left: 0; border-right: none; border-top: none; }
        .bottom-right { bottom: 0; right: 0; border-left: none; border-top: none; }

        .hud-data {
          position: absolute;
          bottom: 2rem;
          left: 2rem;
          font-size: 0.9rem;
          color: rgba(0, 243, 255, 0.7);
        }

        .raah-branding {
          position: absolute;
          top: 2rem;
          right: 2rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: bold;
          color: rgba(255,255,255,0.8);
        }
      `}</style>
    </div>
  );
};

export default CinematicHero;
