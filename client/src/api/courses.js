import { request } from "./request.js";

export function listCourses() {
  return request("/api/courses");
}

export function getCourse(id) {
  return request(`/api/courses/${encodeURIComponent(id)}`);
}

export function createCourse(payload) {
  return request("/api/courses", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateCourse(id, payload) {
  return request(`/api/courses/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export function deleteCourse(id) {
  return request(`/api/courses/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
}
