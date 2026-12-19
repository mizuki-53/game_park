/**
 * お空ウィンドウに広がるお天気ライブエフェクト（はれ・くもり・あめ・ゆき・にじ）。
 */

const RAIN_DROPS = [
  { left: '12%', delay: '0s', dur: '0.75s' },
  { left: '24%', delay: '0.2s', dur: '0.8s' },
  { left: '37%', delay: '0.08s', dur: '0.7s' },
  { left: '50%', delay: '0.32s', dur: '0.78s' },
  { left: '63%', delay: '0.14s', dur: '0.74s' },
  { left: '76%', delay: '0.26s', dur: '0.82s' },
  { left: '88%', delay: '0.05s', dur: '0.76s' },
];

const SNOW_FLAKES = [
  { left: '10%', size: 10, delay: '0s', dur: '2.2s' },
  { left: '23%', size: 14, delay: '0.4s', dur: '2.5s' },
  { left: '38%', size: 9, delay: '0.15s', dur: '2.1s' },
  { left: '52%', size: 13, delay: '0.6s', dur: '2.4s' },
  { left: '66%', size: 11, delay: '0.25s', dur: '2.3s' },
  { left: '80%', size: 15, delay: '0.5s', dur: '2.6s' },
  { left: '91%', size: 9, delay: '0.1s', dur: '2.2s' },
];

const CONFETTI = [
  { left: '10%', color: '#f472b6', delay: '0s', drift: '-15px' },
  { left: '24%', color: '#facc15', delay: '0.1s', drift: '18px' },
  { left: '38%', color: '#4ade80', delay: '0.04s', drift: '-12px' },
  { left: '52%', color: '#60a5fa', delay: '0.15s', drift: '15px' },
  { left: '66%', color: '#c084fc', delay: '0.07s', drift: '-18px' },
  { left: '80%', color: '#fb923c', delay: '0.12s', drift: '14px' },
  { left: '92%', color: '#f87171', delay: '0.02s', drift: '-10px' },
];

export function WeatherEffects({ weatherId }) {
  if (!weatherId) return null;

  if (weatherId === 'sunny') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* 右上の大きなパステルおひさま */}
        <div className="absolute -right-6 -top-6 w-32 h-32 sm:w-44 sm:h-44 rounded-full bg-amber-300/45 animate-pulse" />
        <svg viewBox="0 0 120 120" className="absolute right-2 top-2 w-24 h-24 sm:w-32 sm:h-32 animate-spin-slow">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="8"
              x2="60"
              y2="20"
              stroke="#fb923c"
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="28" fill="#fde047" stroke="#f59e0b" strokeWidth="4" />
        </svg>
      </div>
    );
  }

  if (weatherId === 'cloudy') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="cloud-float absolute left-[6%] top-[10%] w-28 sm:w-36 h-12 bg-white/90 rounded-full shadow-sm" />
        <div className="cloud-float absolute right-[8%] top-[16%] w-32 sm:w-44 h-14 bg-white/85 rounded-full shadow-sm" style={{ animationDelay: '0.8s' }} />
        <div className="cloud-float absolute left-[34%] top-[6%] w-24 sm:w-32 h-10 bg-slate-100/90 rounded-full" style={{ animationDelay: '0.4s' }} />
      </div>
    );
  }

  if (weatherId === 'rainy') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {RAIN_DROPS.map((d, i) => (
          <span
            key={i}
            className="rain-drop"
            style={{ left: d.left, animationDelay: d.delay, animationDuration: d.dur }}
          />
        ))}
        {/* 足元の水たまり */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-3/4 h-5 bg-sky-300/55 rounded-full" />
      </div>
    );
  }

  if (weatherId === 'snowy') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {SNOW_FLAKES.map((s, i) => (
          <span
            key={i}
            className="snow-flake"
            style={{
              left: s.left,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
              animationDuration: s.dur,
            }}
          />
        ))}
        {/* 足元のふんわり雪化粧 */}
        <div className="absolute -bottom-3 inset-x-0 h-8 bg-white/90 rounded-t-[50%]" />
      </div>
    );
  }

  if (weatherId === 'rainbow') {
    return (
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* 空いっぱいのパステル虹アーチ */}
        <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMin slice" className="w-full h-full opacity-90">
          <path d="M20 210 A180 180 0 0 1 380 210" fill="none" stroke="#f9a8d4" strokeWidth="14" />
          <path d="M34 210 A166 166 0 0 1 366 210" fill="none" stroke="#fdba74" strokeWidth="14" />
          <path d="M48 210 A152 152 0 0 1 352 210" fill="none" stroke="#fde047" strokeWidth="14" />
          <path d="M62 210 A138 138 0 0 1 338 210" fill="none" stroke="#86efac" strokeWidth="14" />
          <path d="M76 210 A124 124 0 0 1 324 210" fill="none" stroke="#7dd3fc" strokeWidth="14" />
          <path d="M90 210 A110 110 0 0 1 310 210" fill="none" stroke="#d8b4fe" strokeWidth="14" />
        </svg>
        {CONFETTI.map((c, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{ left: c.left, backgroundColor: c.color, animationDelay: c.delay, '--drift': c.drift }}
          />
        ))}
      </div>
    );
  }

  return null;
}
