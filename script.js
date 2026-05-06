const STORAGE_KEY = "smart-notes-app";
let notes = loadNotes();
let trash = loadTrash();
let isTrashView = false;

const notesGrid = document.getElementById("notesGrid");
const noteModal = document.getElementById("noteModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");
const noteForm = document.getElementById("noteForm");
const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const searchInput = document.getElementById("searchInput");
const toggleTrashBtn = document.getElementById("toggleTrashBtn");

function loadNotes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

function loadTrash() {
  const saved = localStorage.getItem(STORAGE_KEY + "-trash");
  return saved ? JSON.parse(saved) : [];
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function saveTrash() {
  localStorage.setItem(STORAGE_KEY + "-trash", JSON.stringify(trash));
}

function openModal() {
  noteForm.reset();
  noteModal.classList.add("modal-visible");
  noteModal.setAttribute("aria-hidden", "false");
  noteTitle.focus();
}

function closeModal() {
  noteModal.classList.remove("modal-visible");
  noteModal.setAttribute("aria-hidden", "true");
}

function createNoteCard(note) {
  const card = document.createElement("article");
  card.className = "note-card";

  const header = document.createElement("header");
  const title = document.createElement("h3");
  title.textContent = note.title;
  header.appendChild(title);

  if (note.pinned && !isTrashView) {
    const badge = document.createElement("span");
    badge.className = "note-badge";
    badge.textContent = "📌 Penting";
    header.appendChild(badge);
  }

  const description = document.createElement("p");
  description.textContent = note.content;

  const meta = document.createElement("div");
  meta.className = "note-meta";
  const date = document.createElement("span");
  date.textContent = new Date(note.createdAt).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  meta.appendChild(date);

  if (isTrashView) {
    const deletedDate = document.createElement("span");
    deletedDate.textContent =
      "Dihapus: " +
      new Date(note.deletedAt).toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    meta.appendChild(deletedDate);
  }

  const actions = document.createElement("div");
  actions.className = "note-actions";

  if (isTrashView) {
    const restoreButton = document.createElement("button");
    restoreButton.className = "btn btn-primary";
    restoreButton.textContent = "Pulihkan";
    restoreButton.addEventListener("click", () => restoreNote(note.id));

    const permanentDeleteButton = document.createElement("button");
    permanentDeleteButton.className = "btn btn-danger";
    permanentDeleteButton.textContent = "Hapus Permanen";
    permanentDeleteButton.addEventListener("click", () =>
      permanentDeleteNote(note.id),
    );

    actions.append(restoreButton, permanentDeleteButton);
  } else {
    const pinButton = document.createElement("button");
    pinButton.className = "btn btn-secondary";
    pinButton.textContent = note.pinned ? "Batal Pin" : "Pin";
    pinButton.addEventListener("click", () => togglePin(note.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "btn btn-danger";
    deleteButton.textContent = "Hapus";
    deleteButton.addEventListener("click", () => deleteNote(note.id));

    actions.append(pinButton, deleteButton);
  }

  card.append(header, description, meta, actions);

  return card;
}

function renderNotes(filter = "") {
  const query = filter.trim().toLowerCase();
  notesGrid.innerHTML = "";

  const currentNotes = isTrashView ? trash : notes;
  const filteredNotes = currentNotes
    .filter((note) => {
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
      );
    })
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt,
    );

  if (filteredNotes.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    emptyState.textContent = query
      ? `Tidak ada ${isTrashView ? "catatan di tong sampah" : "catatan"} yang cocok dengan pencarian.`
      : isTrashView
        ? "Tong sampah kosong."
        : "Belum ada catatan. Klik tombol 'Buat Catatan' untuk menambahkan.";
    notesGrid.appendChild(emptyState);
    return;
  }

  filteredNotes.forEach((note) => {
    notesGrid.appendChild(createNoteCard(note));
  });
}

function addNote(event) {
  event.preventDefault();
  const title = noteTitle.value.trim();
  const content = noteContent.value.trim();

  if (!title || !content) {
    alert("Judul dan isi catatan tidak boleh kosong.");
    return;
  }

  notes.unshift({
    id: Date.now().toString(),
    title,
    content,
    pinned: false,
    createdAt: Date.now(),
  });

  saveNotes();
  renderNotes(searchInput.value);
  closeModal();
}

function deleteNote(id) {
  const noteToDelete = notes.find((note) => note.id === id);
  if (noteToDelete) {
    noteToDelete.deletedAt = Date.now();
    trash.unshift(noteToDelete);
    notes = notes.filter((note) => note.id !== id);
    saveNotes();
    saveTrash();
    renderNotes(searchInput.value);
  }
}

function togglePin(id) {
  notes = notes.map((note) =>
    note.id === id ? { ...note, pinned: !note.pinned } : note,
  );
  saveNotes();
  renderNotes(searchInput.value);
}

function restoreNote(id) {
  const noteToRestore = trash.find((note) => note.id === id);
  if (noteToRestore) {
    delete noteToRestore.deletedAt;
    notes.unshift(noteToRestore);
    trash = trash.filter((note) => note.id !== id);
    saveNotes();
    saveTrash();
    renderNotes(searchInput.value);
  }
}

function permanentDeleteNote(id) {
  trash = trash.filter((note) => note.id !== id);
  saveTrash();
  renderNotes(searchInput.value);
}

function toggleTrashView() {
  isTrashView = !isTrashView;
  toggleTrashBtn.textContent = isTrashView ? "📝 Catatan" : "🗑️ Tong Sampah";
  openModalBtn.style.display = isTrashView ? "none" : "inline-block";
  renderNotes(searchInput.value);
}

openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", closeModal);
noteForm.addEventListener("submit", addNote);
searchInput.addEventListener("input", (event) => {
  renderNotes(event.target.value);
});
toggleTrashBtn.addEventListener("click", toggleTrashView);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
  }
});

renderNotes();
