import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, updateDoc,
} from "firebase/firestore";
import { auth, db } from "./firebase-config.js";

const form = document.querySelector("#book-form");
const tableBody = document.querySelector("#books-table-body");
const message = document.querySelector("#admin-message");
const logoutBtn = document.querySelector("#logout-button");

function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = isError
    ? "mb-4 rounded-lg border border-danger bg-red-50 px-4 py-3 text-danger"
    : "mb-4 rounded-lg border border-green-600 bg-green-50 px-4 py-3 text-green-700";
}

function makeCell(text) {
  const td = document.createElement("td");
  td.className = "border-b border-accent px-3 py-3";
  td.textContent = text ?? "";
  return td;
}

async function loadBooks() {
  tableBody.replaceChildren();
  const snapshot = await getDocs(collection(db, "books"));

  if (snapshot.empty) {
    const row = document.createElement("tr");
    const cell = makeCell("Книг пока нет");
    cell.colSpan = 5;
    row.append(cell);
    tableBody.append(row);
    return;
  }

  snapshot.forEach((bookDoc) => {
    const book = bookDoc.data();
    const row = document.createElement("tr");
    row.append(
      makeCell(book.title),
      makeCell(book.author),
      makeCell(String(book.year ?? "")),
      makeCell(book.genre),
    );

    const actions = document.createElement("td");
    actions.className = "border-b border-accent px-3 py-3 whitespace-nowrap";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Изменить";
    edit.className = "mr-3 font-semibold text-primary hover:underline";
    edit.addEventListener("click", () => startInlineEdit(row, bookDoc.id, book));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Удалить";
    remove.className = "font-semibold text-danger hover:underline";
    remove.addEventListener("click", async () => {
      if (!confirm("Удалить эту книгу?")) return;
      try {
        await deleteDoc(doc(db, "books", bookDoc.id));
        await loadBooks();
        showMessage("Книга удалена");
      } catch (error) {
        console.error(error);
        showMessage("Не удалось удалить книгу", true);
      }
    });

    actions.append(edit, remove);
    row.append(actions);
    tableBody.append(row);
  });
}

function startInlineEdit(row, id, book) {
  row.replaceChildren();
  const fields = ["title", "author", "year", "genre"];

  for (const field of fields) {
    const td = document.createElement("td");
    td.className = "border-b border-accent px-2 py-2";
    const input = document.createElement("input");
    input.className = "w-full min-w-20 rounded border border-accent px-2 py-2";
    input.value = book[field] ?? "";
    input.setAttribute("aria-label", field);
    td.append(input);
    row.append(td);
  }

  const actions = document.createElement("td");
  actions.className = "border-b border-accent px-3 py-2";
  const save = document.createElement("button");
  save.type = "button";
  save.textContent = "✓ Сохранить";
  save.className = "font-semibold text-green-700 hover:underline";
  save.addEventListener("click", async () => {
    const inputs = [...row.querySelectorAll("input")];
    const updated = {
      title: inputs[0].value.trim(),
      author: inputs[1].value.trim(),
      year: Number(inputs[2].value),
      genre: inputs[3].value.trim(),
    };

    if (!updated.title || !updated.author || !updated.genre ||
        !Number.isInteger(updated.year) || updated.year < 0) {
      showMessage("Заполните все поля корректно", true);
      return;
    }

    save.disabled = true;
    try {
      await updateDoc(doc(db, "books", id), updated);
      await loadBooks();
      showMessage("Изменения сохранены");
    } catch (error) {
      console.error(error);
      showMessage("Не удалось сохранить изменения", true);
      save.disabled = false;
    }
  });
  actions.append(save);
  row.append(actions);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const book = {
    title: form.title.value.trim(),
    author: form.author.value.trim(),
    year: Number(form.year.value),
    genre: form.genre.value.trim(),
  };

  if (!book.title || !book.author || !book.genre ||
      !Number.isInteger(book.year) || book.year < 0) {
    showMessage("Заполните все поля корректно", true);
    return;
  }

  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    await addDoc(collection(db, "books"), book);
    form.reset();
    await loadBooks();
    showMessage("Книга добавлена");
  } catch (error) {
    console.error(error);
    showMessage("Не удалось добавить книгу. Проверьте права Firestore", true);
  } finally {
    submit.disabled = false;
  }
});

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "./index.html";
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "./index.html";
    return;
  }

  try {
    const userSnap = await getDoc(doc(db, "users", user.uid));
    if (!userSnap.exists() || userSnap.data().role !== "admin") {
      await signOut(auth);
      window.location.href = "./index.html";
      return;
    }
    await loadBooks();
  } catch (error) {
    console.error(error);
    showMessage("Не удалось проверить права доступа", true);
  }
});