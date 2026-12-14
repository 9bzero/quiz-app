# quiz-app

A multiple-choice quiz with a countdown timer. Pick a category, answer five
questions, see how you did.

## How it plays

- Three categories: JavaScript, CS Fundamentals, and Web Dev (five questions
  each in `src/questions.ts` — add your own there)
- Questions are shuffled each run (Fisher-Yates, in `src/quiz.ts`)
- 20 seconds per question; running out of time counts as a wrong answer
- Picking an answer immediately shows whether it was right, with a short
  explanation
- Results screen with your score and a per-question correct/incorrect list,
  then retry the category or switch to another

## Accessibility

- Answer with the keyboard: `1`–`4` or `A`–`D` (the shortcut is shown next
  to every option), then `Enter` for the next question — a full quiz needs
  no mouse and no tabbing through options against the clock. Shortcuts are
  ignored while typing in a field and never override Ctrl/Cmd/Alt combos.
- Screen readers hear each question's result (correct / incorrect / time
  ran out, the right answer, and the explanation) via an `aria-live`
  region, plus a remaining-time warning at 10s and 5s only — not every
  second.
- Focus moves to each new question, every control has a visible
  `:focus-visible` ring, and `prefers-reduced-motion` disables the
  countdown/hover transitions.

## Run it

```bash
npm install
npm run dev
```

```bash
npm test        # shuffle, scoring, question-bank and keyboard/screen-reader checks
npm run build   # type-check + production build into dist/
```

Built with React, TypeScript, Vite, and Tailwind CSS. Everything runs
client-side; there is no backend and no score storage.
