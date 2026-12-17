import { request } from "./request.js";

export function listTasks({ status, course, page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams();
  if (status) {
    params.set("status", status);
  }
  if (course) {
    params.set("course", course);
  }
  if (page) {
    params.set("page", String(page));
  }
  if (limit) {
    params.set("limit", String(limit));
  }

  const queryString = params.toString();
  const url = queryString ? `/api/tasks?${queryString}` : "/api/tasks";
  return request(url);
}

export function createTask(payload) {
  return request("/api/tasks", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateTask(id, payload) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export function deleteTask(id) {
  return request(`/api/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
}
