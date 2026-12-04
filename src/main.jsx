import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Check,
  CheckCircle2,
  Circle,
  ListTodo,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import "./styles.css";

const starterTasks = [
  { id: 1, title: "Review the weekly roadmap", completed: true, priority: "high" },
  { id: 2, title: "Send project update to the team", completed: false, priority: "medium" },
  { id: 3, title: "Book dentist appointment", completed: false, priority: "low" },
];

const filters = ["All", "Active", "Completed"];

function loadTasks() {
  try {
    const saved = localStorage.getItem("daylist.tasks");
    return saved ? JSON.parse(saved) : starterTasks;
  } catch {
    return starterTasks;
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    localStorage.setItem("daylist.tasks", JSON.stringify(tasks));
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && !task.completed) ||
        (filter === "Completed" && task.completed);
      return matchesFilter && task.title.toLowerCase().includes(query.toLowerCase());
    });
  }, [tasks, filter, query]);

  const completed = tasks.filter((task) => task.completed).length;
  const remaining = tasks.length - completed;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  function addTask(event) {
    event.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setTasks((current) => [
      ...current,
      { id: Date.now(), title, completed: false, priority: "medium" },
    ]);
    setDraft("");
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  function removeTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  const dateLabel = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Daylist home">
          <span className="brand-mark"><Check size={17} strokeWidth={3} /></span>
          <span>Daylist</span>
        </a>
        <div className="date-pill">{dateLabel}</div>
      </header>

      <div className="workspace">
        <section className="hero">
          <p className="eyebrow">TODAY'S FOCUS</p>
          <h1>Make today count.</h1>
          <p className="intro">
            A simple space for the things that matter. Add a task, find your
            focus, and enjoy the momentum.
          </p>
        </section>

        <section className="progress-card" aria-label="Daily progress">
          <div className="progress-copy">
            <div className="progress-icon"><CheckCircle2 size={22} /></div>
            <div>
              <strong>{remaining === 0 && tasks.length ? "Everything is done" : `${remaining} ${remaining === 1 ? "task" : "tasks"} left`}</strong>
              <span>{completed} of {tasks.length} completed</span>
            </div>
          </div>
          <div className="progress-stat">
            <span>{progress}%</span>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </section>

        <form className="add-form" onSubmit={addTask}>
          <Plus size={21} aria-hidden="true" />
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="What needs to be done?"
            aria-label="New task"
          />
          <button type="submit" disabled={!draft.trim()}>Add task</button>
        </form>

        <section className="tasks-section">
          <div className="tasks-toolbar">
            <div className="filters" aria-label="Filter tasks">
              {filters.map((item) => (
                <button
                  className={filter === item ? "filter active" : "filter"}
                  key={item}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="search">
              <Search size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search"
                aria-label="Search tasks"
              />
            </label>
          </div>

          <div className="task-list">
            {visibleTasks.map((task) => (
              <article className={task.completed ? "task completed" : "task"} key={task.id}>
                <button
                  className="check-button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={`${task.completed ? "Mark active" : "Complete"}: ${task.title}`}
                >
                  {task.completed ? <Check size={16} strokeWidth={3} /> : <Circle size={20} />}
                </button>
                <span className="task-title">{task.title}</span>
                <span className={`priority ${task.priority}`}>{task.priority}</span>
                <button
                  className="delete-button"
                  onClick={() => removeTask(task.id)}
                  aria-label={`Delete: ${task.title}`}
                >
                  <Trash2 size={17} />
                </button>
              </article>
            ))}

            {!visibleTasks.length && (
              <div className="empty-state">
                <div><ListTodo size={24} /></div>
                <h2>{query ? "No matching tasks" : filter === "Completed" ? "Nothing completed yet" : "Your list is clear"}</h2>
                <p>{query ? "Try a different search term." : "Add a task above when something comes to mind."}</p>
              </div>
            )}
          </div>
        </section>

        <footer>One thing at a time. You’ve got this.</footer>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
