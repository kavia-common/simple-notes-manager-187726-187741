import React, { useEffect, useState, useCallback } from "react";
import {
  fetchNotes,
  searchNotes,
  createNote,
  updateNote,
  deleteNote,
  getNote,
} from "./api";
import { useDebouncedCallback } from "./utils";
import "./App.css";

// -- Theme accent CSS variables --
const ACCENT_BLUE = "#3b82f6"; // primary
const ACCENT_CYAN = "#06b6d4"; // success

// -- Simple styling overrides for accent colors and layout --
const rootStyles = `
:root {
  --accent-blue: ${ACCENT_BLUE};
  --accent-cyan: ${ACCENT_CYAN};
}
.notes-header {
  background: var(--accent-blue);
  color: #fff;
  padding: 1.7rem 0 1.1rem 0;
  text-align: center;
  font-weight: 700;
  font-size: 2rem;
  letter-spacing: -1px;
  margin-bottom: 0.5rem;
  border-radius: 0 0 16px 16px;
  box-shadow: 0 2px 6px rgba(59,130,246,0.07);
}
.notes-container {
  max-width: 620px;
  margin: 0 auto;
  padding: 2.2rem 1.4rem 3rem 1.4rem;
}
.search-bar {
  display: flex; gap: 0.6rem; align-items: center;
  margin-bottom: 1.5rem;
}
.search-bar input {
  flex: 1 1 auto;
  border: 1.5px solid var(--accent-blue);
  border-radius: 6px;
  padding: 0.7em 1em;
  font-size: 1rem;
}
.notes-list {
  background: var(--bg-secondary, #f8fafc);
  border-radius: 10px;
  padding: 1.1em;
  box-shadow: 0 0.8px 2.5px rgba(59,130,246,0.04);
  margin-bottom: 2rem;
}
.note-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  border-bottom: 1px solid #e9ecef;
  padding: 0.55em 0;
  transition: background 0.15s;
}
.note-row:last-child {
  border-bottom: none;
}
.note-title {
  font-size: 1.09em;
  color: var(--accent-blue);
  font-weight: 600;
}
.note-content {
  display: block;
  color: #444;
  opacity: 0.93;
  font-size: 0.96em;
  white-space: pre-line;
  margin-top: 0.15em;
}
.note-meta {
  font-size: 0.83em;
  color: #64748b;
  margin-top: 2px;
}
.note-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-left: 1.5em;
}
.icon-btn {
  background: none;
  border: none;
  color: var(--accent-cyan);
  font-size: 1.25em;
  cursor: pointer;
  padding: 3px 6px;
  border-radius: 4px;
  transition: background 0.14s;
}
.icon-btn:hover {
  background: #eaf6fb;
}
.icon-btn.delete {
  color: #e11d48;
  background: none;
}
.icon-btn.delete:hover {
  background: #fff0f3;
}
.create-edit-form {
  background: #f7fafd;
  border-radius: 9px;
  border: 1.5px solid var(--accent-cyan);
  padding: 1.15em 1.2em 1.2em 1.2em;
  margin-bottom: 2.1em;
}
.form-row {
  display: flex;
  flex-direction: column;
  margin-bottom: 1.2em;
}
.form-row label {
  font-weight: 500;
  letter-spacing: 0;
  font-size: 1.04em;
  margin-bottom: 0.3em;
  color: #0d3038;
}
.form-row input,
.form-row textarea {
  border: 1.4px solid #bfe9fa;
  border-radius: 5px;
  padding: 0.7em 0.95em;
  font-size: 1em;
  resize: none;
}
.form-row textarea {
  min-height: 3.2em;
  max-height: 7em;
}
.form-buttons {
  display: flex;
  gap: 0.8em;
}
.btn-main {
  background: var(--accent-blue);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1.09em;
  padding: 0.7em 1.5em;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.14s;
}
.btn-main:hover { background: #2563eb; }
.btn-sec {
  background: var(--accent-cyan);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1.09em;
  padding: 0.7em 1.5em;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.14s;
}
.btn-sec:hover { background: #0891b2; }
.err-msg {
  background: #fed7d7;
  color: #c02636;
  border: 1px solid #fca5a5;
  border-radius: 5px;
  padding: 0.7em 0.5em;
  margin: 1rem 0 1rem 0;
  font-size: 1em;
}
.loading-indicator {
  text-align: center;
  color: var(--accent-blue);
  font-size: 1.12em;
  font-weight: 500;
  margin: 2rem 0 2rem 0;
}
@media (max-width: 680px) {
  .notes-container { padding: 1.2rem 2vw; }
  .notes-header { font-size: 1.33rem; }
  .create-edit-form { padding: 12px; }
  .notes-list { padding: 8px; }
}
`;

// Inject rootStyles
if (typeof document !== "undefined" && !document.getElementById("notes-theme-style")) {
  const style = document.createElement("style");
  style.id = "notes-theme-style";
  style.innerHTML = rootStyles;
  document.head.append(style);
}

// ----------- COMPONENTS -----------

function formatDate(dt) {
  if (!dt) return "";
  const d = new Date(dt);
  if (!isFinite(d.valueOf())) return dt;
  return d.toLocaleString([], { year: "2-digit", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });
}

// -- Note List Component --
function NotesList({ notes, onEdit, onDelete }) {
  if (!notes || !Array.isArray(notes)) return null;
  return (
    <div className="notes-list" aria-label="notes list">
      {notes.length === 0 ? (
        <div style={{ color: "#64748b", textAlign: "center", padding: 16 }}>No notes found.</div>
      ) : (
        notes.map((n) => (
          <div className="note-row" key={n.id}>
            <div style={{ flex: 1 }}>
              <span className="note-title">{n.title}</span>
              <span className="note-meta" title="Updated">{'  '}{formatDate(n.updated_at)}</span>
              <div className="note-content">{n.content.length > 220 ? n.content.substring(0, 217) + "..." : n.content}</div>
            </div>
            <div className="note-actions" aria-label={`actions for ${n.title}`}>
              <button className="icon-btn" title="Edit" onClick={() => onEdit(n)}>
                <span role="img" aria-label="edit">&#x270E;</span>
              </button>
              <button className="icon-btn delete" title="Delete" onClick={() => onDelete(n.id)}>
                <span role="img" aria-label="delete">&#x2716;</span>
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// -- Create-Edit Note Form --
function NoteForm({ initial, onSave, onCancel, loading }) {
  const [title, setTitle] = useState(initial ? initial.title : "");
  const [content, setContent] = useState(initial ? initial.content : "");

  // Reset fields when initial changes
  useEffect(() => {
    setTitle(initial ? initial.title : "");
    setContent(initial ? initial.content : "");
  }, [initial]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title: title.trim(), content: content.trim() });
  };

  return (
    <form className="create-edit-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label htmlFor="note-title">Title</label>
        <input id="note-title" maxLength={60} required value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="form-row">
        <label htmlFor="note-content">Content</label>
        <textarea id="note-content" required minLength={1} maxLength={1024}
          value={content} onChange={(e) => setContent(e.target.value)} />
      </div>
      <div className="form-buttons">
        <button className="btn-main" type="submit" disabled={loading}>
          {loading ? "Saving..." : initial ? "Update" : "Add Note"}
        </button>
        {initial && (
          <button className="btn-sec" type="button" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

// -- Search Input Component --
function SearchBar({ query, setQuery, loading }) {
  return (
    <div className="search-bar">
      <input
        aria-label="Search notes"
        placeholder="🔍 Search notes..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        disabled={loading}
      />
      {loading && <span style={{ color: ACCENT_CYAN }}>⏳</span>}
    </div>
  );
}

// ----------- MAIN APP -----------

function App() {
  // Global state: notes[], loading, error, editingNote, search
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");
  const [editing, setEditing] = useState(null); // note obj for editing, or null/new
  const [search, setSearch] = useState("");
  const [searching, setSearching] = useState(false);

  // Fetch all notes initially and after create/edit/delete
  const reloadNotes = useCallback(() => {
    setLoading(true);
    setErrMsg("");
    fetchNotes()
      .then((data) => {
        setNotes(data);
        setFilteredNotes(data);
        setLoading(false);
      })
      .catch((err) => {
        setErrMsg(err.message || "Failed to load notes");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    reloadNotes();
  }, [reloadNotes]);

  // -- Handle Search with debounce --
  const debouncedSearch = useDebouncedCallback((query) => {
    if (!query) {
      setFilteredNotes(notes);
      setSearching(false);
      return;
    }
    setSearching(true);
    searchNotes(query)
      .then((result) => {
        setFilteredNotes(result);
        setSearching(false);
      })
      .catch((e) => {
        setErrMsg(e.message || "Could not search notes");
        setSearching(false);
      });
  }, 390, [notes]);

  useEffect(() => { debouncedSearch(search); }, [search, debouncedSearch, notes]);

  // --- CRUD Handlers ---
  const handleSave = (data) => {
    setErrMsg("");
    setLoading(true);
    const f = editing ? updateNote(editing.id, data) : createNote(data);
    Promise.resolve(f)
      .then(() => {
        setEditing(null);
        setSearch("");
        reloadNotes();
      })
      .catch((e) => {
        setErrMsg(e.apiError?.detail || e.message || "Failed to save");
        setLoading(false);
      });
  };
  const handleEdit = (note) => setEditing(note);
  const handleCancel = () => setEditing(null);

  const handleDelete = (id) => {
    if (!window.confirm("Delete this note?")) return;
    setLoading(true);
    setErrMsg("");
    deleteNote(id)
      .then(() => {
        setSearch("");
        reloadNotes();
      })
      .catch((e) => {
        setErrMsg(e.message || "Delete failed.");
        setLoading(false);
      });
  };

  return (
    <div>
      <header className="notes-header">
        📝 Notes App
        <div style={{ fontWeight: 400, fontSize: "1rem", marginTop: 7, opacity: 0.78 }}>
          Create, search, edit, and manage your notes!
        </div>
      </header>
      <main className="notes-container">
        <SearchBar query={search} setQuery={setSearch} loading={searching} />
        {errMsg && <div className="err-msg" aria-live="assertive">{errMsg}</div>}
        {loading && <div className="loading-indicator">Loading...</div>}
        {!loading && (
          <>
            <NoteForm
              initial={editing}
              key={editing ? editing.id : "new"}
              onSave={handleSave}
              onCancel={handleCancel}
              loading={loading}
            />
            <NotesList
              notes={filteredNotes}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
