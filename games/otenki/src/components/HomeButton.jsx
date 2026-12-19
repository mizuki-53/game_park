import { useState } from 'react';
import { PARK_URL } from '../constants.js';
import { useTimers } from '../hooks/useTimers.js';

const ARM_DURATION = 2500;

/**
 * ゲームパークへ戻るボタン（誤タップ防止の2回押し確認付き）。
 */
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
        className={`icon-button ${armed ? 'bg-red-100 border-red-400 animate-pulse' : ''}`}
      >
        <span aria-hidden="true">🏠</span>
      </button>
      {armed && (
        <div className="absolute left-0 top-full mt-2 z-50 whitespace-nowrap bg-white border-2 border-red-300 text-red-600 font-bold text-sm sm:text-base px-3 py-1.5 rounded-2xl shadow-lg animate-pop-in pointer-events-none">
          もういちど おすと もどるよ
        </div>
      )}
    </div>
  );
}
