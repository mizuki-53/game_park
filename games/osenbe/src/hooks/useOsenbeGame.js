import { useCallback, useLayoutEffect, useReducer, useRef, useState } from 'react';
import {
  LYRICS,
  MAX_BITES,
  PHASE,
  TIMING,
  TOTAL_SENBEI,
  VIBRATION,
  buildChantSequence,
  createInitialCrackers,
  pickSenbeiType,
} from '../constants.js';
import { vibrate } from '../haptics.js';
import { playChantStep, playCrunch, playFlip, playGochisousama, playPuni, unlockAudio } from '../sound.js';
import { useTimers } from './useTimers.js';

export const initialState = {
  phase: PHASE.START,
  crackers: createInitialCrackers(),
  chantStep: -1, // 0..8（「お」〜「な？」）
  highlightedId: null, // いまぽんぽん光って跳ねているおせんべい ID
  readyId: null, // 「な？」で止まって湯気を出しているおせんべい ID
  justFlippedId: null, // いま「ぱたん！」と裏返ったおせんべい ID
  puniId: null, // 「まだ だよ〜」でぷにっと揺れている生おせんべい ID
  puniTick: 0,
  biteEffect: null, // { id, tick, word: 'ぱりっ！' | 'ぽりっ！' }
};

export function osenbeReducer(state, action) {
  switch (action.type) {
    case 'START':
      return {
        ...initialState,
        phase: PHASE.CHANTING,
        crackers: createInitialCrackers(),
      };

    case 'CHANT_STEP': {
      if (state.phase !== PHASE.CHANTING) return state;
      const { step, targetId, isLast } = action;
      if (!isLast) {
        return {
          ...state,
          chantStep: step,
          highlightedId: targetId,
        };
      }
      // 9音目（「な？」）で止まった1枚が湯気を出して裏返し待ちになる
      return {
        ...state,
        phase: PHASE.READY,
        chantStep: step,
        highlightedId: targetId,
        readyId: targetId,
        crackers: state.crackers.map((c) => (c.id === targetId ? { ...c, status: 'ready' } : c)),
      };
    }

    case 'TAP_RAW': {
      if (state.phase !== PHASE.CHANTING && state.phase !== PHASE.READY && state.phase !== PHASE.FLIPPING) {
        return state;
      }
      const target = state.crackers[action.id];
      if (!target || target.status !== 'raw') return state;
      return {
        ...state,
        puniId: action.id,
        puniTick: state.puniTick + 1,
      };
    }

    case 'CLEAR_PUNI':
      return state.puniId === null ? state : { ...state, puniId: null };

    case 'FLIP_READY': {
      if (state.phase !== PHASE.READY || state.readyId !== action.id) return state;
      return {
        ...state,
        phase: PHASE.FLIPPING,
        highlightedId: null,
        readyId: null,
        puniId: null,
        justFlippedId: action.id,
        crackers: state.crackers.map((c) =>
          c.id === action.id ? { ...c, status: 'done', type: action.senbeiType } : c,
        ),
      };
    }

    case 'NEXT_CHANT': {
      if (state.phase !== PHASE.FLIPPING) return state;
      return {
        ...state,
        phase: PHASE.CHANTING,
        chantStep: -1,
        highlightedId: null,
        justFlippedId: null,
      };
    }

    case 'ENTER_EATING': {
      if (state.phase !== PHASE.FLIPPING) return state;
      return {
        ...state,
        phase: PHASE.EATING,
        chantStep: -1,
        highlightedId: null,
        justFlippedId: null,
        puniId: null,
      };
    }

    case 'BITE_SENBEI': {
      if (state.phase !== PHASE.EATING) return state;
      const target = state.crackers[action.id];
      if (!target || target.bites >= MAX_BITES) return state;
      const nextBites = target.bites + 1;
      const word = nextBites === 1 ? 'ぱりっ！' : 'ぽりっ！';
      return {
        ...state,
        crackers: state.crackers.map((c) => (c.id === action.id ? { ...c, bites: nextBites } : c)),
        biteEffect: {
          id: action.id,
          tick: (state.biteEffect?.tick ?? 0) + 1,
          word,
        },
      };
    }

    case 'FINISH_EATING':
      if (state.phase !== PHASE.EATING) return state;
      return {
        ...state,
        phase: PHASE.FINISHED,
        biteEffect: null,
      };

    default:
      return state;
  }
}

/** 「おせんべやけたかな」全体の進行・タイマー・効果音を管理するフック */
export function useOsenbeGame() {
  const [state, dispatch] = useReducer(osenbeReducer, initialState);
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

  /** わらべうた9音のシーケンスをスケジュールする */
  const runChantSequence = useCallback(
    (crackersSnapshot, initialDelay = 200) => {
      const seq = buildChantSequence(crackersSnapshot);
      if (seq.length === 0) return;

      const rawCount = crackersSnapshot.filter((c) => c.status === 'raw').length;
      const stepMs = rawCount <= 1 ? TIMING.CHANT_LAST_ONE_INTERVAL_MS : TIMING.CHANT_INTERVAL_MS;

      seq.forEach((targetId, step) => {
        const isLast = step === LYRICS.length - 1;
        timers.set(
          `chant-${step}`,
          () => {
            playChantStep(step, mutedRef.current);
            if (isLast) vibrate(VIBRATION.READY);
            dispatch({ type: 'CHANT_STEP', step, targetId, isLast });
          },
          initialDelay + step * stepMs,
        );
      });
    },
    [timers],
  );

  const start = useCallback(() => {
    unlockAudio();
    timers.clearAll();
    const fresh = createInitialCrackers();
    dispatch({ type: 'START' });
    runChantSequence(fresh, TIMING.START_DELAY_MS);
  }, [timers, runChantSequence]);

  /** 焼き網の上のおせんべいをタップしたとき */
  const tapGrillSenbei = useCallback(
    (id) => {
      const s = stateRef.current;
      const cracker = s.crackers[id];
      if (!cracker) return;
      unlockAudio();

      // 「な？」で焼き上がった1枚をタップ → 「ぱたん！」と裏返す！
      if (s.phase === PHASE.READY && cracker.status === 'ready') {
        const senbeiType = pickSenbeiType(s.crackers);
        vibrate(VIBRATION.FLIP);
        playFlip(senbeiType.rare, mutedRef.current);
        dispatch({ type: 'FLIP_READY', id, senbeiType });

        const updatedCrackers = s.crackers.map((c) =>
          c.id === id ? { ...c, status: 'done', type: senbeiType } : c,
        );
        const remainingRaw = updatedCrackers.filter((c) => c.status === 'raw').length;

        if (remainingRaw === 0) {
          timers.set(
            'toPlate',
            () => {
              dispatch({ type: 'ENTER_EATING' });
            },
            TIMING.ALL_BAKED_TO_PLATE_MS,
          );
        } else {
          timers.set(
            'nextChant',
            () => {
              dispatch({ type: 'NEXT_CHANT' });
              runChantSequence(updatedCrackers, 180);
            },
            TIMING.FLIP_TO_NEXT_MS,
          );
        }
        return;
      }

      // まだ焼けていない生のおせんべいを触ったとき → 「まだ だよ〜」でぷにっと揺れる！
      if (cracker.status === 'raw') {
        vibrate(VIBRATION.PUNI);
        playPuni(mutedRef.current);
        dispatch({ type: 'TAP_RAW', id });
        timers.set('clearPuni', () => dispatch({ type: 'CLEAR_PUNI' }), TIMING.PUNI_DURATION_MS);
      }
    },
    [timers, runChantSequence],
  );

  /** 和皿の上のおせんべいをタップして一口ずつかじるとき */
  const bitePlateSenbei = useCallback(
    (id) => {
      const s = stateRef.current;
      if (s.phase !== PHASE.EATING) return;
      const cracker = s.crackers[id];
      if (!cracker || cracker.bites >= MAX_BITES) return;

      unlockAudio();
      const nextBites = cracker.bites + 1;
      const isFinishBite = nextBites >= MAX_BITES;
      vibrate(VIBRATION.BITE);
      playCrunch(isFinishBite, mutedRef.current);
      dispatch({ type: 'BITE_SENBEI', id });

      // 8枚ぜんぶ完食したか判定
      const allEaten = s.crackers.every((c) => (c.id === id ? nextBites : c.bites) >= MAX_BITES);
      if (allEaten) {
        timers.set(
          'finishEating',
          () => {
            vibrate(VIBRATION.FINISH);
            playGochisousama(mutedRef.current);
            dispatch({ type: 'FINISH_EATING' });
          },
          TIMING.LAST_BITE_TO_FINISH_MS,
        );
      }
    },
    [timers],
  );

  return {
    state,
    muted,
    toggleMute,
    start,
    tapGrillSenbei,
    bitePlateSenbei,
  };
}
