//
// API client for the Notes FastAPI backend running on port 3001
//
const API_URL = "http://localhost:3001";

async function checkStatus(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const err = new Error(error.detail || response.statusText || "API Error");
    err.status = response.status;
    err.apiError = error;
    throw err;
  }
  return response.json();
}

// PUBLIC_INTERFACE
export async function fetchNotes() {
  /** Fetch full notes list (sorted by created_at desc) */
  const res = await fetch(`${API_URL}/notes`);
  return checkStatus(res);
}

// PUBLIC_INTERFACE
export async function searchNotes(query) {
  /** Search notes by substring (title or content) */
  const res = await fetch(`${API_URL}/search?query=${encodeURIComponent(query)}`);
  return checkStatus(res);
}

// PUBLIC_INTERFACE
export async function createNote({ title, content }) {
  /** Create a new note */
  const res = await fetch(`${API_URL}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content }),
  });
  if (res.status === 201) return res.json();
  return checkStatus(res);
}

// PUBLIC_INTERFACE
export async function updateNote(id, { title, content }) {
  /** Update note fields (title/content) by id */
  const res = await fetch(`${API_URL}/notes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, content }),
  });
  return checkStatus(res);
}

// PUBLIC_INTERFACE
export async function deleteNote(id) {
  /** Delete note by id */
  const res = await fetch(`${API_URL}/notes/${id}`, {
    method: "DELETE",
  });
  if (res.status !== 204) await checkStatus(res);
  return true;
}

// PUBLIC_INTERFACE
export async function getNote(id) {
  /** Get note by id */
  const res = await fetch(`${API_URL}/notes/${id}`);
  return checkStatus(res);
}
