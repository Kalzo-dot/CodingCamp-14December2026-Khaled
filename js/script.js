(() => {
  "use strict";

  /* ---------- Storage helpers ---------- */
  const KEYS = {
    tasks: "lifeDashboard.tasks",
    links: "lifeDashboard.links",
    name: "lifeDashboard.name",
    theme: "lifeDashboard.theme",
  };

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* Storage can be full or blocked; the app keeps working in memory. */
    }
  }

  const $ = (selector) => document.querySelector(selector);
  const makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---------- Theme (Challenge 1: light / dark mode) ---------- */
  const themeToggle = $("#theme-toggle");
  let theme = load(KEYS.theme, null);
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme() {
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    themeToggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  }

  themeToggle.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    save(KEYS.theme, theme);
    applyTheme();
  });

  /* ---------- Clock and greeting ---------- */
  const clockEl = $("#clock");
  const dateEl = $("#date");
  const greetingTextEl = $("#greeting-text");

  function getGreeting(hour) {
    if (hour < 5) return "Good night";
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    if (hour < 21) return "Good evening";
    return "Good night";
  }

  function renderClock() {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    dateEl.textContent = now.toLocaleDateString([], {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    greetingTextEl.textContent = getGreeting(now.getHours());
  }

  /* ---------- Custom name (Challenge 2) ---------- */
  const nameEl = $("#greeting-name");
  const nameBtn = $("#name-btn");
  const nameForm = $("#name-form");
  const nameInput = $("#name-input");
  let userName = load(KEYS.name, "");
  if (typeof userName !== "string") userName = "";

  function renderName() {
    nameEl.textContent = userName ? ", " + userName : "";
    nameBtn.textContent = userName ? "Change name" : "Add your name";
  }

  function toggleNameForm(show) {
    nameForm.hidden = !show;
    nameBtn.hidden = show;
    if (show) {
      nameInput.value = userName;
      nameInput.focus();
    } else {
      nameBtn.focus();
    }
  }

  nameBtn.addEventListener("click", () => toggleNameForm(true));
  $("#name-cancel").addEventListener("click", () => toggleNameForm(false));
  nameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    userName = nameInput.value.trim();
    save(KEYS.name, userName);
    renderName();
    toggleNameForm(false);
  });

  /* ---------- Focus timer ---------- */
  const SESSION_MS = 25 * 60 * 1000;
  const RING_LENGTH = 2 * Math.PI * 54;
  const timerDisplay = $("#timer-display");
  const timerStatus = $("#timer-status");
  const ringBar = $("#ring-bar");
  const startBtn = $("#timer-start");
  const stopBtn = $("#timer-stop");
  const resetBtn = $("#timer-reset");

  let remainingMs = SESSION_MS;
  let endTime = 0;
  let timerId = null;

  function formatTime(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return minutes + ":" + seconds;
  }

  function renderTimer() {
    const text = formatTime(remainingMs);
    timerDisplay.textContent = text;
    ringBar.style.strokeDashoffset = String(RING_LENGTH * (1 - remainingMs / SESSION_MS));
    document.title = timerId ? text + " · Life Dashboard" : "Life Dashboard";
  }

  function setRunning(running) {
    startBtn.disabled = running;
    stopBtn.disabled = !running;
  }

  function tick() {
    remainingMs = Math.max(0, endTime - Date.now());
    if (remainingMs === 0) {
      clearInterval(timerId);
      timerId = null;
      setRunning(false);
      timerStatus.textContent = "Session complete. Take a short break.";
      renderTimer();
      document.title = "Done! · Life Dashboard";
      return;
    }
    renderTimer();
  }

  function startTimer() {
    if (timerId) return;
    if (remainingMs <= 0) remainingMs = SESSION_MS;
    endTime = Date.now() + remainingMs;
    timerId = setInterval(tick, 250);
    setRunning(true);
    timerStatus.textContent = "Focus time. Stay with one task.";
    tick();
  }

  function stopTimer() {
    if (!timerId) return;
    remainingMs = Math.max(0, endTime - Date.now());
    clearInterval(timerId);
    timerId = null;
    setRunning(false);
    timerStatus.textContent = "Paused. Press Start to continue.";
    renderTimer();
  }

  function resetTimer() {
    clearInterval(timerId);
    timerId = null;
    remainingMs = SESSION_MS;
    setRunning(false);
    timerStatus.textContent = "Ready for a 25-minute session.";
    renderTimer();
  }

  startBtn.addEventListener("click", startTimer);
  stopBtn.addEventListener("click", stopTimer);
  resetBtn.addEventListener("click", resetTimer);

  /* ---------- To-do list ---------- */
  const taskForm = $("#task-form");
  const taskInput = $("#task-input");
  const taskError = $("#task-error");
  const taskListEl = $("#task-list");
  const taskEmpty = $("#task-empty");

  let tasks = load(KEYS.tasks, []);
  if (!Array.isArray(tasks)) tasks = [];
  let editingId = null;

  function normalize(text) {
    return text.trim().replace(/\s+/g, " ").toLowerCase();
  }

  // Challenge 3: prevent duplicate tasks (ignores case and extra spaces)
  function isDuplicate(text, ignoreId) {
    const wanted = normalize(text);
    return tasks.some((task) => task.id !== ignoreId && normalize(task.text) === wanted);
  }

  function saveTasks() {
    save(KEYS.tasks, tasks);
  }

  function makeButton(label, className, onClick, ariaLabel) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = className;
    btn.textContent = label;
    if (ariaLabel) btn.setAttribute("aria-label", ariaLabel);
    btn.addEventListener("click", onClick);
    return btn;
  }

  function renderTasks() {
    taskListEl.textContent = "";
    taskEmpty.hidden = tasks.length > 0;

    tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task" + (task.done ? " is-done" : "");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.done;
      checkbox.setAttribute("aria-label", "Mark done: " + task.text);
      checkbox.addEventListener("change", () => {
        task.done = checkbox.checked;
        saveTasks();
        renderTasks();
      });
      li.appendChild(checkbox);

      if (editingId === task.id) {
        const form = document.createElement("form");
        form.className = "task-edit-form";

        const input = document.createElement("input");
        input.type = "text";
        input.value = task.text;
        input.maxLength = 120;
        input.setAttribute("aria-label", "Edit task");
        input.addEventListener("keydown", (event) => {
          if (event.key === "Escape") cancelEdit();
        });

        const saveBtn = document.createElement("button");
        saveBtn.type = "submit";
        saveBtn.className = "btn btn-primary";
        saveBtn.textContent = "Save";

        form.append(input, saveBtn, makeButton("Cancel", "btn btn-ghost", cancelEdit));
        form.addEventListener("submit", (event) => {
          event.preventDefault();
          const text = input.value.trim();
          if (!text) return showTaskError("A task can't be empty.");
          if (isDuplicate(text, task.id)) return showTaskError("You already have that task.");
          task.text = text;
          editingId = null;
          showTaskError("");
          saveTasks();
          renderTasks();
        });

        li.appendChild(form);
        taskListEl.appendChild(li);
        input.focus();
        input.select();
        return;
      }

      const span = document.createElement("span");
      span.className = "task-text";
      span.textContent = task.text;
      li.appendChild(span);

      li.appendChild(
        makeButton("Edit", "row-btn", () => {
          editingId = task.id;
          showTaskError("");
          renderTasks();
        }, "Edit task: " + task.text)
      );
      li.appendChild(
        makeButton("Delete", "row-btn danger", () => {
          tasks = tasks.filter((t) => t.id !== task.id);
          saveTasks();
          renderTasks();
        }, "Delete task: " + task.text)
      );
      taskListEl.appendChild(li);
    });
  }

  function cancelEdit() {
    editingId = null;
    showTaskError("");
    renderTasks();
  }

  function showTaskError(message) {
    taskError.textContent = message;
  }

  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return showTaskError("Type a task before adding it.");
    if (isDuplicate(text)) return showTaskError("You already have that task.");
    tasks.push({ id: makeId(), text: text, done: false });
    taskInput.value = "";
    showTaskError("");
    saveTasks();
    renderTasks();
    taskInput.focus();
  });

  taskInput.addEventListener("input", () => showTaskError(""));

  /* ---------- Quick links ---------- */
  const DEFAULT_LINKS = [
    { id: "default-google", label: "Google", url: "https://www.google.com" },
    { id: "default-github", label: "GitHub", url: "https://github.com" },
    { id: "default-youtube", label: "YouTube", url: "https://www.youtube.com" },
  ];

  const linkForm = $("#link-form");
  const linkLabel = $("#link-label");
  const linkUrl = $("#link-url");
  const linkError = $("#link-error");
  const linkListEl = $("#link-list");

  let links = load(KEYS.links, null);
  if (!Array.isArray(links)) {
    links = DEFAULT_LINKS.slice();
    save(KEYS.links, links);
  }

  function normalizeUrl(value) {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed;
    try {
      const url = new URL(withProtocol);
      if (!url.hostname.includes(".")) return null;
      return url.href;
    } catch (err) {
      return null;
    }
  }

  function renderLinks() {
    linkListEl.textContent = "";
    links.forEach((link) => {
      const li = document.createElement("li");
      li.className = "link-item";

      const anchor = document.createElement("a");
      anchor.href = link.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.textContent = link.label;

      li.appendChild(anchor);
      li.appendChild(
        makeButton("×", "row-btn danger", () => {
          links = links.filter((l) => l.id !== link.id);
          save(KEYS.links, links);
          renderLinks();
        }, "Remove link: " + link.label)
      );
      linkListEl.appendChild(li);
    });
  }

  linkForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const label = linkLabel.value.trim();
    const url = normalizeUrl(linkUrl.value);
    if (!label) {
      linkError.textContent = "Give the link a name.";
      return;
    }
    if (!url) {
      linkError.textContent = "Enter a valid website address, like example.com.";
      return;
    }
    links.push({ id: makeId(), label: label, url: url });
    save(KEYS.links, links);
    linkLabel.value = "";
    linkUrl.value = "";
    linkError.textContent = "";
    renderLinks();
    linkLabel.focus();
  });

  /* ---------- Start ---------- */
  applyTheme();
  renderClock();
  setInterval(renderClock, 1000);
  renderName();
  renderTimer();
  renderTasks();
  renderLinks();
})();
