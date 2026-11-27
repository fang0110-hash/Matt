import { useCallback, useEffect, useMemo, useState } from 'react';
import { ERROR_TYPE_METADATA, UNIT_ORDER } from '../engine/divisionEngine';
import {
  AttemptRecord,
  DivisionQuestion,
  DivisionUnit,
  ErrorType,
  GradingResult,
  MistakeRecord,
} from '../types/math';

const STORAGE_KEY_ATTEMPTS = 'g3_division_lab_attempts_v1';
const STORAGE_KEY_MISTAKES = 'g3_division_lab_mistakes_v1';

export interface UnitStat {
  unit: DivisionUnit;
  total: number;
  correct: number;
  accuracy: number;
}

export interface ErrorFrequency {
  errorType: ErrorType;
  count: number;
  activeMistakeCount: number;
  meta: (typeof ERROR_TYPE_METADATA)[ErrorType];
}

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useStudentProgress() {
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() =>
    safeLoad<AttemptRecord[]>(STORAGE_KEY_ATTEMPTS, [])
  );
  const [mistakes, setMistakes] = useState<MistakeRecord[]>(() =>
    safeLoad<MistakeRecord[]>(STORAGE_KEY_MISTAKES, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_ATTEMPTS, JSON.stringify(attempts));
    } catch {
      // Ignore quota errors
    }
  }, [attempts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_MISTAKES, JSON.stringify(mistakes));
    } catch {
      // Ignore quota errors
    }
  }, [mistakes]);

  const recordAttempt = useCallback(
    (question: DivisionQuestion, result: GradingResult) => {
      const now = Date.now();
      const attempt: AttemptRecord = {
        id: `att-${now}-${Math.random().toString(36).slice(2, 7)}`,
        questionId: question.id,
        unit: question.unit,
        difficulty: question.difficulty,
        dividend: question.dividend,
        divisor: question.divisor,
        isCorrect: result.isCorrect,
        errorType: result.errorType,
        timestamp: now,
      };
      setAttempts((prev) => [attempt, ...prev].slice(0, 400));

      if (!result.isCorrect && result.errorType) {
        const errType = result.errorType;
        setMistakes((prev) => {
          const existingIdx = prev.findIndex(
            (m) =>
              m.question.dividend === question.dividend &&
              m.question.divisor === question.divisor &&
              m.question.answerMode === question.answerMode &&
              (m.question.prompt ?? '') === (question.prompt ?? '')
          );

          if (existingIdx >= 0) {
            const existing = prev[existingIdx];
            const updated: MistakeRecord = {
              ...existing,
              question,
              userDisplay: result.userDisplay,
              correctDisplay: result.correctDisplay,
              errorType: errType,
              diagnosisDetail: result.diagnosisDetail,
              wrongCount: existing.wrongCount + 1,
              lastWrongAt: now,
              mastered: false,
            };
            const copy = [...prev];
            copy.splice(existingIdx, 1);
            return [updated, ...copy];
          }

          const newMistake: MistakeRecord = {
            id: `err-${now}-${Math.random().toString(36).slice(2, 7)}`,
            question,
            userDisplay: result.userDisplay,
            correctDisplay: result.correctDisplay,
            errorType: errType,
            diagnosisDetail: result.diagnosisDetail,
            wrongCount: 1,
            lastWrongAt: now,
            mastered: false,
          };
          return [newMistake, ...prev];
        });
      }
    },
    []
  );

  const markMistakeMastered = useCallback((mistakeId: string) => {
    setMistakes((prev) =>
      prev.map((m) =>
        m.id === mistakeId
          ? { ...m, mastered: true, masteredAt: Date.now() }
          : m
      )
    );
  }, []);

  const removeMistake = useCallback((mistakeId: string) => {
    setMistakes((prev) => prev.filter((m) => m.id !== mistakeId));
  }, []);

  const clearAllProgress = useCallback(() => {
    setAttempts([]);
    setMistakes([]);
  }, []);

  const summary = useMemo(() => {
    const totalAttempts = attempts.length;
    const totalCorrect = attempts.filter((a) => a.isCorrect).length;
    const accuracy =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    const activeMistakes = mistakes.filter((m) => !m.mastered).length;
    const masteredMistakes = mistakes.filter((m) => m.mastered).length;

    const unitStats: UnitStat[] = UNIT_ORDER.map((unit) => {
      const unitAttempts = attempts.filter((a) => a.unit === unit);
      const unitCorrect = unitAttempts.filter((a) => a.isCorrect).length;
      return {
        unit,
        total: unitAttempts.length,
        correct: unitCorrect,
        accuracy:
          unitAttempts.length > 0
            ? Math.round((unitCorrect / unitAttempts.length) * 100)
            : 0,
      };
    });

    // Aggregate error counts across attempts + active mistakes
    const errorCounts = new Map<ErrorType, { total: number; active: number }>();
    for (const a of attempts) {
      if (!a.isCorrect && a.errorType) {
        const cur = errorCounts.get(a.errorType) ?? { total: 0, active: 0 };
        cur.total += 1;
        errorCounts.set(a.errorType, cur);
      }
    }
    for (const m of mistakes) {
      const cur = errorCounts.get(m.errorType) ?? { total: 0, active: 0 };
      if (!m.mastered) {
        cur.active += 1;
      }
      if (cur.total === 0) {
        cur.total = m.wrongCount;
      }
      errorCounts.set(m.errorType, cur);
    }

    const rankedErrors: ErrorFrequency[] = Array.from(errorCounts.entries())
      .map(([errorType, counts]) => ({
        errorType,
        count: counts.total,
        activeMistakeCount: counts.active,
        meta: ERROR_TYPE_METADATA[errorType],
      }))
      .sort((a, b) => b.activeMistakeCount - a.activeMistakeCount || b.count - a.count);

    const weakestUnits = unitStats
      .filter((u) => u.total > 0 && u.accuracy < 80)
      .sort((a, b) => a.accuracy - b.accuracy);

    return {
      totalAttempts,
      totalCorrect,
      accuracy,
      activeMistakes,
      masteredMistakes,
      unitStats,
      rankedErrors,
      weakestUnits,
    };
  }, [attempts, mistakes]);

  return {
    attempts,
    mistakes,
    summary,
    recordAttempt,
    markMistakeMastered,
    removeMistake,
    clearAllProgress,
  };
}
