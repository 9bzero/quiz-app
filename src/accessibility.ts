/**
 * Keyboard + screen-reader helpers for the timed quiz.
 *
 * Kept as pure functions (no DOM access beyond inspecting the event target
 * structurally) so the whole keyboard flow can be unit-tested without
 * rendering the app.
 */

/** Shortcut shown next to option `index`, e.g. "1 / A". */
export function shortcutLabel(index: number): string {
  return `${index + 1} / ${String.fromCharCode(65 + index)}`
}

/** Value for `aria-keyshortcuts`, e.g. "1 a". */
export function ariaKeyShortcuts(index: number): string {
  return `${index + 1} ${String.fromCharCode(97 + index)}`
}

/**
 * Map a key press to an answer index: `1`–`4` and `A`–`D`
 * (case-insensitive). Returns null for anything else, including digits or
 * letters beyond the number of options actually on screen.
 */
export function answerIndexForKey(key: string, optionCount: number): number | null {
  if (key.length !== 1) return null
  const lower = key.toLowerCase()
  let index: number
  if (lower >= '1' && lower <= '9') index = lower.charCodeAt(0) - '1'.charCodeAt(0)
  else if (lower >= 'a' && lower <= 'z') index = lower.charCodeAt(0) - 'a'.charCodeAt(0)
  else return null
  return index < optionCount ? index : null
}

interface TargetLike {
  tagName?: string
  isContentEditable?: boolean
  closest?: (selector: string) => unknown
}

/**
 * True when the key press is going into a text field, so `1`–`4` / `A`–`D`
 * must be typed, not treated as answer shortcuts. The quiz has no inputs
 * today; this guard keeps the shortcuts safe if one is ever added.
 */
export function isTypingTarget(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false
  const el = target as TargetLike
  if (el.isContentEditable) return true
  const tag = el.tagName?.toUpperCase()
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  try {
    return Boolean(
      el.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable=""]'),
    )
  } catch {
    return false
  }
}

export type QuizKeyAction = { type: 'select'; index: number } | { type: 'next' }

export interface QuizKeyEvent {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  altKey?: boolean
  target?: unknown
}

/**
 * Decide what a key press does during a quiz:
 * - answering phase: `1`–`4` / `A`–`D` selects that answer;
 * - explanation phase: `Enter`, `Space` or `N` moves on, so a full quiz
 *   can be completed without ever tabbing to the Next button.
 * Browser/OS shortcuts (Ctrl/Cmd/Alt combos) and typing in a field are
 * never intercepted.
 */
export function quizKeyAction(
  event: QuizKeyEvent,
  state: { showExplanation: boolean; optionCount: number },
): QuizKeyAction | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null
  if (isTypingTarget(event.target)) return null
  if (state.showExplanation) {
    return event.key === 'Enter' || event.key === ' ' || event.key.toLowerCase() === 'n'
      ? { type: 'next' }
      : null
  }
  const index = answerIndexForKey(event.key, state.optionCount)
  return index === null ? null : { type: 'select', index }
}

/**
 * Remaining-time announcement for screen readers. Only at calm thresholds
 * (10s and 5s of a 20s question) — announcing every second would talk over
 * the question itself.
 */
export function timeLeftAnnouncement(timeLeft: number): string | null {
  if (timeLeft === 10) return '10 seconds left.'
  if (timeLeft === 5) return '5 seconds left.'
  return null
}

/** Result announcement read out (aria-live) as soon as a question resolves. */
export function resultAnnouncement(args: {
  questionNumber: number
  selected: number | null
  correctIndex: number
  correctText: string
  explanation: string
}): string {
  const { questionNumber, selected, correctIndex, correctText, explanation } = args
  const verdict =
    selected === null
      ? `Question ${questionNumber}: time ran out.`
      : selected === correctIndex
        ? `Question ${questionNumber}: correct.`
        : `Question ${questionNumber}: incorrect.`
  return `${verdict} The correct answer is ${correctText}. ${explanation} Press Enter for the next question.`
}
