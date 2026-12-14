import { describe, expect, it } from 'vitest'
import {
  answerIndexForKey,
  ariaKeyShortcuts,
  isTypingTarget,
  quizKeyAction,
  resultAnnouncement,
  shortcutLabel,
  timeLeftAnnouncement,
} from './accessibility'

describe('answerIndexForKey', () => {
  it('maps 1-4 and A-D (either case) to option indexes', () => {
    expect(['1', '2', '3', '4'].map((k) => answerIndexForKey(k, 4))).toEqual([0, 1, 2, 3])
    expect(['a', 'B', 'c', 'D'].map((k) => answerIndexForKey(k, 4))).toEqual([0, 1, 2, 3])
  })

  it('rejects keys beyond the options on screen and unrelated keys', () => {
    expect(answerIndexForKey('5', 4)).toBeNull()
    expect(answerIndexForKey('e', 4)).toBeNull()
    expect(answerIndexForKey('0', 4)).toBeNull()
    expect(answerIndexForKey('Enter', 4)).toBeNull()
    expect(answerIndexForKey(' ', 4)).toBeNull()
    expect(answerIndexForKey('', 4)).toBeNull()
  })
})

describe('shortcut labels', () => {
  it('shows both shortcuts next to each option', () => {
    expect([0, 1, 2, 3].map(shortcutLabel)).toEqual(['1 / A', '2 / B', '3 / C', '4 / D'])
    expect(ariaKeyShortcuts(2)).toBe('3 c')
  })
})

describe('isTypingTarget', () => {
  it('detects inputs, textareas, selects and contenteditable', () => {
    expect(isTypingTarget({ tagName: 'INPUT' })).toBe(true)
    expect(isTypingTarget({ tagName: 'textarea' })).toBe(true)
    expect(isTypingTarget({ tagName: 'SELECT' })).toBe(true)
    expect(isTypingTarget({ tagName: 'DIV', isContentEditable: true })).toBe(true)
    expect(isTypingTarget({ tagName: 'SPAN', closest: () => ({}) })).toBe(true)
  })

  it('does not flag buttons, body or missing targets', () => {
    expect(isTypingTarget({ tagName: 'BUTTON', closest: () => null })).toBe(false)
    expect(isTypingTarget({ tagName: 'BODY' })).toBe(false)
    expect(isTypingTarget(null)).toBe(false)
    expect(isTypingTarget(undefined)).toBe(false)
  })
})

describe('quizKeyAction', () => {
  const answering = { showExplanation: false, optionCount: 4 }
  const explaining = { showExplanation: true, optionCount: 4 }

  it('selects answers while answering', () => {
    expect(quizKeyAction({ key: '2' }, answering)).toEqual({ type: 'select', index: 1 })
    expect(quizKeyAction({ key: 'd' }, answering)).toEqual({ type: 'select', index: 3 })
    expect(quizKeyAction({ key: 'Enter' }, answering)).toBeNull()
  })

  it('advances with Enter/Space/N once the explanation is shown, and cannot re-answer', () => {
    expect(quizKeyAction({ key: 'Enter' }, explaining)).toEqual({ type: 'next' })
    expect(quizKeyAction({ key: ' ' }, explaining)).toEqual({ type: 'next' })
    expect(quizKeyAction({ key: 'n' }, explaining)).toEqual({ type: 'next' })
    expect(quizKeyAction({ key: '1' }, explaining)).toBeNull()
    expect(quizKeyAction({ key: 'a' }, explaining)).toBeNull()
  })

  it('never intercepts browser shortcuts or typing in a field', () => {
    expect(quizKeyAction({ key: '1', ctrlKey: true }, answering)).toBeNull()
    expect(quizKeyAction({ key: 'a', metaKey: true }, answering)).toBeNull()
    expect(quizKeyAction({ key: '2', altKey: true }, answering)).toBeNull()
    expect(quizKeyAction({ key: '1', target: { tagName: 'INPUT' } }, answering)).toBeNull()
    expect(quizKeyAction({ key: 'Enter', target: { tagName: 'TEXTAREA' } }, explaining)).toBeNull()
  })

  it('a full quiz is completable by keyboard alone', () => {
    // Answer five questions alternating digit/letter shortcuts, advancing
    // with Enter after each explanation.
    const keys = ['1', 'Enter', 'b', 'Enter', '3', 'Enter', 'D', 'Enter', '2', 'Enter']
    const actions = keys.map((key, i) =>
      quizKeyAction({ key }, { showExplanation: i % 2 === 1, optionCount: 4 }),
    )
    expect(actions).toEqual([
      { type: 'select', index: 0 },
      { type: 'next' },
      { type: 'select', index: 1 },
      { type: 'next' },
      { type: 'select', index: 2 },
      { type: 'next' },
      { type: 'select', index: 3 },
      { type: 'next' },
      { type: 'select', index: 1 },
      { type: 'next' },
    ])
  })
})

describe('timeLeftAnnouncement', () => {
  it('announces only at the 10s and 5s thresholds, not every second', () => {
    const announced = Array.from({ length: 21 }, (_, t) => timeLeftAnnouncement(t)).filter(Boolean)
    expect(announced).toEqual(['5 seconds left.', '10 seconds left.'])
    expect(timeLeftAnnouncement(20)).toBeNull()
    expect(timeLeftAnnouncement(0)).toBeNull()
  })
})

describe('resultAnnouncement', () => {
  const base = { questionNumber: 2, correctIndex: 1, correctText: 'map', explanation: 'It transforms.' }

  it('announces correct, incorrect and timeout outcomes with the right answer', () => {
    expect(resultAnnouncement({ ...base, selected: 1 })).toContain('Question 2: correct.')
    expect(resultAnnouncement({ ...base, selected: 0 })).toContain('Question 2: incorrect.')
    expect(resultAnnouncement({ ...base, selected: null })).toContain('time ran out')
    for (const selected of [0, 1, null]) {
      const text = resultAnnouncement({ ...base, selected })
      expect(text).toContain('The correct answer is map.')
      expect(text).toContain('It transforms.')
    }
  })
})
