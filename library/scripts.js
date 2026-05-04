// --- 1. DATEN ---
const myLibrary = [];

// --- 2. KLASSEN ---
class Book {
  constructor(title, author, pages, status) {
    this.id = crypto.randomUUID();
    this.title = title;
    this.author = author;
    this.pages = pages;
    this.status = status;
  }

  info() {
    const isRead = this.status ? "already read" : "not read yet";
    return `${this.title} by ${this.author}, ${this.pages} pages, ${isRead}`;
  }
}

// --- 3. LOGIK (REIN DATEN-BASIERT) ---
function addBookToLibrary(title, author, pages, status) {
  const newBook = new Book(title, author, pages, status);
  myLibrary.push(newBook);
  return newBook;
}

// --- 4. UI-LOGIK (DOM-MANIPULATION) ---
function displayBooks() {
  const tableBody = document.getElementById("library-table");
  if (!tableBody) return;

  tableBody.innerHTML = "";

  myLibrary.forEach((book) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${book.pages}</td>
      <td>
      <input 
        type="checkbox" 
        class="status-checkbox" 
        data-id="${book.id}"
        ${book.status ? "checked" : ""}></input></td>
      <td><button class="delete-btn" data-id="${book.id}">Delete</button></td>
    `;
    tableBody.appendChild(row);
  });
}

function handleDialog() {
  const dialog = document.getElementById("book-dialog");
  const openBtn = document.getElementById("open-dialog");
  const closeBtn = document.getElementById("close-btn");

  openBtn.addEventListener("click", () => {
    dialog.showModal();
  });

  closeBtn.addEventListener("click", () => {
    dialog.close();
    const form = dialog.querySelector("form");
    form.reset();
  });

  dialog.addEventListener("close", () => {
    if (dialog.returnValue !== "cancel" && dialog.returnValue !== "") {
      const title = document.getElementById("input-title").value;
      const author = document.getElementById("input-author").value;
      const pages = document.getElementById("input-pages").value;
      const status = document.getElementById("input-status").checked;

      addBookToLibrary(title, author, pages, status);
      displayBooks();

      const form = dialog.querySelector("form");
      form.reset();
    }
  });
}

function deleteBook() {
  const deleteBtn = document.querySelectorAll(".delete-btn");

  deleteBtn.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const bookId = e.target.getAttribute("data-id");

      const bookIndex = myLibrary.findIndex((book) => book.id === bookId);
      if (bookIndex > -1) {
        myLibrary.splice(bookIndex, 1);
      }

      displayBooks();
    });
  });
}

function toggleStatus() {
  const checkboxes = document.querySelectorAll(".status-checkox");

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", (e) => {
      const bookId = e.target.getAttribute("data-id");
      const book = myLibrary.find((book) => book.id === bookId);

      if (book) {
        book.status = e.target.checked;
      }

      displayBooks();
    });
  });
}

// --- 5. INITIALISIERUNG / EVENT LISTENER ---
// Hier fügen wir Testdaten hinzu und rendern die Tabelle zum ersten Mal
addBookToLibrary("The Hobbit", "Tolkien", 295, "");
addBookToLibrary("Project Hail Mary", "Andy Weir", 480, "checked");

// Diese Funktion startet alles
displayBooks();
handleDialog();
deleteBook();
changeReadStatus();
