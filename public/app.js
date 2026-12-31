const menuToggle = document.querySelector("#menuToggle");
const sidebar = document.querySelector("#sidebar");

if (menuToggle && sidebar) {
  menuToggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  document.addEventListener("click", (event) => {
    if (window.innerWidth <= 820 && sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) && !menuToggle.contains(event.target)) {
      sidebar.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

const todayLabel = document.querySelector("#todayLabel");
if (todayLabel) {
  todayLabel.textContent = new Intl.DateTimeFormat("en", {
    weekday: "long", month: "long", day: "numeric"
  }).format(new Date()).toUpperCase();
}

// Phase 2: browser-persisted task management.
const STORAGE_KEY = "daymark.tasks.v1";
const sampleTasks = [
  { id: "sample-1", title: "Review project proposal", description: "Check the latest project notes and next steps.", dueDate: "", completed: true, createdAt: Date.now() - 5000 },
  { id: "sample-2", title: "Read 20 pages of a book", description: "", dueDate: "", completed: true, createdAt: Date.now() - 4000 },
  { id: "sample-3", title: "Finish homepage wireframe", description: "Complete the main dashboard layout.", dueDate: new Date().toISOString().slice(0, 10), completed: false, createdAt: Date.now() - 3000 },
  { id: "sample-4", title: "Practise JavaScript for 30 min", description: "", dueDate: "", completed: false, createdAt: Date.now() - 2000 },
  { id: "sample-5", title: "Organise weekly notes", description: "", dueDate: "", completed: false, createdAt: Date.now() - 1000 }
];

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleTasks));
      return sampleTasks;
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(task =>
      task && typeof task.id === "string" && typeof task.title === "string" &&
      typeof task.completed === "boolean"
    ) : [];
  } catch (error) {
    console.error("Could not load Daymark tasks:", error);
    return [];
  }
}

let tasks = loadTasks();
let activeFilter = "all";

const taskList = document.querySelector("#taskList");
const taskDialog = document.querySelector("#taskDialog");
const taskForm = document.querySelector("#taskForm");
const taskTitle = document.querySelector("#taskTitle");
const taskDescription = document.querySelector("#taskDescription");
const taskDueDate = document.querySelector("#taskDueDate");
const taskFormError = document.querySelector("#taskFormError");

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error("Could not save Daymark tasks:", error);
    if (taskFormError) taskFormError.textContent = "Your browser could not save this task. Check available storage and try again.";
    return false;
  }
}

function dateLabel(value) {
  if (!value) return "No due date";
  const date = new Date(value + "T00:00:00");
  if (Number.isNaN(date.getTime())) return "No due date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function renderTasks() {
  if (!taskList) return;
  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;
  const today = new Date().toISOString().slice(0, 10);
  const dueToday = tasks.filter(task => !task.completed && task.dueDate === today).length;
  const values = {
    totalTasksValue: tasks.length,
    completedTasksValue: completed,
    pendingTasksValue: pending,
    dueTodayValue: dueToday,
    headingTaskCount: tasks.length,
    allTabCount: tasks.length,
    pendingTabCount: pending,
    completedTabCount: completed
  };
  Object.entries(values).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = String(value).padStart(id.includes("Value") ? 2 : 1, "0");
  });

  const visibleTasks = tasks.filter(task =>
    activeFilter === "all" ||
    (activeFilter === "pending" && !task.completed) ||
    (activeFilter === "completed" && task.completed)
  );

  taskList.replaceChildren();
  if (!visibleTasks.length) {
    const empty = document.createElement("div");
    empty.className = "empty-tasks";
    empty.textContent = activeFilter === "all" ? "No tasks yet. Add your first task to get started." :
      activeFilter === "pending" ? "You're all caught up. No pending tasks." : "No completed tasks yet.";
    taskList.append(empty);
  }

  visibleTasks.forEach(task => {
    const row = document.createElement("article");
    row.className = "task-row";
    const check = document.createElement("button");
    check.type = "button";
    check.className = "task-check" + (task.completed ? " done" : "");
    check.textContent = task.completed ? "✓" : "";
    check.setAttribute("aria-label", task.completed ? "Mark task as pending" : "Mark task as completed");
    check.setAttribute("aria-pressed", String(task.completed));
    check.addEventListener("click", () => toggleTask(task.id));

    const copy = document.createElement("div");
    copy.className = "task-copy";
    const title = document.createElement("strong");
    title.textContent = task.title;
    if (task.completed) title.classList.add("completed-title");
    const detail = document.createElement("span");
    detail.textContent = task.description ? task.description : (task.dueDate ? "Due " + dateLabel(task.dueDate) : "No description");
    copy.append(title, detail);

    const due = document.createElement("span");
    due.className = "task-due";
    due.textContent = task.dueDate ? dateLabel(task.dueDate) : "Anytime";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-delete";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete " + task.title);
    remove.addEventListener("click", () => deleteTask(task.id));

    row.append(check, copy, due, remove);
    taskList.append(row);
  });

  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const ring = document.querySelector(".ring-value");
  const ringText = document.querySelector(".ring-label strong");
  if (ring) ring.style.strokeDasharray = (301.6 * percent / 100) + " 301.6";
  if (ringText) ringText.innerHTML = percent + "<span>%</span>";
  const ringSvg = document.querySelector(".progress-ring svg");
  if (ringSvg) ringSvg.setAttribute("aria-label", percent + " percent complete");
  const progressCaption = document.querySelector(".progress-caption span");
  if (progressCaption) progressCaption.textContent = completed + " out of " + tasks.length + " tasks completed.";
  const legend = document.querySelectorAll(".progress-legend span b");
  if (legend[0]) legend[0].textContent = completed;
  if (legend[1]) legend[1].textContent = pending;
  const feedback = document.querySelector("#taskFeedback");
  if (feedback) feedback.innerHTML = tasks.length
    ? '<span class="bottom-check">✓</span> ' + (pending ? "One step at a time. Keep your momentum going!" : "All tasks completed. Great work!")
    : '<span class="bottom-check">✓</span> Add a task to start building momentum.';
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  if (saveTasks()) renderTasks();
}

function deleteTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  if (!window.confirm('Delete "' + task.title + '"?')) return;
  tasks = tasks.filter(item => item.id !== id);
  if (saveTasks()) renderTasks();
}

function openTaskDialog() {
  taskForm.reset();
  taskFormError.textContent = "";
  taskDialog.showModal();
  taskTitle.focus();
}

document.querySelector("#addTaskButton")?.addEventListener("click", openTaskDialog);
document.querySelector("#closeTaskDialog")?.addEventListener("click", () => taskDialog.close());
document.querySelector("#cancelTask")?.addEventListener("click", () => taskDialog.close());
taskDialog?.addEventListener("click", event => {
  if (event.target === taskDialog) taskDialog.close();
});

taskForm?.addEventListener("submit", event => {
  event.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) {
    taskFormError.textContent = "Please enter a task title.";
    taskTitle.focus();
    return;
  }
  const task = {
    id: window.crypto?.randomUUID ? crypto.randomUUID() : "task-" + Date.now() + "-" + Math.random().toString(16).slice(2),
    title,
    description: taskDescription.value.trim(),
    dueDate: taskDueDate.value,
    completed: false,
    createdAt: Date.now()
  };
  tasks.unshift(task);
  if (saveTasks()) {
    activeFilter = "all";
    document.querySelectorAll(".task-tab").forEach(tab => {
      const selected = tab.dataset.filter === "all";
      tab.classList.toggle("selected", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
    renderTasks();
    taskDialog.close();
  } else {
    tasks.shift();
  }
});

document.querySelectorAll(".task-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    activeFilter = tab.dataset.filter || "all";
    document.querySelectorAll(".task-tab").forEach(item => {
      const selected = item === tab;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-selected", String(selected));
    });
    renderTasks();
  });
});
document.querySelector("#viewAllTasks")?.addEventListener("click", () => {
  const allTab = document.querySelector('.task-tab[data-filter="all"]');
  allTab?.click();
  taskList?.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

renderTasks();
