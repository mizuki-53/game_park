import { useCallback, useLayoutEffect, useReducer, useRef, useState } from 'react';
import {
  BAKE_RESULT,
  BITE_WORDS,
  KNEAD_TARGET,
  KNEAD_WORDS,
  MAX_BITES,
  MAX_TOPPINGS,
  PHASE,
  TIMING,
  createNextOrder,
  evaluateMatch,
} from '../constants.js';
import {
  playDoorBell,
  playHappyFanfare,
  playKnead,
  playKneadDone,
  playMunch,
  playOvenDing,
  playPop,
  playTopping,
  playUndo,
  unlockAudio,
} from '../sound.js';
import { useTimers } from './useTimers.js';

const initialOrder = createNextOrder();

export const initialState = {
  phase: PHASE.START,
  round: 0, // 初回ガイド表示の判定に使用
  order: initialOrder,
  kneadCount: 0,
  kneadTick: 0,
  kneadWord: '',
  selectedShape: initialOrder.shape.id,
  shapeCommitted: false,
  bakeResult: BAKE_RESULT.GOLDEN,
  bakeOpened: false,
  placedToppings: [],
  bites: 0,
  biteTick: 0,
  biteWord: '',
  bakedHistory: [], // きょう つくった パンの履歴（ショーケース表示用）
};

export function panyaReducer(state, action) {
  switch (action.type) {
    case 'START_ROUND': {
      const nextOrder = action.order;
      return {
        ...state,
        phase: PHASE.ORDER,
        round: state.round + 1,
        order: nextOrder,
        kneadCount: 0,
        kneadTick: 0,
        kneadWord: '',
        selectedShape: nextOrder.shape.id,
        shapeCommitted: false,
        bakeResult: BAKE_RESULT.GOLDEN,
        bakeOpened: false,
        placedToppings: [],
        bites: 0,
        biteTick: 0,
        biteWord: '',
      };
    }

    case 'BEGIN_KNEAD':
      if (state.phase !== PHASE.ORDER) return state;
      return { ...state, phase: PHASE.KNEAD };

    case 'KNEAD_STEP': {
      if (state.phase !== PHASE.KNEAD || state.kneadCount >= KNEAD_TARGET) return state;
      const nextCount = state.kneadCount + 1;
      return {
        ...state,
        kneadCount: nextCount,
        kneadTick: state.kneadTick + 1,
        kneadWord: KNEAD_WORDS[Math.min(nextCount - 1, KNEAD_WORDS.length - 1)],
      };
    }

    case 'ENTER_SHAPE':
      if (state.phase !== PHASE.KNEAD) return state;
      return { ...state, phase: PHASE.SHAPE, shapeCommitted: false };

    case 'COMMIT_SHAPE':
      if (state.phase !== PHASE.SHAPE || state.shapeCommitted) return state;
      return {
        ...state,
        selectedShape: action.shapeId,
        shapeCommitted: true,
      };

    case 'ENTER_BAKE':
      if (state.phase !== PHASE.SHAPE) return state;
      return { ...state, phase: PHASE.BAKE, bakeOpened: false };

    case 'FINISH_BAKE':
      if (state.phase !== PHASE.BAKE || state.bakeOpened) return state;
      return {
        ...state,
        bakeResult: action.result,
        bakeOpened: true,
      };

    case 'ENTER_DECORATE':
      if (state.phase !== PHASE.BAKE) return state;
      return { ...state, phase: PHASE.DECORATE };

    case 'ADD_TOPPING': {
      if (state.phase !== PHASE.DECORATE) return state;
      if (state.placedToppings.length >= MAX_TOPPINGS) return state;
      return {
        ...state,
        placedToppings: [...state.placedToppings, action.item],
      };
    }

    case 'MOVE_TOPPING': {
      if (state.phase !== PHASE.DECORATE) return state;
      return {
        ...state,
        placedToppings: state.placedToppings.map((t) =>
          t.id === action.id ? { ...t, x: action.x, y: action.y } : t,
        ),
      };
    }

    case 'UNDO_TOPPING':
      if (state.phase !== PHASE.DECORATE || state.placedToppings.length === 0) return state;
      return { ...state, placedToppings: state.placedToppings.slice(0, -1) };

    case 'CLEAR_TOPPINGS':
      if (state.phase !== PHASE.DECORATE || state.placedToppings.length === 0) return state;
      return { ...state, placedToppings: [] };

    case 'ENTER_SERVE':
      if (state.phase !== PHASE.DECORATE) return state;
      return { ...state, phase: PHASE.SERVE, bites: 0, biteTick: 0, biteWord: '' };

    case 'BITE': {
      if (state.phase !== PHASE.SERVE || state.bites >= MAX_BITES) return state;
      const nextBites = state.bites + 1;
      const finishedNow = nextBites >= MAX_BITES;
      const completedBread = {
        id: `bread-${state.round}-${Date.now()}`,
        shapeId: state.selectedShape,
        bakeResult: state.bakeResult,
        toppings: state.placedToppings,
        customerId: state.order.customer.id,
      };
      return {
        ...state,
        bites: nextBites,
        biteTick: state.biteTick + 1,
        biteWord: BITE_WORDS[Math.min(nextBites - 1, BITE_WORDS.length - 1)],
        bakedHistory: finishedNow ? [...state.bakedHistory, completedBread] : state.bakedHistory,
      };
    }

    case 'RETURN_TO_TITLE': {
      const nextOrder = action.order;
      return {
        ...initialState,
        phase: PHASE.START,
        order: nextOrder,
        selectedShape: nextOrder.shape.id,
      };
    }

    default:
      return state;
  }
}

/**
 * 「ぽんぽん パンやさん」全体の状態・効果音・自動遷移タイマーを一元管理するフック
 */
export function usePanyaGame() {
  const [state, dispatch] = useReducer(panyaReducer, initialState);
  const [muted, setMuted] = useState(false);
  const timers = useTimers();

  const stateRef = useRef(state);
  const mutedRef = useRef(muted);
  const lastKneadAtRef = useRef(0);
  const lastBiteAtRef = useRef(0);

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

  const startRound = useCallback(
    (prevCustomerId = null) => {
      unlockAudio();
      timers.clearAll();
      const nextOrder = createNextOrder(prevCustomerId);
      dispatch({ type: 'START_ROUND', order: nextOrder });
      playDoorBell(mutedRef.current);
    },
    [timers],
  );

  const returnToTitle = useCallback(() => {
    unlockAudio();
    timers.clearAll();
    playPop(mutedRef.current);
    const nextOrder = createNextOrder();
    dispatch({ type: 'RETURN_TO_TITLE', order: nextOrder });
  }, [timers]);

  const beginKnead = useCallback(() => {
    if (stateRef.current.phase !== PHASE.ORDER) return;
    unlockAudio();
    playPop(mutedRef.current);
    dispatch({ type: 'BEGIN_KNEAD' });
  }, []);

  const kneadStep = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== PHASE.KNEAD || s.kneadCount >= KNEAD_TARGET) return false;
    const now = Date.now();
    if (now - lastKneadAtRef.current < TIMING.KNEAD_COOLDOWN_MS) return false;
    lastKneadAtRef.current = now;

    unlockAudio();
    const nextCount = s.kneadCount + 1;
    dispatch({ type: 'KNEAD_STEP' });

    if (nextCount >= KNEAD_TARGET) {
      playKneadDone(mutedRef.current);
      timers.set('kneadToShape', () => dispatch({ type: 'ENTER_SHAPE' }), TIMING.KNEAD_TO_SHAPE_MS);
    } else {
      playKnead(nextCount, mutedRef.current);
    }
    return true;
  }, [timers]);

  const chooseShape = useCallback(
    (shapeId) => {
      const s = stateRef.current;
      if (s.phase !== PHASE.SHAPE || s.shapeCommitted) return;
      unlockAudio();
      playPop(mutedRef.current);
      dispatch({ type: 'COMMIT_SHAPE', shapeId });
      timers.set('shapeToBake', () => dispatch({ type: 'ENTER_BAKE' }), TIMING.SHAPE_TO_BAKE_MS);
    },
    [timers],
  );

  const finishBake = useCallback(
    (result) => {
      const s = stateRef.current;
      if (s.phase !== PHASE.BAKE || s.bakeOpened) return;
      unlockAudio();
      playOvenDing(result === BAKE_RESULT.GOLDEN, mutedRef.current);
      dispatch({ type: 'FINISH_BAKE', result });
      timers.set('bakeToDecorate', () => dispatch({ type: 'ENTER_DECORATE' }), TIMING.BAKE_TO_DECORATE_MS);
    },
    [timers],
  );

  const addTopping = useCallback((item) => {
    const s = stateRef.current;
    if (s.phase !== PHASE.DECORATE || s.placedToppings.length >= MAX_TOPPINGS) return;
    unlockAudio();
    playTopping(mutedRef.current);
    dispatch({ type: 'ADD_TOPPING', item });
  }, []);

  const moveTopping = useCallback((id, x, y) => {
    dispatch({ type: 'MOVE_TOPPING', id, x, y });
  }, []);

  const undoTopping = useCallback(() => {
    if (stateRef.current.placedToppings.length === 0) return;
    unlockAudio();
    playUndo(mutedRef.current);
    dispatch({ type: 'UNDO_TOPPING' });
  }, []);

  const clearToppings = useCallback(() => {
    if (stateRef.current.placedToppings.length === 0) return;
    unlockAudio();
    playUndo(mutedRef.current);
    dispatch({ type: 'CLEAR_TOPPINGS' });
  }, []);

  const finishDecorate = useCallback(() => {
    if (stateRef.current.phase !== PHASE.DECORATE) return;
    unlockAudio();
    playPop(mutedRef.current);
    dispatch({ type: 'ENTER_SERVE' });
  }, []);

  const biteBread = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== PHASE.SERVE || s.bites >= MAX_BITES) return;
    const now = Date.now();
    if (now - lastBiteAtRef.current < TIMING.BITE_COOLDOWN_MS) return;
    lastBiteAtRef.current = now;

    unlockAudio();
    const nextBites = s.bites + 1;
    dispatch({ type: 'BITE' });

    if (nextBites >= MAX_BITES) {
      const match = evaluateMatch(s.selectedShape, s.placedToppings, s.order);
      playHappyFanfare(match === 'perfect' || s.bakeResult === BAKE_RESULT.GOLDEN, mutedRef.current);
    } else {
      playMunch(mutedRef.current);
    }
  }, []);

  return {
    state,
    muted,
    toggleMute,
    startRound,
    beginKnead,
    kneadStep,
    chooseShape,
    finishBake,
    addTopping,
    moveTopping,
    undoTopping,
    clearToppings,
    finishDecorate,
    biteBread,
    returnToTitle,
  };
}
