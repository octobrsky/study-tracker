export async function request(url, options = {}) {
  const headers = new Headers(options.headers || {});

  if (
    options.body !== undefined &&
    options.body !== null &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }
  }

  if (!response.ok) {
    const serverMessage =
      data && data.error && typeof data.error.message === "string"
        ? data.error.message
        : data && typeof data.message === "string"
          ? data.message
          : `Request failed with status ${response.status}`;
    const err = new Error(serverMessage);
    err.status = response.status;
    err.details = data && data.error ? data.error.details : undefined;
    throw err;
  }

  return data;
}
