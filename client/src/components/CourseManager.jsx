import { useState } from "react";

export default function CourseManager({
  courses,
  onCreateCourse,
  onDeleteCourse,
  busy,
  errorMessage
}) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onCreateCourse({ name, code });
    if (ok) {
      setName("");
      setCode("");
    }
  }

  return (
    <section>
      <h2>Courses</h2>

      <form onSubmit={handleSubmit}>
        <label>
          Course Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Web Programming"
            required
          />
        </label>
        <label>
          Course Code
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="WEB301"
            required
          />
        </label>
        <button type="submit" disabled={busy}>
          Add Course
        </button>
      </form>

      {errorMessage ? <p role="alert">{errorMessage}</p> : null}

      <ul>
        {courses.map((course) => (
          <li key={course.id}>
            <a href={`/courses/${encodeURIComponent(course.id)}`}>
              {course.code} — {course.name}
            </a>{" "}
            <button
              type="button"
              disabled={busy}
              onClick={() => onDeleteCourse(course.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
