import { useCallback, useLayoutEffect, useReducer, useRef, useState } from 'react';
import {
  BUTTERFLY_PALETTES,
  COCOON_KNOCKS_NEEDED,
  PHASE,
  STAGES,
  TIMING,
  VIBRATION,
  createStageItems,
} from '../constants.js';
import { vibrate } from '../haptics.js';
import {
  playButterflyTransform,
  playCocoonKnock,
  playEatCount,
  playFlowerBloom,
  playPickup,
  playStageClear,
  unlockAudio,
} from '../sound.js';
import { useTimers } from './useTimers.js';

export const initialState = {
  phase: PHASE.START,
  round: 0,
  stageIndex: 0,
  items: createStageItems(0),
  eatenInStage: 0,
  totalEaten: 0,
  chewingTick: 0,
  isChewing: false,
  cocoonKnocks: 0,
  butterflyTarget: { x: 50, y: 42 }, // % 座標
  flowers: [], // [{ id, x, y, colorIdx }]
};

export function aomushiReducer(state, action) {
  switch (action.type) {
    case 'START':
      return {
        ...initialState,
        phase: PHASE.FEEDING,
        round: state.round + 1,
        stageIndex: 0,
        items: createStageItems(0),
      };

    case 'EAT_ITEM': {
      if (state.phase !== PHASE.FEEDING) return state;
      const target = state.items.find((it) => it.uid === action.uid);
      if (!target || target.eaten) return state;

      const updatedItems = state.items.map((it) =>
        it.uid === action.uid ? { ...it, eaten: true } : it,
      );
      const nextEatenInStage = state.eatenInStage + 1;
      const allEaten = updatedItems.every((it) => it.eaten);

      return {
        ...state,
        phase: allEaten ? PHASE.STAGE_CLEAR : PHASE.FEEDING,
        items: updatedItems,
        eatenInStage: nextEatenInStage,
        totalEaten: state.totalEaten + 1,
        chewingTick: state.chewingTick + 1,
        isChewing: true,
      };
    }

    case 'STOP_CHEWING':
      return state.isChewing ? { ...state, isChewing: false } : state;

    case 'NEXT_STAGE': {
      if (state.phase !== PHASE.STAGE_CLEAR) return state;
      const nextIdx = state.stageIndex + 1;
      if (nextIdx >= STAGES.length) {
        return {
          ...state,
          phase: PHASE.COCOON,
          isChewing: false,
          cocoonKnocks: 0,
        };
      }
      return {
        ...state,
        phase: PHASE.FEEDING,
        stageIndex: nextIdx,
        items: createStageItems(nextIdx),
        eatenInStage: 0,
        isChewing: false,
      };
    }

    case 'KNOCK_COCOON': {
      if (state.phase !== PHASE.COCOON) return state;
      const nextKnocks = state.cocoonKnocks + 1;
      if (nextKnocks >= COCOON_KNOCKS_NEEDED) {
        return {
          ...state,
          phase: PHASE.HATCHING,
          cocoonKnocks: nextKnocks,
        };
      }
      return {
        ...state,
        cocoonKnocks: nextKnocks,
      };
    }

    case 'ENTER_BUTTERFLY':
      if (state.phase !== PHASE.HATCHING) return state;
      return {
        ...state,
        phase: PHASE.BUTTERFLY,
        butterflyTarget: { x: 50, y: 40 },
        flowers: [
          { id: 1, x: 24, y: 68, colorIdx: 0 },
          { id: 2, x: 76, y: 65, colorIdx: 2 },
        ],
      };

    case 'FLY_TO': {
      if (state.phase !== PHASE.BUTTERFLY) return state;
      const nextId = state.flowers.length + 1;
      const nextFlowers = [
        ...state.flowers.slice(-11), // 画面が重くならないよう最大12輪まで保持
        { id: Date.now() + nextId, x: action.x, y: action.y, colorIdx: nextId % 5 },
      ];
      return {
        ...state,
        butterflyTarget: { x: action.x, y: action.y },
        flowers: nextFlowers,
      };
    }

    default:
      return state;
  }
}

/** 「ぱくぱく あおむし」全体の進行・効果音・タイマーを管理するフック */
export function useAomushiGame() {
  const [state, dispatch] = useReducer(aomushiReducer, initialState);
  const [muted, setMuted] = useState(false);
  const timers = useTimers();

  const stateRef = useRef(state);
  const mutedRef = useRef(muted);

  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);

  useLayoutEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const toggleMute = useCallback(() => {
    unlockAudio();
    setMuted((prev) => !prev);
  }, []);

  const start = useCallback(() => {
    unlockAudio();
    timers.clearAll();
    dispatch({ type: 'START' });
  }, [timers]);

  const notifyPickup = useCallback(() => {
    unlockAudio();
    vibrate(VIBRATION.PICKUP);
    playPickup(mutedRef.current);
  }, []);

  const eatItem = useCallback(
    (uid) => {
      const s = stateRef.current;
      if (s.phase !== PHASE.FEEDING) return false;
      const item = s.items.find((it) => it.uid === uid);
      if (!item || item.eaten) return false;

      unlockAudio();
      const nextCount = s.eatenInStage + 1;
      const stage = STAGES[s.stageIndex];
      const willClearStage = nextCount >= s.items.length;

      vibrate(VIBRATION.EAT);
      playEatCount(nextCount, mutedRef.current);
      dispatch({ type: 'EAT_ITEM', uid });

      timers.set('stopChew', () => dispatch({ type: 'STOP_CHEWING' }), TIMING.CHEW_MS);

      if (willClearStage) {
        const isStomachache = Boolean(stage.afterStomachache);
        vibrate(isStomachache ? VIBRATION.STOMACHACHE : VIBRATION.CLEAR);
        playStageClear(isStomachache, mutedRef.current);
        const waitMs = isStomachache ? TIMING.STAGE_CLEAR_STOMACHACHE_MS : TIMING.STAGE_CLEAR_MS;
        timers.set('nextStage', () => dispatch({ type: 'NEXT_STAGE' }), waitMs);
      }
      return true;
    },
    [timers],
  );

  const skipStageClear = useCallback(() => {
    if (stateRef.current.phase !== PHASE.STAGE_CLEAR) return;
    timers.clear('nextStage');
    dispatch({ type: 'NEXT_STAGE' });
  }, [timers]);

  const knockCocoon = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== PHASE.COCOON) return;
    unlockAudio();
    const nextKnocks = s.cocoonKnocks + 1;
    vibrate(VIBRATION.KNOCK);
    playCocoonKnock(nextKnocks, mutedRef.current);
    dispatch({ type: 'KNOCK_COCOON' });

    if (nextKnocks >= COCOON_KNOCKS_NEEDED) {
      vibrate(VIBRATION.BUTTERFLY);
      playButterflyTransform(mutedRef.current);
      timers.set('enterButterfly', () => dispatch({ type: 'ENTER_BUTTERFLY' }), TIMING.HATCHING_MS);
    }
  }, [timers]);

  const flyButterflyTo = useCallback((xPct, yPct) => {
    if (stateRef.current.phase !== PHASE.BUTTERFLY) return;
    unlockAudio();
    vibrate(VIBRATION.FLOWER);
    playFlowerBloom(mutedRef.current);
    dispatch({ type: 'FLY_TO', x: xPct, y: yPct });
  }, []);

  const currentStage = STAGES[state.stageIndex] ?? STAGES[0];
  const palette = BUTTERFLY_PALETTES[(Math.max(1, state.round) - 1) % BUTTERFLY_PALETTES.length];

  return {
    state,
    currentStage,
    butterflyPalette: palette,
    muted,
    toggleMute,
    start,
    notifyPickup,
    eatItem,
    skipStageClear,
    knockCocoon,
    flyButterflyTo,
  };
}
