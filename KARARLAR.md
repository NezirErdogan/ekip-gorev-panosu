# Decisions

## 1. One column at a time on phones, with column buttons on top

- **Decision:** Below 768 pixels only the selected column is visible. To Do, In Progress and Done buttons stay at the top, switch the column and show how many tasks each one has. After a move the visible column does not change; a message at the bottom says where the task went.
- **Why:** To Do has 103 tasks and In Progress has 49. With stacked columns, every "Show more" would push the columns below further away. Tasks move with a button, so seeing two columns at once is not necessary.
- **Alternative:** Columns that scroll sideways. It would be easy to lose track of which column you are in and how many tasks the others hold.
- **Cost:** Columns cannot be compared side by side on a phone. To see a moved card you have to switch column.

## 2. Move rules in one place, and moves that carry no target

- **Decision:** All rules live in `domain/moveRules.ts`. `checkMove(task)` returns either the next status or the reason the task is blocked. The card uses it for the button and the explanation, and the reducer calls it again before moving anything. Dragging can end on any column, so `checkMoveTo(task, target)` first compares the target with the next status and then asks `checkMove`.
- **Why:** The action that moves a task carries no target, so "To Do straight to Done" or "move back" cannot reach the state even if a component has a bug. The rule exists once, so the reason on screen always matches the rule that is applied.
- **Alternative:** One `moveTask(id, target)` for everything. The button would then have to work out the target itself, which is part of the rule.
- **Cost:** If moving back is ever allowed, the function signature has to change.

## 3. `useReducer` for state, no extra library

- **Decision:** Board data lives in one reducer inside `useBoard`. Components receive data and actions as props. No Redux, Zustand or Context.
- **Why:** There is one screen and one task list, and props travel a short way (App → Board → TaskCard → SubtaskList). The reducer is a pure function, so I could test reverting an unsaved move without rendering anything.
- **Alternative:** With a real server I would use TanStack Query, which brings caching, retries and rollback.
- **Cost:** Every change redraws all visible cards. That is fine with at most 10 per column at the start; if people often opened hundreds, I would wrap cards in `memo`.

## 4. Show irregular data instead of repairing it

- **Decision:** 5 tasks have no assignee and 6 have no due date. 3 titles are about 200 characters long, and one is a long link without spaces. Cards show "Unassigned" and "No due date", and unassigned tasks have their own filter option. Long titles wrap instead of being cut.
- **Why:** A task without an owner is something the team should notice; giving it a default person would hide that. Many titles start the same way ("Ödeme formu: …"), so cutting them would make tasks harder to tell apart.
- **Alternative:** Dropping these records in the service, or cutting titles after two lines.
- **Cost:** Cards with long titles take a lot of space on a phone.

## 5. The button of a blocked task stays visible

- **Decision:** A card with open subtasks shows a faded "Move to Done" button with "2 subtasks are not done" next to it. The button uses `aria-disabled` instead of `disabled`.
- **Why:** The keyboard cannot reach a `disabled` button, so a keyboard user would not find out why the task is stuck. 29 of the 49 In Progress tasks have open subtasks, so the reason should be visible before clicking.
- **Alternative:** Hiding the button, or giving the reason only after a click.
- **Cost:** The browser does not block the click by itself, so the rule is checked again on click.

## Question: Mehmet's move that could not be saved

**1. What should Mehmet see?**
The card should return to its old column by itself, with a message that stays until he closes it: which task, where it went back to, and a "Try again" button. If the card stayed in Done, Mehmet would think the work is finished while the team sees it as unfinished. If it returned without a message, he might not notice, or might think he did something wrong. While the answer is pending the card says "Saving…", so it is clear that the result is not final yet.

**2. How would I handle it in code?**
I built it; `?hata=save` shows it. `moveTask` in `useBoard` first moves the card with `taskMoved`, then sends `saveTaskStatus`. If the request fails, `moveReverted` puts that task back to its previous status.

I revert only that task, not a snapshot of the whole board. Otherwise, anything Mehmet did to other tasks in those 2 seconds would be lost too. The same card cannot be moved again until the answer arrives, so two requests for one task never compete.

With a real server I would also look at the kind of error. "Try again" is right for a lost connection; if somebody else changed the task, the latest version has to be loaded first.

## Extra features

- **Drag and drop:** On a desktop, dragging a card to the next column is faster than finding its button. While dragging, the column says whether the card can be dropped there or why not, so the rules stay visible. I used the browser's own drag events instead of a library, because cards only change column and are not reordered. The button stays: these events do not work with a keyboard or reliably on phones. The cost is that text on a card can no longer be selected with the mouse.
- **Instant move with rollback:** The working version of the question above. Moving is the most common action on the board, and waiting 1 second each time would be tiring.
- **10 cards per column at first:** 200 cards at once are too much to scan; I tried 30 per column and it still felt crowded. Cards are sorted by due date, so the first 10 are the most urgent ones, and "Show more" adds the next 10. The column title still shows the real total, and all 200 records stay in the data. The cost is that some late tasks are behind the button. I did not limit how many tasks a person can have: in the given data every member already has more than 30 open tasks, so nobody could be given a new one.
- **Subtasks in the new task form:** The brief does not ask for them, but when I tried the form I looked for them: a new task could otherwise never have subtasks. One text field with a subtask per line is faster to fill than a list with add and remove buttons. The cost is that subtasks cannot be added to a task later.
- **Filters in the address bar:** A link such as `?assignee=2&priority=high` can be shared with the team, and filters survive a refresh. The browser's `URLSearchParams` was enough, so I added no library.
- **TypeScript:** Types such as `assigneeId: number | null` made the compiler insist on handling the empty fields in the data.

## Cases the brief does not cover

- **Subtasks of a Done task are locked.** Reopening one would create a Done task with unfinished work.
- **An unassigned task can be moved.** No rule in the brief forbids it.
- **Only the title is required for a new task.** Assignee and date can be empty in the given data, so the form allows it too. Past dates are rejected, because the task would be late the moment it is added.
- **Cards are sorted by due date,** with undated tasks last, so late tasks come first.
- **Search ignores Turkish characters:** typing "odeme" finds "Ödeme".

## Left out on purpose

- **A component library:** The need was one form dialog and a few buttons. The browser's `<dialog>` element already handles focus and Esc.
- **Save requests for subtasks and new tasks:** With no server, these stay in memory. I showed the request flow on moving, the action where a wrong result matters most.
