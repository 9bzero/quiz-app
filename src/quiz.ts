import type { Question } from './questions'

/**
 * Fisher-Yates shuffle. The obvious `sort(() => Math.random() - 0.5)` is
 * biased — some orderings come up far more often than others — so it is
 * worth doing properly even for five questions.
 * `random` is injectable so tests can be deterministic.
 */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function pickQuestions(
  pool: readonly Question[],
  count: number,
  random: () => number = Math.random,
): Question[] {
  return shuffled(pool, random).slice(0, Math.max(0, Math.min(count, pool.length)))
}

export interface Score {
  correct: number
  total: number
  /** 0-100, rounded; 0 when there are no questions */
  percent: number
}

/** Unanswered questions (null, e.g. the timer ran out) count as wrong. */
export function scoreAnswers(questions: readonly Question[], answers: readonly (number | null)[]): Score {
  const correct = questions.filter((q, i) => answers[i] === q.correct).length
  const total = questions.length
  return { correct, total, percent: total === 0 ? 0 : Math.round((correct / total) * 100) }
}

export function gradeLabel(percent: number): string {
  if (percent >= 80) return 'Excellent!'
  if (percent >= 50) return 'Good Job!'
  return 'Keep Practicing!'
}
