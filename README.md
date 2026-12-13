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

## Run it

```bash
npm install
npm run dev
```

```bash
npm test        # shuffle, scoring, and question-bank sanity checks
npm run build   # type-check + production build into dist/
```

Built with React, TypeScript, Vite, and Tailwind CSS. Everything runs
client-side; there is no backend and no score storage.
