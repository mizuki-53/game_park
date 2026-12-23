import { useState } from 'react';
import { PARK_URL } from '../constants.js';
import { useTimers } from '../hooks/useTimers.js';

const ARM_DURATION = 2500;

export function HomeButton() {
  const [armed, setArmed] = useState(false);
  const timers = useTimers();

  const handlePress = () => {
    if (armed) {
      window.location.href = PARK_URL;
      return;
    }
    setArmed(true);
    timers.set('disarm', () => setArmed(false), ARM_DURATION);
  };

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={handlePress}
        aria-label="ゲームパークに もどる"
        className={`icon-button ${armed ? 'bg-lime-100 border-lime-500 animate-pulse' : ''}`}
      >
        <span aria-hidden="true">🏠</span>
      </button>
      {armed && (
        <div className="absolute left-0 top-full mt-2 z-50 whitespace-nowrap bg-white border-2 border-lime-400 text-lime-800 font-bold text-sm sm:text-base px-3 py-1.5 rounded-2xl shadow-lg animate-pop-in pointer-events-none">
          もういちど おすと もどるよ
        </div>
      )}
    </div>
  );
}
