import { useCallback, useLayoutEffect, useReducer, useRef, useState } from 'react';
import {
  ANIMALS,
  PHASE,
  TIMING,
  VIBRATION,
  WEATHERS,
  buildCustomerQueue,
} from '../constants.js';
import { vibrate } from '../haptics.js';
import {
  playButtonAndDrop,
  playCanOpen,
  playCoinInsert,
  playRainbowAppear,
  playRainbowFinale,
  playWeatherSuccess,
  playWrongReaction,
  unlockAudio,
} from '../sound.js';
import { useTimers } from './useTimers.js';

export const initialState = {
  phase: PHASE.START,
  customers: ANIMALS.slice(0, 4),
  customerIndex: 0,
  droppedWeatherId: null, // 取り出し口に落ちている缶の種類 ('sunny' | 'cloudy' | 'rainy' | 'snowy' | 'rainbow')
  activeSkyWeather: null, // お空に発動中のお天気エフェクト
  wrongWeatherId: null, // 間違えて開けたお天気の種類（リアクション表示用）
};

export function otenkiReducer(state, action) {
  switch (action.type) {
    case 'START':
      return {
        ...initialState,
        phase: PHASE.INSERT_COIN,
        customers: action.customers,
        customerIndex: 0,
      };

    case 'INSERT_COIN':
      if (state.phase !== PHASE.INSERT_COIN) return state;
      return {
        ...state,
        phase: PHASE.SELECT_WEATHER,
      };

    case 'PRESS_WEATHER':
      if (state.phase !== PHASE.SELECT_WEATHER) return state;
      if (!WEATHERS[action.weatherId] || action.weatherId === 'rainbow') return state;
      return {
        ...state,
        phase: PHASE.CAN_DROPPED,
        droppedWeatherId: action.weatherId,
      };

    case 'OPEN_CAN': {
      if (state.phase !== PHASE.CAN_DROPPED || !state.droppedWeatherId) return state;
      const currentCustomer = state.customers[state.customerIndex];
      const chosen = state.droppedWeatherId;

      if (chosen === currentCustomer.answer) {
        return {
          ...state,
          phase: PHASE.CELEBRATING,
          droppedWeatherId: null,
          activeSkyWeather: chosen,
          wrongWeatherId: null,
        };
      }

      return {
        ...state,
        phase: PHASE.WRONG_REACTION,
        droppedWeatherId: null,
        activeSkyWeather: chosen,
        wrongWeatherId: chosen,
      };
    }

    case 'RECOVER_FROM_WRONG':
      if (state.phase !== PHASE.WRONG_REACTION) return state;
      // コインを入れ直さずにすぐ別のボタンを押せるように SELECT_WEATHER に戻す
      return {
        ...state,
        phase: PHASE.SELECT_WEATHER,
        activeSkyWeather: null,
        wrongWeatherId: null,
      };

    case 'NEXT_CUSTOMER': {
      if (state.phase !== PHASE.CELEBRATING) return state;
      const nextIdx = state.customerIndex + 1;
      if (nextIdx >= state.customers.length) {
        return {
          ...state,
          phase: PHASE.RAINBOW_READY,
          activeSkyWeather: null,
        };
      }
      return {
        ...state,
        phase: PHASE.INSERT_COIN,
        customerIndex: nextIdx,
        activeSkyWeather: null,
      };
    }

    case 'PRESS_RAINBOW':
      if (state.phase !== PHASE.RAINBOW_READY) return state;
      return {
        ...state,
        phase: PHASE.RAINBOW_DROPPED,
        droppedWeatherId: 'rainbow',
      };

    case 'OPEN_RAINBOW_CAN':
      if (state.phase !== PHASE.RAINBOW_DROPPED) return state;
      return {
        ...state,
        phase: PHASE.FINISHED,
        droppedWeatherId: null,
        activeSkyWeather: 'rainbow',
      };

    default:
      return state;
  }
}

/** 「おてんき じどうはんばいき」全体の進行・効果音・タイマーを管理するフック */
export function useOtenkiGame() {
  const [state, dispatch] = useReducer(otenkiReducer, initialState);
  const [muted, setMuted] = useState(false);
  const timers = useTimers();

  const stateRef = useRef(state);
  const mutedRef = useRef(muted);
  const celebrateAtRef = useRef(0);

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
    dispatch({ type: 'START', customers: buildCustomerQueue() });
  }, [timers]);

  const insertCoin = useCallback(() => {
    if (stateRef.current.phase !== PHASE.INSERT_COIN) return;
    unlockAudio();
    vibrate(VIBRATION.COIN);
    playCoinInsert(mutedRef.current);
    dispatch({ type: 'INSERT_COIN' });
  }, []);

  const pressWeatherButton = useCallback((weatherId) => {
    if (stateRef.current.phase !== PHASE.SELECT_WEATHER) return;
    unlockAudio();
    vibrate(VIBRATION.DROP);
    playButtonAndDrop(mutedRef.current);
    dispatch({ type: 'PRESS_WEATHER', weatherId });
  }, []);

  const advanceAfterCelebrate = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== PHASE.CELEBRATING) return;
    timers.clear('nextCustomer');
    const isLastCustomer = s.customerIndex + 1 >= s.customers.length;
    if (isLastCustomer) {
      playRainbowAppear(mutedRef.current);
    }
    dispatch({ type: 'NEXT_CUSTOMER' });
  }, [timers]);

  const openDroppedCan = useCallback(() => {
    const s = stateRef.current;
    unlockAudio();

    if (s.phase === PHASE.RAINBOW_DROPPED) {
      vibrate(VIBRATION.FINALE);
      playCanOpen(mutedRef.current);
      playRainbowFinale(mutedRef.current);
      dispatch({ type: 'OPEN_RAINBOW_CAN' });
      return;
    }

    if (s.phase !== PHASE.CAN_DROPPED || !s.droppedWeatherId) return;
    const customer = s.customers[s.customerIndex];
    const isCorrect = s.droppedWeatherId === customer.answer;

    playCanOpen(mutedRef.current);

    if (isCorrect) {
      celebrateAtRef.current = Date.now();
      vibrate(VIBRATION.SUCCESS);
      playWeatherSuccess(mutedRef.current);
      dispatch({ type: 'OPEN_CAN' });
      timers.set('nextCustomer', advanceAfterCelebrate, TIMING.CELEBRATE_MS);
    } else {
      const wrongType = WEATHERS[s.droppedWeatherId]?.wrongType ?? 'puzzled';
      vibrate(VIBRATION.WRONG);
      playWrongReaction(wrongType, mutedRef.current);
      dispatch({ type: 'OPEN_CAN' });
      timers.set(
        'recoverWrong',
        () => dispatch({ type: 'RECOVER_FROM_WRONG' }),
        TIMING.WRONG_REACTION_MS,
      );
    }
  }, [timers, advanceAfterCelebrate]);

  const skipCelebrate = useCallback(() => {
    if (stateRef.current.phase !== PHASE.CELEBRATING) return;
    if (Date.now() - celebrateAtRef.current < TIMING.CELEBRATE_SKIP_DELAY_MS) return;
    advanceAfterCelebrate();
  }, [advanceAfterCelebrate]);

  const pressRainbowButton = useCallback(() => {
    if (stateRef.current.phase !== PHASE.RAINBOW_READY) return;
    unlockAudio();
    vibrate(VIBRATION.DROP);
    playButtonAndDrop(mutedRef.current);
    dispatch({ type: 'PRESS_RAINBOW' });
  }, []);

  return {
    state,
    currentCustomer: state.customers[state.customerIndex],
    muted,
    toggleMute,
    start,
    insertCoin,
    pressWeatherButton,
    openDroppedCan,
    skipCelebrate,
    pressRainbowButton,
  };
}
