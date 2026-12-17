import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listCourses, createCourse, deleteCourse } from "../api/courses.js";
import { listTasks, createTask, updateTask, deleteTask } from "../api/tasks.js";
import CourseManager from "../components/CourseManager.jsx";

export default function TasksPage() {
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const [statusFilter, setStatusFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");

  const [title, setTitle] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [status, setStatus] = useState("todo");
  const [dueDate, setDueDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [taskError, setTaskError] = useState("");
  const [courseError, setCourseError] = useState("");

  async function loadCourses() {
    const data = await listCourses();
    setCourses(data);
    if (data.length > 0) {
      setSelectedCourseId((prev) => prev || data[0].id);
    }
  }

  async function loadTasks({ nextPage = page, nextStatus = statusFilter, nextCourse = courseFilter } = {}) {
    setLoading(true);
    setTaskError("");
    try {
      const data = await listTasks({
        status: nextStatus || undefined,
        course: nextCourse || undefined,
        page: nextPage,
        limit
      });
      setTasks(data.items);
      setTotal(data.total);
      setPage(data.page);
    } catch (err) {
      setTaskError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses().catch((err) => setCourseError(err.message));
  }, []);

  useEffect(() => {
    loadTasks({ nextPage: page, nextStatus: statusFilter, nextCourse: courseFilter });
  }, [page, statusFilter, courseFilter]);

  async function handleCreateCourse(payload) {
    setMutating(true);
    setCourseError("");
    try {
      const created = await createCourse(payload);
      setCourses((prev) => [created, ...prev]);
      setSelectedCourseId((prev) => prev || created.id);
      return true;
    } catch (err) {
      setCourseError(err.message);
      return false;
    } finally {
      setMutating(false);
    }
  }

  async function handleDeleteCourse(courseId) {
    setMutating(true);
    setCourseError("");
    try {
      await deleteCourse(courseId);
      setCourses((prev) => prev.filter((item) => item.id !== courseId));
      if (selectedCourseId === courseId) {
        setSelectedCourseId("");
      }
      if (courseFilter === courseId) {
        setCourseFilter("");
        setPage(1);
      }
    } catch (err) {
      setCourseError(err.message);
    } finally {
      setMutating(false);
    }
  }

  async function handleCreateTask(e) {
    e.preventDefault();
    setMutating(true);
    setTaskError("");
    try {
      const payload = {
        title,
        course: selectedCourseId,
        status
      };
      if (dueDate) {
        payload.dueDate = dueDate;
      }
      await createTask(payload);
      setTitle("");
      setDueDate("");
      await loadTasks({ nextPage: 1 });
    } catch (err) {
      setTaskError(err.message);
    } finally {
      setMutating(false);
    }
  }

  async function handleStatusChange(taskId, nextStatus) {
    setMutating(true);
    setTaskError("");
    try {
      const updated = await updateTask(taskId, { status: nextStatus });
      setTasks((prev) =>
        prev.map((item) => (item.id === taskId ? updated : item))
      );
    } catch (err) {
      setTaskError(err.message);
    } finally {
      setMutating(false);
    }
  }

  async function handleDeleteTask(taskId) {
    setMutating(true);
    setTaskError("");
    try {
      await deleteTask(taskId);
      await loadTasks({ nextPage: page });
    } catch (err) {
      setTaskError(err.message);
    } finally {
      setMutating(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <main>
      <h1>Study Tracker</h1>

      <CourseManager
        courses={courses}
        onCreateCourse={handleCreateCourse}
        onDeleteCourse={handleDeleteCourse}
        busy={mutating}
        errorMessage={courseError}
      />

      <hr />

      <section>
        <h2>Create Task</h2>
        <form onSubmit={handleCreateTask}>
          <label>
            Title
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Finish router unit checks"
              required
            />
          </label>

          <label>
            Course
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              required
            >
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="todo">todo</option>
              <option value="doing">doing</option>
              <option value="done">done</option>
            </select>
          </label>

          <label>
            Due Date
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>

          <button type="submit" disabled={mutating}>
            Add Task
          </button>
        </form>
      </section>

      <hr />

      <section>
        <h2>Tasks</h2>

        <div>
          <label>
            Filter by Status
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              <option value="todo">todo</option>
              <option value="doing">doing</option>
              <option value="done">done</option>
            </select>
          </label>

          <label>
            Filter by Course
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {taskError ? <p role="alert">{taskError}</p> : null}
        {loading ? <p>Loading tasks...</p> : null}

        {!loading && tasks.length === 0 ? <p>No tasks found.</p> : null}

        <ul>
          {tasks.map((task) => {
            const courseObj =
              task.course && typeof task.course === "object" ? task.course : null;
            const courseId = courseObj ? courseObj.id : task.course;
            return (
              <li key={task.id}>
                <strong>{task.title}</strong>{" "}
                {courseId ? (
                  <Link to={`/courses/${encodeURIComponent(courseId)}`}>
                    [{courseObj ? courseObj.code : courseId}]
                  </Link>
                ) : null}{" "}
                <select
                  aria-label={`Status for ${task.title}`}
                  value={task.status}
                  disabled={mutating}
                  onChange={(e) => handleStatusChange(task.id, e.target.value)}
                >
                  <option value="todo">todo</option>
                  <option value="doing">doing</option>
                  <option value="done">done</option>
                </select>{" "}
                {task.dueDate ? (
                  <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                ) : null}{" "}
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => handleDeleteTask(task.id)}
                >
                  Delete
                </button>
              </li>
            );
          })}
        </ul>

        <div>
          <button
            type="button"
            disabled={loading || page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages} (Total: {total})
          </span>
          <button
            type="button"
            disabled={loading || page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </section>
    </main>
  );
}
