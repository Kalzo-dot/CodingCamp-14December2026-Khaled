# Design Document — Life Dashboard

## Overview

Life Dashboard is a single-page personal productivity tool that runs entirely in the browser.
It combines a live clock with time-aware greeting, a 25-minute Pomodoro focus timer, a
persistent to-do list, and a quick-link launcher. All state is persisted in `localStorage`;
there is no backend. The UI is delivered as three static files:

| File | Role |
|------|------|
| `index.html` | Structure and semantic markup |
| `css/style.css` | All visual styling via CSS custom properties |
| `js/script.js` | All behaviour in one IIFE, no dependencies |

**Key architectural decision:** a strict one-file-per-layer constraint (1 CSS, 1 JS) keeps the
project teachable and avoids a build step. Every feature must fit inside these files.

---

## Architecture

Life Dashboard follows a **monolithic client-side MVC-lite** pattern. There is no server,
no bundler, and no runtime dependencies. The browser acts as the runtime; HTML is the
view, CSS handles all presentation, and the JS IIFE owns all controller and model logic.

### System Diagram

```mermaid
graph TD
    Browser["Browser (Chrome / Firefox / Edge / Safari)"]
    HTML["index.html — DOM structure"]
    CSS["css/style.css — Tokens + layout + components"]
    JS["js/script.js — IIFE module"]
    LS["localStorage — Persistent state"]

    Browser --> HTML
    HTML --> CSS
    HTML --> JS
    JS -->|read / write| LS
    JS -->|DOM mutations| HTML
```

The IIFE is the sole entry point. It runs after the DOM is parsed (loaded via `defer`)
and bootstraps every widget in sequence. No widget communicates with another except
through shared `localStorage` keys.

---

## Components and Interfaces

Each component below maps to a named section of `js/script.js` and a region of the DOM.

| Component | DOM Root | Storage Key(s) | Public interface (internal) |
|---|---|---|---|
| Theme Toggle | `#theme-toggle` | `lifeDashboard.theme` | `applyTheme()` |
| Clock & Greeting | `#clock`, `#date`, `#greeting-text` | — | `renderClock()` |
| Custom Name | `#greeting-name`, `#name-form` | `lifeDashboard.name` | `renderName()`, `toggleNameForm()` |
| Focus Timer | `#timer-display`, `#ring-bar` | — | `startTimer()`, `stopTimer()`, `resetTimer()` |
| To-Do List | `#task-list` | `lifeDashboard.tasks` | `renderTasks()`, `isDuplicate()` |
| Quick Links | `#link-list` | `lifeDashboard.links` | `renderLinks()`, `normalizeUrl()` |

**Shared utilities** (available to all components inside the IIFE):

```js
load(key: string, fallback: any): any
save(key: string, value: any): void
makeId(): string   // collision-resistant short ID
makeButton(label, className, onClick, ariaLabel?): HTMLButtonElement
```

---

## High-Level Design

### System Diagram

```mermaid
graph TD
    Browser["Browser (Chrome / Firefox / Edge / Safari)"]
    HTML["index.html — DOM structure"]
    CSS["css/style.css — Tokens + layout + components"]
    JS["js/script.js — IIFE module"]
    LS["localStorage — Persistent state"]

    Browser --> HTML
    HTML --> CSS
    HTML --> JS
    JS -->|read / write| LS
    JS -->|DOM mutations| HTML
```

### Component Map

```
index.html
├── <header class="top">
│   ├── .hello  → Clock widget + Greeting widget + Custom-name widget
│   └── #theme-toggle → Theme toggle button
└── <main class="layout">
    ├── <section class="tasks">  → To-do list widget
    ├── <aside class="focus">    → Focus timer widget
    └── <section class="links"> → Quick links widget
```

---

## Data Models

Each key is namespaced under `lifeDashboard.*` to avoid conflicts with other apps.

Each key is namespaced under `lifeDashboard.*`.

```js
// lifeDashboard.tasks  — Array<Task>
{
  id:   string,   // Date.now().toString(36) + random suffix
  text: string,   // 1–120 chars
  done: boolean
}

// lifeDashboard.links  — Array<Link>
{
  id:    string,  // same generator or "default-*"
  label: string,  // 1–20 chars
  url:   string   // fully-qualified https:// URL
}

// lifeDashboard.name  — string   (0–30 chars, "" means no name set)
// lifeDashboard.theme — "light" | "dark"
```

---

## Low-Level Design

### Module Structure (`js/script.js`)

The entire script runs inside a single IIFE to avoid polluting the global scope.

```
IIFE
├── Storage helpers         load(key, fallback), save(key, value)
├── Theme module            applyTheme(), toggle listener
├── Clock & greeting        renderClock(), setInterval(1000ms)
├── Custom-name module      renderName(), toggleNameForm(), form listeners
├── Focus timer module      startTimer(), stopTimer(), resetTimer(), tick()
├── To-do list module       renderTasks(), isDuplicate(), showTaskError(), form listeners
└── Quick links module      renderLinks(), normalizeUrl(), form listeners
```

### Theme Toggle

```
State: theme ∈ {"light", "dark"}
Init:  read localStorage → fallback to prefers-color-scheme media query
Apply: document.documentElement.dataset.theme = theme
       aria-pressed on button reflects current state
Toggle: flip theme → save → applyTheme()
```

CSS reads `[data-theme="dark"]` on `:root` to swap all CSS custom properties.

### Clock & Greeting

```
renderClock() — called every 1 000 ms via setInterval
  → toLocaleTimeString({hour:"2-digit", minute:"2-digit"})
  → toLocaleDateString({weekday:"long", day:"numeric", month:"long", year:"numeric"})
  → getGreeting(hour):
      00–04 → "Good night"
      05–11 → "Good morning"
      12–16 → "Good afternoon"
      17–20 → "Good evening"
      21–23 → "Good night"
```

### Custom Name Widget

```
State: userName (string, persisted)
UI:    greeting = greetingText + (userName ? ", " + userName : "") + nameBtn
Toggle: nameBtn click → show inline form, hide button
        Cancel / Escape on input → hide form, restore button
Submit: trim input → save → renderName() → hide form
```

### Focus Timer

```
State: remainingMs, endTime, timerId
Constants: SESSION_MS = 25 * 60 * 1000 = 1_500_000
           RING_LENGTH = 2π × 54 ≈ 339.292 (SVG stroke-dasharray)

startTimer():
  endTime = Date.now() + remainingMs
  timerId = setInterval(tick, 250)   ← 250ms for smooth ring animation

tick():
  remainingMs = max(0, endTime − Date.now())
  if remainingMs === 0 → clear interval, show completion status
  strokeDashoffset = RING_LENGTH × (1 − remainingMs / SESSION_MS)

stopTimer():  captures remainingMs snapshot, clears interval
resetTimer(): remainingMs = SESSION_MS, clears interval
```

The browser tab title reflects the countdown while running (`"MM:SS · Life Dashboard"`).

### To-Do List

```
State: tasks[] (persisted), editingId (transient)

isDuplicate(text, ignoreId):
  normalize = trim → collapse whitespace → lowercase
  return tasks.some(t => t.id !== ignoreId && normalize(t.text) === normalize(text))

Add flow:
  validate non-empty → check isDuplicate → push {id, text, done:false}
  → save → renderTasks() → clear input

Edit flow:
  set editingId → renderTasks() inlines an edit form
  Save: validate non-empty → isDuplicate(text, task.id) → update task.text
  Cancel / Escape: clear editingId → renderTasks()

Toggle done:
  checkbox change → task.done = checked → save → renderTasks()

Delete:
  filter out task.id → save → renderTasks()
```

### Quick Links

```
State: links[] (persisted, defaults to Google/GitHub/YouTube on first load)

normalizeUrl(value):
  prepend "https://" if no protocol present
  new URL(...) → validate hostname contains "."
  return url.href or null on failure

Add flow:
  validate non-empty label → normalizeUrl → push {id, label, url}
  → save → renderLinks() → clear inputs

Delete: filter out link.id → save → renderLinks()
Links open in _blank with rel="noopener noreferrer"
```

---

## Architecture Constraints

| Constraint | Implementation |
|---|---|
| No framework | Vanilla JS IIFE; no imports, no npm |
| No backend | localStorage only; no fetch calls |
| 1 CSS file | `css/style.css` — all styles, tokens, responsive, motion |
| 1 JS file | `js/script.js` — all behaviour |
| Modern browsers | Uses `localStorage`, `URL`, `matchMedia`, CSS custom properties |

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` full or blocked | `save()` silently catches; app continues in-memory |
| Corrupted stored JSON | `load()` returns fallback on `JSON.parse` failure |
| Invalid URL input | `normalizeUrl()` returns `null`; inline error shown |
| Empty task text | Inline `#task-error` with `role="alert"` |
| Duplicate task | `isDuplicate()` blocks add/edit; inline error shown |

---

## Accessibility

- Screen-reader-only labels (`.sr-only`) on all icon-only inputs and buttons.
- `role="timer"` and `aria-live="polite"` on timer status for screen readers.
- `role="alert"` on error paragraphs for immediate announcements.
- `aria-pressed` on the theme toggle button reflects its state.
- `aria-label` on each checkbox and row button names the target task.
- Full keyboard navigation; `Escape` cancels in-line edit forms.
- `@media (prefers-reduced-motion: reduce)` disables all transitions.

---

## Responsive Layout

- Two-column grid (`1fr 340px`) on screens wider than 820 px.
- Single-column stack below 820 px; theme toggle floats to the right.
- Quick-links section always spans the full width (`grid-column: 1 / -1`).

---

## Testing Strategy

Because this project is a pure client-side UI with no algorithmic functions suitable
for property-based testing, the appropriate test strategy is:

- **Manual smoke tests** for each widget at page load, after refresh (persistence), and
  in both light and dark modes.
- **Example-based unit tests** (e.g. with Jest + jsdom) for `getGreeting`, `normalize`,
  `isDuplicate`, `normalizeUrl`, and `formatTime` — these are deterministic pure functions.
- **Integration tests** (e.g. Playwright or Cypress) for user flows: add/edit/delete task,
  start/stop/reset timer, add/delete link, set name, toggle theme.
- **Regression checklist** to verify that localStorage data survives a page reload for
  all four storage keys.

No property-based testing is prescribed because the domain functions operate on bounded
string inputs and binary state; example tests cover all meaningful equivalence classes.
