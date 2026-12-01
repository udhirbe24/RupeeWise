// login.js — log in or create an account on login.html

const loginTab = document.getElementById("tab-login");
const registerTab = document.getElementById("tab-register");
const form = document.getElementById("auth-form");
const usernameInput = document.getElementById("auth-username");
const passwordInput = document.getElementById("auth-password");
const submitButton = document.getElementById("auth-submit");
const errorBox = document.getElementById("auth-error");

// "login" or "register": decides which backend route the form uses
let mode = "login";

const STATIC_USER_KEY = "rupewise_static_user";
const STATIC_USERS_KEY = "rupewise_static_users";
const isStaticHost = window.location.hostname.endsWith(".github.io") || window.location.protocol === "file:";

// If the user is already logged in, skip this page
if (isStaticHost) {
  if (localStorage.getItem(STATIC_USER_KEY)) window.location.href = "dashboard.html";
} else {
  fetch("/api/me").then((response) => {
    if (response.ok) window.location.href = "dashboard.html";
  });
}

// Switch between the two tabs
function setMode(newMode) {
  mode = newMode;
  loginTab.classList.toggle("active", mode === "login");
  registerTab.classList.toggle("active", mode === "register");
  submitButton.textContent = mode === "login" ? "Log in" : "Create account";
  passwordInput.autocomplete = mode === "login" ? "current-password" : "new-password";
  errorBox.hidden = true;
}

loginTab.addEventListener("click", () => setMode("login"));
registerTab.addEventListener("click", () => setMode("register"));

// Links like login.html#register open the "Create account" tab directly
if (window.location.hash === "#register") setMode("register");

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

// Send the username and password to the server (or handle locally on GitHub Pages)
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.hidden = true;

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (isStaticHost) {
    const users = JSON.parse(localStorage.getItem(STATIC_USERS_KEY) || "[]");
    if (mode === "register") {
      if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
        return showError("Username must be 3–20 letters, numbers or _");
      }
      if (password.length < 6) {
        return showError("Password must be at least 6 characters");
      }
      if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        return showError("That username is already taken");
      }
      users.push({ username, password });
      localStorage.setItem(STATIC_USERS_KEY, JSON.stringify(users));
      localStorage.setItem(STATIC_USER_KEY, username);
    } else {
      const match = users.find((u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
      if (!match) return showError("Wrong username or password");
      localStorage.setItem(STATIC_USER_KEY, match.username);
    }
    window.location.href = "dashboard.html";
    return;
  }

  const route = mode === "login" ? "/api/login" : "/api/register";
  const body = JSON.stringify({ username, password });

  try {
    const response = await fetch(route, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    const result = await response.json();

    if (!response.ok) {
      showError(result.error || "Something went wrong. Please try again.");
      return;
    }

    // Logged in (or account created): open the dashboard
    window.location.href = "dashboard.html";
  } catch (error) {
    showError("Could not reach the server. Make sure start-rupewise.bat is running.");
  }
});
