// common.js — helpers shared by every page: saving, formatting, math and small DOM tools

// The backend address that stores all the data (see server.js)
const API_URL = "/api/data";
const STATIC_USER_KEY = "rupewise_static_user";
const STATIC_DATA_PREFIX = "rupewise_static_data_";

// True when hosted on static hosting (e.g. GitHub Pages) where server.js is not running
function isStaticHost() {
  return window.location.hostname.endsWith(".github.io") || window.location.protocol === "file:";
}

function getStaticUsername() {
  return localStorage.getItem(STATIC_USER_KEY);
}

// Send the user to the login page (used when the server says "not logged in")
function goToLogin() {
  window.location.href = "login.html";
  return new Promise(() => {}); // never finish, so the page stops loading data
}

// Get current logged-in username (from server.js or static localStorage fallback)
async function getCurrentUsername() {
  if (isStaticHost()) return getStaticUsername() || "";
  try {
    const response = await fetch("/api/me");
    if (response.ok) return (await response.json()).username;
  } catch (error) {
    console.error("Could not load the user name:", error);
  }
  return "";
}

// Log out: tell the server to end the session, then go to the login page
async function logout() {
  if (isStaticHost()) {
    localStorage.removeItem(STATIC_USER_KEY);
    window.location.href = "login.html";
    return;
  }
  await fetch("/api/logout", { method: "POST" });
  window.location.href = "login.html";
}

// ---------- Saving and loading (through the backend or localStorage on static hosting) ----------

// Load all data from the server. On the first run the server has no data yet,
// so we save the sample data and return it.
async function loadData() {
  if (isStaticHost()) {
    const user = getStaticUsername();
    if (!user) return goToLogin();
    const raw = localStorage.getItem(STATIC_DATA_PREFIX + user.toLowerCase());
    if (raw) return JSON.parse(raw);
    const fresh = makeSampleData();
    localStorage.setItem(STATIC_DATA_PREFIX + user.toLowerCase(), JSON.stringify(fresh));
    return fresh;
  }

  try {
    const response = await fetch(API_URL);
    // Not logged in: send the user to the login page and stop here
    if (response.status === 401) return goToLogin();
    if (!response.ok) throw new Error("Server returned " + response.status);

    const saved = await response.json();
    if (saved) return saved;

    const fresh = makeSampleData();
    await saveData(fresh);
    return fresh;
  } catch (error) {
    console.error("Could not load data:", error);
    toast("Could not connect to RupeeWise. Make sure start-rupewise.bat is running, then refresh.", "error");
    return makeSampleData();
  }
}

// Saves are queued, one after another, so an older save can never overwrite a newer one
let saveQueue = Promise.resolve();

// Send all data to the server
function saveData(data) {
  if (isStaticHost()) {
    const user = getStaticUsername();
    if (!user) return goToLogin();
    localStorage.setItem(STATIC_DATA_PREFIX + user.toLowerCase(), JSON.stringify(data));
    return Promise.resolve();
  }

  saveQueue = saveQueue
    .then(async () => {
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (response.status === 401) return goToLogin();
      if (!response.ok) throw new Error("Server returned " + response.status);
    })
    .catch((error) => {
      console.error("Could not save data:", error);
      toast("Could not save your change. Make sure start-rupewise.bat is running.", "error");
    });
  return saveQueue;
}

// ---------- Formatting ----------

// 12500 -> "₹12,500"
function formatMoney(amount) {
  const value = Number(amount) || 0;
  return "₹" + value.toLocaleString("en-IN");
}

// Date object -> "YYYY-MM-DD"
function toISODate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// "2026-12-05" -> "5 Dec 2026"
function formatDate(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// 1 -> "1st", 8 -> "8th", 22 -> "22nd"
function ordinal(n) {
  const suffixes = ["th", "st", "nd", "rd"];
  const lastTwo = n % 100;
  return n + (suffixes[(lastTwo - 20) % 10] || suffixes[lastTwo] || suffixes[0]);
}

// Protects against typing like <script> into a title. Use it on any user text we put in HTML.
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ---------- Math helpers ----------

// True if a "YYYY-MM-DD" date is in the current month
function isThisMonth(dateStr) {
  return dateStr.slice(0, 7) === toISODate(new Date()).slice(0, 7);
}

// Total of all transactions of one type ("income" or "expense") this month
function getMonthTotal(transactions, type) {
  return transactions
    .filter((t) => t.type === type && isThisMonth(t.date))
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

// This month's expenses per category, for example { Food: 1900, Rent: 22000 }
function groupByCategory(transactions) {
  const totals = {};
  transactions.forEach((t) => {
    if (t.type !== "expense" || !isThisMonth(t.date)) return;
    totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
  });
  return totals;
}

// A NEW array, newest date first
function sortNewestFirst(transactions) {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
}

// ---------- Notifications ----------

// Show a small message in the bottom-right corner.
// type is "info", "success", "warning" or "error". It disappears by itself.
function toast(message, type = "info") {
  let stack = document.getElementById("toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "toast-stack";
    stack.className = "toast-stack";
    document.body.appendChild(stack);
  }

  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  el.textContent = message;
  stack.appendChild(el);

  setTimeout(() => {
    el.classList.add("toast-leave");
    setTimeout(() => el.remove(), 300);
  }, 3500);
}

// Press "/" to jump to the search box (any page with data-shortcut="search")
document.addEventListener("keydown", (e) => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (e.key !== "/" || typing) return;

  const search = document.querySelector('[data-shortcut="search"]');
  if (search) {
    e.preventDefault();
    search.focus();
  }
});

// ---------- DOM helpers ----------

// Fill a <select> with one <option> per item in the list
function fillCategorySelect(selectEl, list) {
  selectEl.innerHTML = list
    .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
    .join("");
}
