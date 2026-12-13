import { describe, expect, it } from 'vitest'
import { gradeLabel, pickQuestions, scoreAnswers, shuffled } from './quiz'
import { CATEGORIES } from './questions'

describe('shuffled', () => {
  it('keeps every element exactly once and does not mutate the input', () => {
    const input = [1, 2, 3, 4, 5]
    const out = shuffled(input)
    expect([...out].sort()).toEqual(input)
    expect(input).toEqual([1, 2, 3, 4, 5])
  })

  it('is deterministic for a given random source', () => {
    const seeded = () => {
      let state = 42
      return () => (state = (state * 1103515245 + 12345) % 2 ** 31) / 2 ** 31
    }
    expect(shuffled(['a', 'b', 'c', 'd', 'e'], seeded())).toEqual(
      shuffled(['a', 'b', 'c', 'd', 'e'], seeded()),
    )
  })
})

describe('pickQuestions', () => {
  const pool = CATEGORIES[0].questions

  it('never asks the same question twice in one run', () => {
    for (let run = 0; run < 50; run++) {
      const picked = pickQuestions(pool, 5)
      expect(new Set(picked.map((q) => q.question)).size).toBe(picked.length)
    }
  })

  it('clamps the count to the pool size', () => {
    expect(pickQuestions(pool, 99)).toHaveLength(pool.length)
    expect(pickQuestions(pool, 0)).toHaveLength(0)
  })
})

describe('scoreAnswers', () => {
  const qs = CATEGORIES[0].questions.slice(0, 4)

  it('counts correct answers; timeouts (null) are wrong', () => {
    const answers = [qs[0].correct, null, qs[2].correct, (qs[3].correct + 1) % 4]
    expect(scoreAnswers(qs, answers)).toEqual({ correct: 2, total: 4, percent: 50 })
  })

  it('handles an empty quiz without dividing by zero', () => {
    expect(scoreAnswers([], [])).toEqual({ correct: 0, total: 0, percent: 0 })
  })
})

describe('gradeLabel', () => {
  it('matches the result-screen thresholds', () => {
    expect(gradeLabel(100)).toBe('Excellent!')
    expect(gradeLabel(80)).toBe('Excellent!')
    expect(gradeLabel(79)).toBe('Good Job!')
    expect(gradeLabel(50)).toBe('Good Job!')
    expect(gradeLabel(49)).toBe('Keep Practicing!')
  })
})

describe('question bank', () => {
  it('every question is well-formed', () => {
    for (const cat of CATEGORIES) {
      expect(cat.questions.length).toBeGreaterThan(0)
      const seen = new Set<string>()
      for (const q of cat.questions) {
        expect(q.question.trim()).not.toBe('')
        expect(seen.has(q.question)).toBe(false)
        seen.add(q.question)
        expect(q.options).toHaveLength(4)
        expect(new Set(q.options).size).toBe(4)
        expect(q.correct).toBeGreaterThanOrEqual(0)
        expect(q.correct).toBeLessThan(q.options.length)
        expect(q.explanation.trim()).not.toBe('')
      }
    }
  })
})
