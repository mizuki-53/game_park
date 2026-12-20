import { useCallback, useLayoutEffect, useReducer, useRef, useState } from 'react';
import {
  CHANTS,
  CROPS,
  FIRST_HELPER_ID,
  HELPERS,
  HELPER_MAP,
  PHASE,
  TIMING,
  VIBRATION,
  getPullsNeeded,
  pickCrop,
  pickHelperChoices,
} from '../constants.js';
import { vibrate } from '../haptics.js';
import {
  playChargeReady,
  playClimaxPull,
  playClimaxReady,
  playFanfare,
  playJoin,
  playPop,
  playPull,
  playSlip,
  unlockAudio,
} from '../sound.js';
import { useTimers } from './useTimers.js';

export const initialState = {
  phase: PHASE.START,
  round: 0,
  lineup: [FIRST_HELPER_ID], // 選んだ順番そのままの仲間 ID 配列
  helpersCount: 1,
  choices: [], // CALLING 中に提示する最大3人の候補配列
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
        lineup: [FIRST_HELPER_ID],
        helpersCount: 1,
        choices: [],
        pullCount: 0,
        pullTick: 0,
        crop: action.crop,
        lastChant: '',
      };

    case 'PULL': {
      if (state.phase !== PHASE.PULLING) return state;
      const pullsNeeded = getPullsNeeded(state.lineup.length);
      const nextPull = state.pullCount + 1;
      const nextTick = state.pullTick + 1;
      const lastChant = CHANTS[(nextTick - 1) % CHANTS.length];

      if (nextPull >= pullsNeeded) {
        if (state.lineup.length < HELPERS.length) {
          // 最後のひっぱりを離した直後はまず「ぼよん…ぬけないなぁ」の戻りを見せてからカードを出す
          return {
            ...state,
            phase: PHASE.SLIPPING,
            choices: [],
            pullCount: 0,
            pullTick: nextTick,
            lastChant: 'ぬけないなぁ…',
          };
        }
        return {
          ...state,
          phase: PHASE.POPPED,
          choices: [],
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

    case 'SHOW_CHOICES': {
      if (state.phase !== PHASE.SLIPPING) return state;
      const choices = action.choices ?? pickHelperChoices(state.lineup);
      return {
        ...state,
        phase: PHASE.CALLING,
        choices,
      };
    }

    case 'CALL_HELPER': {
      if (state.phase !== PHASE.CALLING) return state;
      if (state.lineup.length >= HELPERS.length) return state;

      const requestedId = action.helperId ?? state.choices[0]?.id;
      if (!requestedId || state.lineup.includes(requestedId) || !HELPER_MAP[requestedId]) {
        return state;
      }
      if (state.choices.length > 0 && !state.choices.some((c) => c.id === requestedId)) {
        return state;
      }

      const joined = HELPER_MAP[requestedId];
      const nextLineup = [...state.lineup, requestedId];
      return {
        ...state,
        phase: PHASE.JOINING,
        lineup: nextLineup,
        helpersCount: nextLineup.length,
        choices: [],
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

  /** ドラッグ中に1回分の強さ（緑リング）に達した瞬間の手ごたえフィードバック */
  const chargeReady = useCallback(() => {
    if (stateRef.current.phase !== PHASE.PULLING) return;
    unlockAudio();
    vibrate(VIBRATION.CHARGE);
    playChargeReady(mutedRef.current);
  }, []);

  /** 指を離した後に確定する1回分のひっぱり判定 */
  const pull = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== PHASE.PULLING) return false;

    const now = Date.now();
    if (now - lastPullAtRef.current < TIMING.PULL_COOLDOWN_MS) return false;
    lastPullAtRef.current = now;

    unlockAudio();
    const count = s.lineup.length;
    const pullsNeeded = getPullsNeeded(count);
    const nextPull = s.pullCount + 1;
    const isFinalStep = count === HELPERS.length;
    const isEndOfStep = nextPull >= pullsNeeded;
    const isFinalPop = isEndOfStep && isFinalStep;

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
      const choices = pickHelperChoices(s.lineup);
      timers.set(
        'showChoices',
        () => dispatch({ type: 'SHOW_CHOICES', choices }),
        TIMING.SLIP_TO_CALL_MS,
      );
    } else if (isFinalStep) {
      vibrate(VIBRATION.CLIMAX_READY);
      playClimaxPull(mutedRef.current);
    } else {
      vibrate(VIBRATION.PULL);
      playPull(nextPull / pullsNeeded, mutedRef.current);
    }
    return true;
  }, [timers]);

  const callHelper = useCallback(
    (helperId) => {
      const s = stateRef.current;
      if (s.phase !== PHASE.CALLING || s.lineup.length >= HELPERS.length) return;
      if (!helperId || s.lineup.includes(helperId)) return;

      unlockAudio();
      const helperIndexInMaster = HELPERS.findIndex((h) => h.id === helperId);
      const willBeFullTeam = s.lineup.length + 1 === HELPERS.length;

      vibrate(VIBRATION.JOIN);
      playJoin(Math.max(1, helperIndexInMaster), mutedRef.current);
      dispatch({ type: 'CALL_HELPER', helperId });

      timers.set(
        'joinFinish',
        () => {
          if (willBeFullTeam) {
            vibrate(VIBRATION.CLIMAX_READY);
            playClimaxReady(mutedRef.current);
          }
          dispatch({ type: 'FINISH_JOIN' });
        },
        TIMING.JOIN_MS,
      );
    },
    [timers],
  );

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
    chargeReady,
    pull,
    callHelper,
    skipPop,
  };
}
