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

// If the user is already logged in, skip this page
fetch("/api/me").then((response) => {
  if (response.ok) window.location.href = "dashboard.html";
});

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

// Send the username and password to the server
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.hidden = true;

  const route = mode === "login" ? "/api/login" : "/api/register";
  const body = JSON.stringify({
    username: usernameInput.value.trim(),
    password: passwordInput.value,
  });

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
