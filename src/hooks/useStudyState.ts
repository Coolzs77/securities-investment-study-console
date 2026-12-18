import { useState, useEffect, useCallback } from 'react';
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
  examHistory: [],
};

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      syncService.triggerAutoSync(state);
      syncService.broadcastLocalChange(state);
    } catch (e) {
      console.error('Failed to persist study state:', e);
    }
  }, [state]);

  useEffect(() => {
    syncService.registerExternalUpdateHandler((incoming) => {
      setState((prev) => ({
        ...prev,
        ...incoming,
      }));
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

  const addExamRecord = useCallback((record: ExamRecord) => {
    setState((prev) => ({
      ...prev,
      examHistory: [record, ...prev.examHistory],
    }));
  }, []);

  const importState = useCallback((newState: UserMasteryState) => {
    setState(normalizeState(newState));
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
    addExamRecord,
    importState,
    resetAllProgress,
  };
}
