const API = "/api";

const COLORS = [
  { hex: "#fef9c3", label: "Yellow" },
  { hex: "#dbeafe", label: "Blue" },
  { hex: "#dcfce7", label: "Green" },
  { hex: "#fce7f3", label: "Pink" },
  { hex: "#ede9fe", label: "Purple" },
  { hex: "#ffedd5", label: "Orange" },
  { hex: "#f0fdf4", label: "Mint" },
  { hex: "#ffffff", label: "White" },
];

let selectedColor = COLORS[0].hex;

// ── Build Color Picker ────────────────────────────────────────────────────────
function buildColorPicker() {
  const colorRow = document.getElementById("color-row");
  COLORS.forEach(c => {
    const btn = document.createElement("button");
    btn.className = "color-btn" + (c.hex === selectedColor ? " active" : "");
    btn.style.background = c.hex;
    btn.title = c.label;
    btn.onclick = () => {
      selectedColor = c.hex;
      document.querySelectorAll(".color-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    };
    colorRow.appendChild(btn);
  });
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function showToast(msg, type = "success") {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = `show ${type}`;
  setTimeout(() => { t.className = ""; }, 3000);
}

// ── Escape HTML ───────────────────────────────────────────────────────────────
function escHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Render Notes ──────────────────────────────────────────────────────────────
function noteCard(n) {
  const bg = n.color || "#ffffff";
  return `
    <div class="note-card" style="background:${bg};" id="note-${n.id}">
      <div class="note-card-title">${escHtml(n.title)}</div>
      <div class="note-card-content">${escHtml(n.content)}</div>
      <div class="note-card-footer">
        <span class="note-date">🕐 ${n.created_at}</span>
        <button class="delete-btn" onclick="deleteNote(${n.id})">🗑 Delete</button>
      </div>
    </div>`;
}

function renderNotes(notes) {
  const container = document.getElementById("notes-container");
  if (notes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="icon">🗒️</div>
        <h3>No notes yet</h3>
        <p>Add your first note using the form above.</p>
      </div>`;
    return;
  }
  container.innerHTML = `<div class="notes-grid">${notes.map(noteCard).join("")}</div>`;
}

// ── Fetch All Notes ───────────────────────────────────────────────────────────
async function fetchNotes() {
  try {
    const res = await fetch(`${API}/notes`);
    if (!res.ok) throw new Error("API error");
    const notes = await res.json();
    renderNotes(notes);
    document.getElementById("status-text").textContent = "All systems online";
    document.getElementById("note-count").textContent =
      notes.length === 1 ? "1 note" : `${notes.length} notes`;
  } catch (err) {
    document.getElementById("status-text").textContent = "Backend offline";
    document.getElementById("notes-container").innerHTML = `
      <div class="empty-state">
        <div class="icon">⚠️</div>
        <h3>Could not connect to the backend</h3>
        <p>Make sure all Docker containers are running.</p>
      </div>`;
    document.getElementById("note-count").textContent = "—";
  }
}

// ── Add Note ──────────────────────────────────────────────────────────────────
async function addNote() {
  const title   = document.getElementById("title").value.trim();
  const content = document.getElementById("content").value.trim();

  if (!title || !content) {
    showToast("Please fill in both title and content.", "error");
    return;
  }

  const btn = document.getElementById("add-btn");
  btn.disabled    = true;
  btn.textContent = "Saving…";

  try {
    const res = await fetch(`${API}/notes`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ title, content, color: selectedColor }),
    });
    if (!res.ok) throw new Error("Failed to create note");
    document.getElementById("title").value   = "";
    document.getElementById("content").value = "";
    showToast("Note added! ✓");
    await fetchNotes();
  } catch (err) {
    showToast("Error adding note.", "error");
  } finally {
    btn.disabled   = false;
    btn.innerHTML  = "<span>＋</span> Add Note";
  }
}

// ── Delete Note ───────────────────────────────────────────────────────────────
async function deleteNote(id) {
  const card = document.getElementById(`note-${id}`);
  if (card) { card.style.opacity = "0.4"; card.style.pointerEvents = "none"; }

  try {
    const res = await fetch(`${API}/notes/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Delete failed");
    showToast("Note deleted.");
    await fetchNotes();
  } catch (err) {
    if (card) { card.style.opacity = "1"; card.style.pointerEvents = "auto"; }
    showToast("Error deleting note.", "error");
  }
}

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  buildColorPicker();
  fetchNotes();

  // Ctrl+Enter shortcut to submit
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") addNote();
  });
});
