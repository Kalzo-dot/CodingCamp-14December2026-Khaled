# Requirements Document

## Introduction

Life Dashboard is a single-page personal productivity web application that runs entirely in
the browser. It provides a live clock with a time-aware greeting, a 25-minute Pomodoro focus
timer, a persistent to-do list, and a quick-link launcher. All user data is stored in the
browser's `localStorage`; the application requires no backend and no build step. Delivery
consists of exactly three static files: `index.html`, `css/style.css`, and `js/script.js`.

This document was derived from the existing implementation using a Design-First workflow and
captures the requirements that the delivered code fulfils.

---

## Glossary

| Term | Definition |
|------|-----------|
| **Dashboard** | The single HTML page served to the user |
| **Widget** | A self-contained UI section (clock, timer, task list, quick links) |
| **Focus session** | A 25-minute countdown initiated by the user |
| **Task** | A to-do item with a text label and a completion state |
| **Link** | A named shortcut to an external URL stored in Quick Links |
| **Custom name** | A user-supplied display name shown in the greeting |
| **Theme** | The colour scheme of the Dashboard: `light` or `dark` |
| **localStorage** | The Web Storage API used to persist all user data in the browser |
| **Normalize** | Trim, collapse internal whitespace, and convert to lowercase |
| **IIFE** | Immediately Invoked Function Expression — the JS module wrapper |

---

## Requirements

### Requirement 1: Live Clock and Date Display

**User Story:** As a user, I want to see the current time and date at a glance so that I can
orient myself without leaving the Dashboard.

#### Acceptance Criteria

1.1 THE **Dashboard** SHALL display the current time in `HH:MM` format, updated every second.

1.2 THE **Dashboard** SHALL display the current date including weekday, day, month, and year.

1.3 WHEN the page first loads, THE **Dashboard** SHALL show the correct time and date immediately without waiting for the first interval tick.

---

### Requirement 2: Time-Aware Greeting

**User Story:** As a user, I want a greeting that changes based on the time of day so that the
Dashboard feels personal and contextually appropriate.

#### Acceptance Criteria

2.1 WHILE the local hour is between 05:00 and 11:59, THE **Dashboard** SHALL display "Good morning".

2.2 WHILE the local hour is between 12:00 and 16:59, THE **Dashboard** SHALL display "Good afternoon".

2.3 WHILE the local hour is between 17:00 and 20:59, THE **Dashboard** SHALL display "Good evening".

2.4 WHILE the local hour is between 21:00 and 23:59 or between 00:00 and 04:59, THE **Dashboard** SHALL display "Good night".

2.5 THE **Dashboard** SHALL update the greeting text automatically whenever the clock ticks past a time-boundary hour.

---

### Requirement 3: Custom Name in Greeting

**User Story:** As a user, I want to add or change my name in the greeting so that the Dashboard
addresses me personally.

#### Acceptance Criteria

3.1 WHEN no custom name is stored, THE **Dashboard** SHALL display an "Add your name" button next to the greeting.

3.2 WHEN a custom name is stored, THE **Dashboard** SHALL append ", [name]" to the greeting text and show a "Change name" button.

3.3 WHEN the user clicks the name button, THE **Dashboard** SHALL reveal an inline form pre-populated with the current name (or blank if none) and move focus to the name input.

3.4 WHEN the user submits the name form, THE **Dashboard** SHALL trim the input, persist it to **localStorage**, update the greeting display, and hide the form.

3.5 WHEN the user cancels the name form (Cancel button or Escape key), THE **Dashboard** SHALL hide the form without changing the stored name and return focus to the name button.

3.6 THE **Dashboard** SHALL accept a custom name of at most 30 characters.

3.7 THE **Dashboard** SHALL persist the custom name across page reloads via **localStorage**.

---

### Requirement 4: Focus Timer

**User Story:** As a user, I want a 25-minute countdown timer so that I can work in focused
Pomodoro sessions without leaving the Dashboard.

#### Acceptance Criteria

4.1 THE **Dashboard** SHALL initialise the focus timer at exactly 25 minutes (1 500 000 ms).

4.2 WHEN the user presses Start, THE **Dashboard** SHALL begin counting down and disable the Start button while the timer is running.

4.3 WHILE the timer is running, THE **Dashboard** SHALL update the countdown display at least every 250 ms and animate the circular progress ring proportionally.

4.4 WHEN the user presses Stop, THE **Dashboard** SHALL pause the timer, preserve the remaining time, and re-enable the Start button.

4.5 WHEN the user presses Reset, THE **Dashboard** SHALL restore the timer to 25:00 and clear the running state regardless of whether the timer is currently running or paused.

4.6 WHEN the countdown reaches 00:00, THE **Dashboard** SHALL stop automatically, show a "Session complete" status message, and restore the Start button.

4.7 WHILE the timer is running, THE **Dashboard** SHALL display the remaining time in the browser tab title in `MM:SS · Life Dashboard` format.

4.8 WHEN the timer is not running, THE **Dashboard** SHALL restore the browser tab title to "Life Dashboard".

---

### Requirement 5: To-Do List

**User Story:** As a user, I want to manage a list of tasks for the day so that I can track what
needs to get done and mark things complete.

#### Acceptance Criteria

5.1 WHEN the user submits a non-empty task text, THE **Dashboard** SHALL add it to the task list with a unique ID and `done: false`, persist the list, and clear the input field.

5.2 IF the user submits an empty task text, THEN THE **Dashboard** SHALL display an inline error message and not add any task.

5.3 WHEN the user checks a task's checkbox, THE **Dashboard** SHALL toggle that task's `done` state, visually apply a strikethrough style, and persist the updated list.

5.4 WHEN the user clicks Edit on a task, THE **Dashboard** SHALL replace the task row with an inline edit form pre-populated with the task's text and focused.

5.5 WHEN the user saves an edited task, THE **Dashboard** SHALL update the task text, close the edit form, and persist the list.

5.6 WHEN the user presses Escape while editing a task, THE **Dashboard** SHALL cancel the edit without changing the task text.

5.7 WHEN the user deletes a task, THE **Dashboard** SHALL remove it from the list and persist the updated list.

5.8 WHEN the task list is empty, THE **Dashboard** SHALL display an "No tasks yet" placeholder message.

5.9 THE **Dashboard** SHALL persist the task list across page reloads via **localStorage**.

---

### Requirement 6: Duplicate Task Prevention

**User Story:** As a user, I want the app to prevent me from adding the same task twice so that
my list stays clean without manual review.

#### Acceptance Criteria

6.1 WHEN the user adds a task whose **normalized** text matches an existing task, THE **Dashboard** SHALL display "You already have that task." and not add the duplicate.

6.2 WHEN the user saves an edit that makes a task's **normalized** text match another existing task, THE **Dashboard** SHALL display "You already have that task." and not save the change.

6.3 THE **Dashboard** SHALL treat differences in case or extra whitespace as equivalent when checking for duplicates.

---

### Requirement 7: Quick Links

**User Story:** As a user, I want to save and open frequently visited websites directly from the
Dashboard so that I do not have to type or look up URLs manually.

#### Acceptance Criteria

7.1 WHEN **localStorage** contains no links on first load, THE **Dashboard** SHALL populate Quick Links with three default entries: Google, GitHub, and YouTube.

7.2 WHEN the user submits a valid label and URL, THE **Dashboard** SHALL add the link, persist it, and clear the form inputs.

7.3 IF the user submits an empty label, THEN THE **Dashboard** SHALL display "Give the link a name." and not add the link.

7.4 IF the user submits an invalid or empty URL, THEN THE **Dashboard** SHALL display "Enter a valid website address, like example.com." and not add the link.

7.5 THE **Dashboard** SHALL accept URLs with or without an `https://` prefix and normalise them to fully-qualified HTTPS URLs before storing.

7.6 WHEN the user clicks a quick link, THE **Dashboard** SHALL open the URL in a new browser tab with `rel="noopener noreferrer"`.

7.7 WHEN the user deletes a quick link, THE **Dashboard** SHALL remove it from the list and persist the updated list.

7.8 THE **Dashboard** SHALL persist the quick-links list across page reloads via **localStorage**.

---

### Requirement 8: Light / Dark Mode

**User Story:** As a user, I want to switch between light and dark colour schemes so that the
Dashboard is comfortable to use in different lighting conditions.

#### Acceptance Criteria

8.1 WHEN the page loads and no theme is stored, THE **Dashboard** SHALL apply the colour scheme that matches the OS `prefers-color-scheme` setting.

8.2 WHEN a theme is stored in **localStorage**, THE **Dashboard** SHALL apply that stored theme on load, overriding the OS preference.

8.3 WHEN the user clicks the theme toggle button, THE **Dashboard** SHALL switch to the opposite theme, persist it, and update the button label to reflect the new state ("Light mode" when dark, "Dark mode" when light).

8.4 THE **Dashboard** SHALL reflect the toggle state via the `aria-pressed` attribute on the theme toggle button.

8.5 THE **Dashboard** SHALL persist the chosen theme across page reloads via **localStorage**.

---

### Requirement 9: Accessibility and Responsiveness

**User Story:** As a user on any device or using assistive technology, I want the Dashboard to be
usable via keyboard and readable by screen readers.

#### Acceptance Criteria

9.1 THE **Dashboard** SHALL provide visually hidden labels for all form inputs that do not have a visible label.

9.2 THE **Dashboard** SHALL make error messages immediately announced to screen readers via `role="alert"`.

9.3 THE **Dashboard** SHALL make the timer status immediately announced to screen readers via `aria-live="polite"`.

9.4 THE **Dashboard** SHALL provide an `aria-label` on each task action button (Edit, Delete, checkbox) that names the target task.

9.5 WHEN the viewport width is 820 px or less, THE **Dashboard** SHALL reflow to a single-column layout.

9.6 WHERE the user has enabled the `prefers-reduced-motion` OS setting, THE **Dashboard** SHALL suppress all CSS transitions and animations.

---

### Requirement 10: Persistence Reliability

**User Story:** As a user, I want my data to survive page reloads so that I never lose my tasks,
links, name, or theme preference.

#### Acceptance Criteria

10.1 THE **Dashboard** SHALL store tasks, links, custom name, and theme preference using `localStorage` with keys namespaced under `lifeDashboard.*`.

10.2 IF **localStorage** is unavailable or throws during a write, THEN THE **Dashboard** SHALL continue operating with the in-memory state without throwing an unhandled error.

10.3 IF **localStorage** contains malformed JSON for any key, THEN THE **Dashboard** SHALL fall back to the declared default value for that key without throwing an unhandled error.
