import { useState, useEffect, useCallback, useRef } from 'react';
import { UserMasteryState, ExamRecord } from '../data/types';
import { syncService } from '../services/syncService';

const STORAGE_KEY = 'sec_inv_study_state_v2';
const LEGACY_STORAGE_KEY = 'sec_inv_study_state_v1';

const defaultState: UserMasteryState = {
  memorized: [],
  starred: [],
  homeworkCompleted: [],
  choiceMemorized: [],
  choiceStarred: [],
  tfMemorized: [],
  tfStarred: [],
  shortMemorized: [],
  shortStarred: [],
  calcMemorized: [],
  calcStarred: [],
  compMemorized: [],
  compStarred: [],
  practiceChoiceAnswers: {},
  practiceChoiceWrongCounts: {},
  practiceTfAnswers: {},
  practiceTfWrongCounts: {},
  practiceAttempted: {
    choice: [],
    tf: [],
    short: [],
    calc: [],
    comp: [],
  },
  examHistory: [],
};

function normalizeAttempted(
  raw: UserMasteryState['practiceAttempted'] | undefined
): NonNullable<UserMasteryState['practiceAttempted']> {
  return {
    choice: Array.isArray(raw?.choice) ? raw!.choice : [],
    tf: Array.isArray(raw?.tf) ? raw!.tf : [],
    short: Array.isArray(raw?.short) ? raw!.short : [],
    calc: Array.isArray(raw?.calc) ? raw!.calc : [],
    comp: Array.isArray(raw?.comp) ? raw!.comp : [],
  };
}

function normalizeChoiceAnswers(
  raw: UserMasteryState['practiceChoiceAnswers'] | undefined
): Record<number, 'A' | 'B' | 'C' | 'D'> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<number, 'A' | 'B' | 'C' | 'D'> = {};
  for (const [k, v] of Object.entries(raw)) {
    const id = Number(k);
    if (Number.isFinite(id) && (v === 'A' || v === 'B' || v === 'C' || v === 'D')) {
      result[id] = v;
    }
  }
  return result;
}

function normalizeTfAnswers(
  raw: UserMasteryState['practiceTfAnswers'] | undefined
): Record<number, boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<number, boolean> = {};
  for (const [k, v] of Object.entries(raw)) {
    const id = Number(k);
    if (Number.isFinite(id) && typeof v === 'boolean') {
      result[id] = v;
    }
  }
  return result;
}

function normalizeWrongCounts(
  raw: Record<number, number> | undefined
): Record<number, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<number, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    const id = Number(k);
    const count = Number(v);
    if (Number.isFinite(id) && Number.isFinite(count) && count > 0) {
      result[id] = Math.floor(count);
    }
  }
  return result;
}

function normalizeState(parsed: Partial<UserMasteryState> | null | undefined): UserMasteryState {
  if (!parsed) return defaultState;
  return {
    memorized: Array.isArray(parsed.memorized) ? parsed.memorized : [],
    starred: Array.isArray(parsed.starred) ? parsed.starred : [],
    homeworkCompleted: Array.isArray(parsed.homeworkCompleted) ? parsed.homeworkCompleted : [],
    choiceMemorized: Array.isArray(parsed.choiceMemorized) ? parsed.choiceMemorized : [],
    choiceStarred: Array.isArray(parsed.choiceStarred) ? parsed.choiceStarred : [],
    tfMemorized: Array.isArray(parsed.tfMemorized) ? parsed.tfMemorized : [],
    tfStarred: Array.isArray(parsed.tfStarred) ? parsed.tfStarred : [],
    shortMemorized: Array.isArray(parsed.shortMemorized) ? parsed.shortMemorized : [],
    shortStarred: Array.isArray(parsed.shortStarred) ? parsed.shortStarred : [],
    calcMemorized: Array.isArray(parsed.calcMemorized) ? parsed.calcMemorized : [],
    calcStarred: Array.isArray(parsed.calcStarred) ? parsed.calcStarred : [],
    compMemorized: Array.isArray(parsed.compMemorized) ? parsed.compMemorized : [],
    compStarred: Array.isArray(parsed.compStarred) ? parsed.compStarred : [],
    practiceChoiceAnswers: normalizeChoiceAnswers(parsed.practiceChoiceAnswers),
    practiceChoiceWrongCounts: normalizeWrongCounts(parsed.practiceChoiceWrongCounts),
    practiceTfAnswers: normalizeTfAnswers(parsed.practiceTfAnswers),
    practiceTfWrongCounts: normalizeWrongCounts(parsed.practiceTfWrongCounts),
    practiceAttempted: normalizeAttempted(parsed.practiceAttempted),
    examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
  };
}

export function useStudyState() {
  const [state, setState] = useState<UserMasteryState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return normalizeState(JSON.parse(stored));
      }
      // Migrate core recitation & homework progress from v1 if present
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        return normalizeState({
          memorized: parsedLegacy?.memorized,
          starred: parsedLegacy?.starred,
          homeworkCompleted: parsedLegacy?.homeworkCompleted,
          choiceMemorized: parsedLegacy?.choiceMemorized,
          choiceStarred: parsedLegacy?.choiceStarred,
          shortMemorized: parsedLegacy?.shortMemorized,
          shortStarred: parsedLegacy?.shortStarred,
        });
      }
    } catch (e) {
      console.error('Failed to load study state:', e);
    }
    return defaultState;
  });

  const didMountRef = useRef(false);

  // Save to localStorage & trigger sync on user-driven changes only (never overwrite cloud on mount)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (!didMountRef.current) {
        didMountRef.current = true;
        syncService.markSyncedDigest(state);
        return;
      }
      syncService.triggerAutoSync(state);
      syncService.broadcastLocalChange(state);
    } catch (e) {
      console.error('Failed to persist study state:', e);
    }
  }, [state]);

  useEffect(() => {
    syncService.registerExternalUpdateHandler((incoming) => {
      setState((prev) => {
        const merged = normalizeState({ ...prev, ...incoming });
        syncService.markSyncedDigest(merged);
        return merged;
      });
    });
  }, []);

  const toggleMemorized = useCallback((id: number) => {
    setState((prev) => {
      const isMem = prev.memorized.includes(id);
      return {
        ...prev,
        memorized: isMem ? prev.memorized.filter((item) => item !== id) : [...prev.memorized, id],
      };
    });
  }, []);

  const toggleStarred = useCallback((id: number) => {
    setState((prev) => {
      const isStar = prev.starred.includes(id);
      return {
        ...prev,
        starred: isStar ? prev.starred.filter((item) => item !== id) : [...prev.starred, id],
      };
    });
  }, []);

  const toggleHomeworkCompleted = useCallback((id: number) => {
    setState((prev) => {
      const isDone = prev.homeworkCompleted.includes(id);
      return {
        ...prev,
        homeworkCompleted: isDone
          ? prev.homeworkCompleted.filter((item) => item !== id)
          : [...prev.homeworkCompleted, id],
      };
    });
  }, []);

  const toggleIdInField = useCallback(
    (
      field:
        | 'choiceMemorized'
        | 'choiceStarred'
        | 'tfMemorized'
        | 'tfStarred'
        | 'shortMemorized'
        | 'shortStarred'
        | 'calcMemorized'
        | 'calcStarred'
        | 'compMemorized'
        | 'compStarred',
      id: number
    ) => {
      setState((prev) => {
        const list = Array.isArray(prev[field]) ? (prev[field] as number[]) : [];
        const exists = list.includes(id);
        return {
          ...prev,
          [field]: exists ? list.filter((item) => item !== id) : [...list, id],
        };
      });
    },
    []
  );

  const toggleChoiceMemorized = useCallback((id: number) => toggleIdInField('choiceMemorized', id), [toggleIdInField]);
  const toggleChoiceStarred = useCallback((id: number) => toggleIdInField('choiceStarred', id), [toggleIdInField]);
  const toggleTfMemorized = useCallback((id: number) => toggleIdInField('tfMemorized', id), [toggleIdInField]);
  const toggleTfStarred = useCallback((id: number) => toggleIdInField('tfStarred', id), [toggleIdInField]);
  const toggleShortMemorized = useCallback((id: number) => toggleIdInField('shortMemorized', id), [toggleIdInField]);
  const toggleShortStarred = useCallback((id: number) => toggleIdInField('shortStarred', id), [toggleIdInField]);
  const toggleCalcMemorized = useCallback((id: number) => toggleIdInField('calcMemorized', id), [toggleIdInField]);
  const toggleCalcStarred = useCallback((id: number) => toggleIdInField('calcStarred', id), [toggleIdInField]);
  const toggleCompMemorized = useCallback((id: number) => toggleIdInField('compMemorized', id), [toggleIdInField]);
  const toggleCompStarred = useCallback((id: number) => toggleIdInField('compStarred', id), [toggleIdInField]);

  const setChoiceAnswer = useCallback((id: number, option: 'A' | 'B' | 'C' | 'D', isCorrect: boolean) => {
    setState((prev) => {
      const prevAnswers = prev.practiceChoiceAnswers || {};
      const prevCounts = prev.practiceChoiceWrongCounts || {};
      const prevAttempted = normalizeAttempted(prev.practiceAttempted);
      const prevChoiceAttempted = prevAttempted.choice || [];
      const prevChoiceMem = Array.isArray(prev.choiceMemorized) ? prev.choiceMemorized : [];
      const shouldIncrementWrong = !isCorrect && prevAnswers[id] !== option;

      return {
        ...prev,
        practiceChoiceAnswers: {
          ...prevAnswers,
          [id]: option,
        },
        practiceChoiceWrongCounts: shouldIncrementWrong
          ? {
              ...prevCounts,
              [id]: (prevCounts[id] || 0) + 1,
            }
          : prevCounts,
        practiceAttempted: {
          ...prevAttempted,
          choice: prevChoiceAttempted.includes(id) ? prevChoiceAttempted : [...prevChoiceAttempted, id],
        },
        choiceMemorized:
          isCorrect && !prevChoiceMem.includes(id) ? [...prevChoiceMem, id] : prevChoiceMem,
      };
    });
  }, []);

  const clearChoiceAnswer = useCallback((id: number) => {
    setState((prev) => {
      const nextAnswers = { ...(prev.practiceChoiceAnswers || {}) };
      delete nextAnswers[id];
      return {
        ...prev,
        practiceChoiceAnswers: nextAnswers,
      };
    });
  }, []);

  const clearAllChoiceAnswers = useCallback(() => {
    setState((prev) => ({
      ...prev,
      practiceChoiceAnswers: {},
    }));
  }, []);

  const setTfAnswer = useCallback((id: number, answer: boolean, isCorrect: boolean) => {
    setState((prev) => {
      const prevAnswers = prev.practiceTfAnswers || {};
      const prevCounts = prev.practiceTfWrongCounts || {};
      const prevAttempted = normalizeAttempted(prev.practiceAttempted);
      const prevTfAttempted = prevAttempted.tf || [];
      const prevTfMem = Array.isArray(prev.tfMemorized) ? prev.tfMemorized : [];
      const shouldIncrementWrong = !isCorrect && prevAnswers[id] !== answer;

      return {
        ...prev,
        practiceTfAnswers: {
          ...prevAnswers,
          [id]: answer,
        },
        practiceTfWrongCounts: shouldIncrementWrong
          ? {
              ...prevCounts,
              [id]: (prevCounts[id] || 0) + 1,
            }
          : prevCounts,
        practiceAttempted: {
          ...prevAttempted,
          tf: prevTfAttempted.includes(id) ? prevTfAttempted : [...prevTfAttempted, id],
        },
        tfMemorized:
          isCorrect && !prevTfMem.includes(id) ? [...prevTfMem, id] : prevTfMem,
      };
    });
  }, []);

  const clearTfAnswer = useCallback((id: number) => {
    setState((prev) => {
      const nextAnswers = { ...(prev.practiceTfAnswers || {}) };
      delete nextAnswers[id];
      return {
        ...prev,
        practiceTfAnswers: nextAnswers,
      };
    });
  }, []);

  const clearAllTfAnswers = useCallback(() => {
    setState((prev) => ({
      ...prev,
      practiceTfAnswers: {},
    }));
  }, []);

  const markPracticeAttempted = useCallback(
    (tab: 'choice' | 'tf' | 'short' | 'calc' | 'comp', id: number) => {
      setState((prev) => {
        const prevAttempted = normalizeAttempted(prev.practiceAttempted);
        const list = prevAttempted[tab] || [];
        if (list.includes(id)) return prev;
        return {
          ...prev,
          practiceAttempted: {
            ...prevAttempted,
            [tab]: [...list, id],
          },
        };
      });
    },
    []
  );

  const addExamRecord = useCallback((record: ExamRecord) => {
    setState((prev) => ({
      ...prev,
      examHistory: [record, ...prev.examHistory],
    }));
  }, []);

  const importState = useCallback((newState: UserMasteryState) => {
    const normalized = normalizeState(newState);
    syncService.markSyncedDigest(normalized);
    setState(normalized);
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(defaultState);
  }, []);

  return {
    state,
    toggleMemorized,
    toggleStarred,
    toggleHomeworkCompleted,
    toggleChoiceMemorized,
    toggleChoiceStarred,
    toggleTfMemorized,
    toggleTfStarred,
    toggleShortMemorized,
    toggleShortStarred,
    toggleCalcMemorized,
    toggleCalcStarred,
    toggleCompMemorized,
    toggleCompStarred,
    setChoiceAnswer,
    clearChoiceAnswer,
    clearAllChoiceAnswers,
    setTfAnswer,
    clearTfAnswer,
    clearAllTfAnswers,
    markPracticeAttempted,
    addExamRecord,
    importState,
    resetAllProgress,
  };
}
