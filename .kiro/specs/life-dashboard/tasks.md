# Implementation Plan: Life Dashboard Verification and Code Review

## Overview

The core implementation is complete. These tasks verify that every requirement is satisfied,
document the one known code gap (tab title on Stop), and provide a traceability checklist
against the spec. All tasks are manual verification steps or targeted code fixes.

## Tasks

- [ ] 1.1 Confirm `index.html` references exactly one CSS file (`css/style.css`) and one JS file (`js/script.js`) with no additional files linked.
  _Requirements: 1.1_

- [ ] 1.2 Confirm semantic landmarks: `<header>`, `<main>`, two `<section>`, one `<aside>`, and correct `aria-labelledby` attributes on each.
  _Requirements: 9.1_

- [ ] 1.3 Confirm `<html lang="en">`, `<meta charset="UTF-8">`, and `<meta name="viewport">` are present in `index.html`.
  _Requirements: 9.5_

- [ ] 2.1 Open the page and confirm the time and date appear immediately on load with no blank flash before the first interval tick.
  _Requirements: 1.3_

- [ ] 2.2 Wait one minute and confirm the minute digit updates live.
  _Requirements: 1.1, 1.2_

- [ ] 2.3 Manually verify `getGreeting()` returns the correct string at each boundary hour (05, 12, 17, 21, 00) using DevTools console override.
  _Requirements: 2.1, 2.2, 2.3, 2.4_

- [ ] 3.1 With no stored name: confirm "Add your name" button is visible and the greeting has no name suffix.
  _Requirements: 3.1_

- [ ] 3.2 Click the name button, type a name, submit — confirm the greeting updates to ", [Name]" and the button changes to "Change name".
  _Requirements: 3.2, 3.3, 3.4_

- [ ] 3.3 Reload the page and confirm the custom name persists.
  _Requirements: 3.7_

- [ ] 3.4 Open the name form and press Escape (or Cancel) — confirm the form hides without changing the saved name.
  _Requirements: 3.5_

- [ ] 3.5 Attempt to type more than 30 characters in the name input and confirm `maxlength="30"` prevents it.
  _Requirements: 3.6_

- [ ] 4.1 Confirm the timer displays "25:00" and the ring is fully filled on initial page load.
  _Requirements: 4.1_

- [ ] 4.2 Press Start — confirm countdown begins, Start button disables, and Stop button enables.
  _Requirements: 4.2_

- [ ] 4.3 Watch for 5 seconds while running — confirm the ring arc visibly shrinks proportionally.
  _Requirements: 4.3_

- [ ] 4.4 Press Stop — confirm the timer pauses and the remaining time is preserved exactly.
  _Requirements: 4.4_

- [ ] 4.5 Press Start after a Stop — confirm the timer resumes from the paused time, not from 25:00.
  _Requirements: 4.4_

- [ ] 4.6 Press Reset while running — confirm the timer stops and immediately shows "25:00".
  _Requirements: 4.5_

- [ ] 4.7 Confirm the browser tab title shows `MM:SS · Life Dashboard` while the timer is running.
  _Requirements: 4.7_

- [ ] 4.8 Fix `stopTimer()` in `js/script.js` to restore the browser tab title to "Life Dashboard" when the timer is paused (currently only `resetTimer()` and the completion handler clear the title).
  _Requirements: 4.8_

- [ ]* 4.9 (Optional) Temporarily set `SESSION_MS` to 5000 ms in DevTools and confirm "Session complete. Take a short break." message appears at 00:00.
  _Requirements: 4.6_

- [ ] 5.1 Add a task — confirm it appears in the list, the input clears, and the "No tasks yet" placeholder hides.
  _Requirements: 5.1, 5.8_

- [ ] 5.2 Submit an empty task input — confirm the error "Type a task before adding it." appears and no task is added.
  _Requirements: 5.2_

- [ ] 5.3 Check a task's checkbox — confirm strikethrough appears and the done state persists after page reload.
  _Requirements: 5.3, 5.9_

- [ ] 5.4 Click Edit on a task — confirm the inline edit form appears pre-populated with the task's current text and auto-focused.
  _Requirements: 5.4_

- [ ] 5.5 Edit the text and save — confirm the task row updates to the new text.
  _Requirements: 5.5_

- [ ] 5.6 Press Escape while in an edit form — confirm the edit is cancelled and the original text is unchanged.
  _Requirements: 5.6_

- [ ] 5.7 Delete a task — confirm it disappears from the list immediately.
  _Requirements: 5.7_

- [ ] 5.8 Delete all tasks — confirm the "No tasks yet" placeholder reappears.
  _Requirements: 5.8_

- [ ] 5.9 Add multiple tasks with varying done states, reload, and confirm all tasks including done states persist via localStorage.
  _Requirements: 5.9_

- [ ] 6.1 Add a task (e.g. "Buy milk"), then try to add "Buy milk" again — confirm "You already have that task." appears and no duplicate is created.
  _Requirements: 6.1_

- [ ] 6.2 Try adding "  buy  MILK  " — confirm it is rejected as a duplicate despite extra spaces and different case.
  _Requirements: 6.3_

- [ ] 6.3 Edit an existing task to match another task's normalized text — confirm "You already have that task." appears and the change is not saved.
  _Requirements: 6.2_

- [ ] 6.4 Edit a task to a genuinely new text — confirm it saves without error.
  _Requirements: 6.2_

- [ ] 7.1 Clear localStorage via DevTools, reload, and confirm Google, GitHub, and YouTube default links appear.
  _Requirements: 7.1_

- [ ] 7.2 Add a link with label "OpenAI" and URL "openai.com" — confirm it appears with the auto-prefixed `https://` URL.
  _Requirements: 7.2, 7.5_

- [ ] 7.3 Submit the link form with an empty label — confirm "Give the link a name." error appears.
  _Requirements: 7.3_

- [ ] 7.4 Submit the link form with an invalid URL (e.g. "not-a-url") — confirm "Enter a valid website address, like example.com." error appears.
  _Requirements: 7.4_

- [ ] 7.5 Click a quick link — confirm it opens the correct URL in a new browser tab.
  _Requirements: 7.6_

- [ ] 7.6 Delete a link, then reload — confirm the deletion persists.
  _Requirements: 7.7, 7.8_

- [ ] 8.1 Clear localStorage, set OS to light mode, reload — confirm the light theme is applied.
  _Requirements: 8.1_

- [ ] 8.2 Clear localStorage, set OS to dark mode, reload — confirm the dark theme is applied.
  _Requirements: 8.1_

- [ ] 8.3 Click the theme toggle — confirm the colour scheme flips, the button label updates, and `aria-pressed` reflects the new state.
  _Requirements: 8.3, 8.4_

- [ ] 8.4 Set a theme via the toggle, reload — confirm the stored theme is applied regardless of the current OS preference.
  _Requirements: 8.2, 8.5_

- [ ] 9.1 Run an axe DevTools or Lighthouse Accessibility audit and confirm no critical or serious violations.
  _Requirements: 9.1, 9.2, 9.3, 9.4_

- [ ] 9.2 Tab through the entire page with keyboard only — confirm all interactive elements are reachable and focus rings are visible.
  _Requirements: 9.1_

- [ ] 9.3 Resize the browser to 820 px wide — confirm the layout reflows to a single column.
  _Requirements: 9.5_

- [ ]* 9.4 (Optional) Enable the OS reduced-motion setting, reload, and confirm no CSS transitions or animations run.
  _Requirements: 9.6_

- [ ] 10.1 Override `localStorage.setItem` to throw in DevTools, perform an add-task action, and confirm no uncaught error appears in the console.
  _Requirements: 10.2_

- [ ] 10.2 Set `lifeDashboard.tasks` to the string `"not-valid-json"` in DevTools, reload, and confirm the app starts with an empty task list rather than crashing.
  _Requirements: 10.3_

- [ ] 10.3 Add tasks, links, set a name, pick a theme, then reload — confirm all four values persist under their `lifeDashboard.*` keys.
  _Requirements: 10.1_

## Notes

**Code review gap identified (task 4.8):** `stopTimer()` currently does not restore the
browser tab title to "Life Dashboard" — it stays as `MM:SS · Life Dashboard` after the user
presses Stop. The fix is a one-line addition inside `stopTimer()`:

```js
document.title = "Life Dashboard";
```

This is the only functional gap found. All other requirements are satisfied by the
existing implementation.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "3.1", "3.2", "3.3", "3.4", "3.5", "4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8", "5.9", "6.1", "6.2", "6.3", "6.4", "7.1", "7.2", "7.3", "7.4", "7.5", "7.6", "8.1", "8.2", "8.3", "8.4"] },
    { "id": 2, "tasks": ["4.8", "9.1", "9.2", "9.3", "9.4", "10.1", "10.2", "10.3"] },
    { "id": 3, "tasks": ["4.9"] }
  ]
}
```
