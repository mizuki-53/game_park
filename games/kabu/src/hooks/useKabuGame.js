import { useCallback, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { CHANTS, CROPS, HELPERS, PHASE, TIMING, VIBRATION, pickCrop } from '../constants.js';
import { vibrate } from '../haptics.js';
import { playFanfare, playJoin, playPop, playPull, playSlip, unlockAudio } from '../sound.js';
import { useTimers } from './useTimers.js';

export const initialState = {
  phase: PHASE.START,
  round: 0,
  helpersCount: 1,
  pullCount: 0,
  pullTick: 0,
  crop: CROPS[0],
  harvested: [],
  lastChant: '',
};

export function kabuReducer(state, action) {
  switch (action.type) {
    case 'START':
      return {
        ...state,
        phase: PHASE.PULLING,
        round: state.round + 1,
        helpersCount: 1,
        pullCount: 0,
        pullTick: 0,
        crop: action.crop,
        lastChant: '',
      };

    case 'PULL': {
      if (state.phase !== PHASE.PULLING) return state;
      const currentHelper = HELPERS[state.helpersCount - 1];
      const nextPull = state.pullCount + 1;
      const nextTick = state.pullTick + 1;
      const lastChant = CHANTS[(nextTick - 1) % CHANTS.length];

      if (nextPull >= currentHelper.pullsNeeded) {
        if (state.helpersCount < HELPERS.length) {
          return {
            ...state,
            phase: PHASE.CALLING,
            pullCount: 0,
            pullTick: nextTick,
            lastChant: 'ぬけないなぁ…',
          };
        }
        return {
          ...state,
          phase: PHASE.POPPED,
          pullCount: nextPull,
          pullTick: nextTick,
          harvested: [...state.harvested, state.crop],
          lastChant: 'すぽーん！',
        };
      }

      return {
        ...state,
        pullCount: nextPull,
        pullTick: nextTick,
        lastChant,
      };
    }

    case 'CALL_HELPER': {
      if (state.phase !== PHASE.CALLING) return state;
      if (state.helpersCount >= HELPERS.length) return state;
      const nextCount = state.helpersCount + 1;
      const joined = HELPERS[nextCount - 1];
      return {
        ...state,
        phase: PHASE.JOINING,
        helpersCount: nextCount,
        pullCount: 0,
        lastChant: joined.shout,
      };
    }

    case 'FINISH_JOIN':
      if (state.phase !== PHASE.JOINING) return state;
      return { ...state, phase: PHASE.PULLING };

    case 'FINISH_POP':
      if (state.phase !== PHASE.POPPED) return state;
      return { ...state, phase: PHASE.FINISHED };

    default:
      return state;
  }
}

/** ゲーム全体の進行・音・振動・タイマーを管理するフック */
export function useKabuGame() {
  const [state, dispatch] = useReducer(kabuReducer, initialState);
  const [muted, setMuted] = useState(false);
  const timers = useTimers();

  const stateRef = useRef(state);
  const mutedRef = useRef(muted);
  const lastPullAtRef = useRef(0);
  const poppedAtRef = useRef(0);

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
    lastPullAtRef.current = 0;
    const nextRound = stateRef.current.round + 1;
    dispatch({ type: 'START', crop: pickCrop(nextRound) });
  }, [timers]);

  const pull = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== PHASE.PULLING) return false;

    const now = Date.now();
    if (now - lastPullAtRef.current < TIMING.PULL_COOLDOWN_MS) return false;
    lastPullAtRef.current = now;

    unlockAudio();
    const currentHelper = HELPERS[s.helpersCount - 1];
    const nextPull = s.pullCount + 1;
    const isEndOfStep = nextPull >= currentHelper.pullsNeeded;
    const isFinalPop = isEndOfStep && s.helpersCount === HELPERS.length;

    dispatch({ type: 'PULL' });

    if (isFinalPop) {
      poppedAtRef.current = now;
      vibrate(VIBRATION.POP);
      playPop(mutedRef.current);
      playFanfare(mutedRef.current);
      timers.set('popFinish', () => dispatch({ type: 'FINISH_POP' }), TIMING.POP_TO_FINISH_MS);
    } else if (isEndOfStep) {
      vibrate(VIBRATION.SLIP);
      playSlip(mutedRef.current);
    } else {
      vibrate(VIBRATION.PULL);
      playPull(nextPull / currentHelper.pullsNeeded, mutedRef.current);
    }
    return true;
  }, [timers]);

  const callHelper = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== PHASE.CALLING || s.helpersCount >= HELPERS.length) return;
    unlockAudio();
    const nextIndex = s.helpersCount; // 0-indexed of newly joined helper
    vibrate(VIBRATION.JOIN);
    playJoin(nextIndex, mutedRef.current);
    dispatch({ type: 'CALL_HELPER' });
    timers.set('joinFinish', () => dispatch({ type: 'FINISH_JOIN' }), TIMING.JOIN_MS);
  }, [timers]);

  const skipPop = useCallback(() => {
    if (stateRef.current.phase !== PHASE.POPPED) return;
    if (Date.now() - poppedAtRef.current < TIMING.POP_SKIP_DELAY_MS) return;
    timers.clear('popFinish');
    dispatch({ type: 'FINISH_POP' });
  }, [timers]);

  return {
    state,
    muted,
    toggleMute,
    start,
    pull,
    callHelper,
    skipPop,
  };
}
