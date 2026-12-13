import { useCallback, useLayoutEffect, useReducer, useRef } from 'react';
import { PHASE, STAGES, TIMING, VIBRATION } from '../constants.js';
import { createFishList } from '../game.js';
import { vibrate } from '../haptics.js';
import { useTimers } from './useTimers.js';

const initialState = {
  phase: PHASE.START,
  stageIndex: 0,
  fishList: [],
  wrongId: null, // 直前にハズレでタップした魚
  wrongTick: 0, // 同じ魚を連続タップしてもアニメを再生し直すためのカウンタ
};

export function gameReducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...initialState, phase: PHASE.PLAYING, fishList: action.fishList };

    case 'TAP_WRONG':
      if (state.phase !== PHASE.PLAYING) return state;
      return { ...state, wrongId: action.id, wrongTick: state.wrongTick + 1 };

    case 'CLEAR_WRONG':
      return state.wrongId === null ? state : { ...state, wrongId: null };

    case 'TAP_TARGET':
      if (state.phase !== PHASE.PLAYING) return state;
      return { ...state, phase: PHASE.FOUND, wrongId: null };

    case 'SHOW_CLEAR':
      if (state.phase !== PHASE.FOUND) return state;
      return { ...state, phase: PHASE.CLEAR };

    case 'NEXT': {
      if (state.phase !== PHASE.CLEAR) return state;
      const nextIndex = state.stageIndex + 1;
      if (nextIndex >= STAGES.length) return { ...state, phase: PHASE.FINISHED };
      return { ...state, phase: PHASE.PLAYING, stageIndex: nextIndex, fishList: action.fishList, wrongId: null };
    }

    default:
      return state;
  }
}

/** ゲームの進行（状態・タップ判定・演出タイマー）をまとめたフック */
export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const timers = useTimers();

  // イベントハンドラ／タイマーから最新の状態を参照するため
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);

  // マルチタッチで同時に複数タップされても、正解処理は1回だけにする
  const lockRef = useRef(false);

  const start = useCallback(() => {
    timers.clearAll();
    lockRef.current = false;
    dispatch({ type: 'START', fishList: createFishList(STAGES[0]) });
  }, [timers]);

  const goNext = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== PHASE.CLEAR) return;
    timers.clearAll();
    lockRef.current = false;
    const nextIndex = s.stageIndex + 1;
    const fishList = nextIndex < STAGES.length ? createFishList(STAGES[nextIndex]) : [];
    dispatch({ type: 'NEXT', fishList });
  }, [timers]);

  const tapFish = useCallback(
    (fish) => {
      if (stateRef.current.phase !== PHASE.PLAYING || lockRef.current) return;

      if (fish.isTarget) {
        lockRef.current = true;
        timers.clear('wrong');
        vibrate(VIBRATION.FOUND);
        dispatch({ type: 'TAP_TARGET' });
        timers.set('clear', () => dispatch({ type: 'SHOW_CLEAR' }), TIMING.FOUND_TO_CLEAR);
        timers.set('next', goNext, TIMING.FOUND_TO_CLEAR + TIMING.CLEAR_TO_NEXT);
      } else {
        vibrate(VIBRATION.WRONG);
        dispatch({ type: 'TAP_WRONG', id: fish.id });
        timers.set('wrong', () => dispatch({ type: 'CLEAR_WRONG' }), TIMING.WRONG_SHAKE);
      }
    },
    [timers, goNext],
  );

  /** 「いた いた！」表示中のタップで次へ進む */
  const skip = useCallback(() => {
    if (stateRef.current.phase === PHASE.CLEAR) goNext();
  }, [goNext]);

  return { state, stage: STAGES[state.stageIndex], start, tapFish, skip };
}
