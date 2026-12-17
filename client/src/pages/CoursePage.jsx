import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCourse } from "../api/courses.js";
import { listTasks, updateTask, deleteTask } from "../api/tasks.js";

export default function CoursePage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mutating, setMutating] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchCourseAndTasks() {
      setLoading(true);
      setError("");
      try {
        const [courseData, taskPage] = await Promise.all([
          getCourse(id),
          listTasks({ course: id, page: 1, limit: 50 })
        ]);
        if (!active) {
          return;
        }
        setCourse(courseData);
        setTasks(taskPage.items);
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    fetchCourseAndTasks();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleStatusChange(taskId, nextStatus) {
    setMutating(true);
    setError("");
    try {
      const updated = await updateTask(taskId, { status: nextStatus });
      setTasks((prev) =>
        prev.map((item) => (item.id === taskId ? updated : item))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setMutating(false);
    }
  }

  async function handleDeleteTask(taskId) {
    setMutating(true);
    setError("");
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((item) => item.id !== taskId));
    } catch (err) {
      setError(err.message);
    } finally {
      setMutating(false);
    }
  }

  return (
    <main>
      <p>
        <Link to="/">Back to all tasks</Link>
      </p>

      {loading ? <p>Loading course...</p> : null}
      {error ? <p role="alert">{error}</p> : null}

      {!loading && course ? (
        <section>
          <h1>
            {course.code} — {course.name}
          </h1>

          <h2>Course Tasks</h2>
          {tasks.length === 0 ? (
            <p>No tasks for this course yet.</p>
          ) : (
            <ul>
              {tasks.map((task) => (
                <li key={task.id}>
                  <strong>{task.title}</strong>{" "}
                  <select
                    value={task.status}
                    disabled={mutating}
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                  >
                    <option value="todo">todo</option>
                    <option value="doing">doing</option>
                    <option value="done">done</option>
                  </select>{" "}
                  <button
                    type="button"
                    disabled={mutating}
                    onClick={() => handleDeleteTask(task.id)}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </main>
  );
}
