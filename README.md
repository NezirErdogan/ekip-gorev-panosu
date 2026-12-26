# Team Task Board

A board where a small software team tracks its tasks in To Do, In Progress and Done columns. Built with React and TypeScript for the Intellium frontend internship case study. There is no backend: data comes from `src/api/gorevler.json`, and changes are lost when the page is refreshed.

| Desktop | Phone (375 px) |
| --- | --- |
| ![Three columns on desktop](docs/desktop.png) | <img src="docs/mobile.png" alt="Single column on a phone" width="260"> |

## Setup

You need [Node.js](https://nodejs.org) 22.13+ or 24, with npm.

```bash
git clone https://github.com/NezirErdogan/ekip-gorev-panosu.git
cd ekip-gorev-panosu
npm ci
npm run dev
```

The board opens at http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run build` | Checks types and builds into `dist` |
| `npm run preview` | Serves the build |
| `npm run lint` | Runs the linter |

## Seeing the error states

The service waits about 1 second per request. Errors are switched on from the address bar:

| Address | Result |
| --- | --- |
| `http://localhost:5173/?hata=1` | Loading fails and the "Try again" screen appears. Every attempt fails while the parameter is there; remove it to go back to normal. |
| `http://localhost:5173/?hata=save` | A moved card changes column at once, then returns after 1 second because it could not be saved. |

## What you can do

- Move a task one step forward, with its button or by dragging it to the next column with the mouse. A task with open subtasks cannot be Done, and the card says why.
- Open the subtasks of a task and tick them off.
- Add a task, with subtasks if you like. Only the title is required.
- See the 10 most urgent cards of each column first, and the rest with "Show more".
- Search titles and filter by assignee and priority. Filters stay in the address bar and survive a refresh.
- Do all of this with the keyboard: Tab to move around, Enter to press, Space to tick a subtask, Esc to close the form.

## Code layout

```
src/
  api/         Service that returns the data with a delay and can fake errors
  domain/      Rules that do not depend on React: moves, dates, filters, validation
  state/       Board state, filters and notices
  components/  Screen parts and their styles
  App.tsx      Connects the parts
```

Tests sit next to the files they cover. `domain` and `state` have unit tests; `App.test.tsx` covers what the user sees.

The reasons behind the main choices are in [KARARLAR.md](KARARLAR.md).
