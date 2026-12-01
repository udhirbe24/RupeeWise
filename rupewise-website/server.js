// server.js — RupeeWise backend.
// It does three jobs:
//   1. Creates accounts and logs users in (passwords are stored as secure hashes)
//   2. Saves and loads each user's own finance data in data/user-<id>.json
//   3. Serves the website files (index.html, login.html, css/, js/)
// It uses ONLY built-in Node.js modules, so no "npm install" is needed.

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Port 5050 by default (port 3000 is often used by other programs).
// You can change it by setting the PORT environment variable.
const PORT = Number(process.env.PORT) || 5050;
const ROOT = __dirname; // the website folder
const DATA_DIR = path.join(ROOT, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

const SESSION_COOKIE = "rupewise_session";
const SESSION_DAYS = 7;

// File types the browser needs to know about
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

// Logged-in sessions: token -> { userId, expires }.
// They are kept in memory, so users need to log in again after the server restarts.
const sessions = new Map();

// ---------- File helpers ----------

// Read a JSON file. Returns `fallback` if the file does not exist yet.
function readJsonFile(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

// Write a JSON file safely: write a temp file first, then rename it,
// so a crash in the middle never damages the old file.
function writeJsonFile(file, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempFile = file + ".tmp";
  fs.writeFileSync(tempFile, JSON.stringify(value, null, 2));
  fs.renameSync(tempFile, file);
}

function readUsers() {
  return readJsonFile(USERS_FILE, []);
}

// Each user's finance data has its own file, named with their unique id
function userDataFile(userId) {
  return path.join(DATA_DIR, `user-${userId}.json`);
}

// Make sure the incoming finance data has the 4 lists the app needs
function isValidData(data) {
  return (
    data !== null &&
    typeof data === "object" &&
    ["transactions", "budgets", "goals", "subscriptions"].every((key) => Array.isArray(data[key]))
  );
}

// ---------- Password helpers ----------

// Turn a password + salt into a long scrambled string (scrypt is a slow, safe hash)
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

// Check a typed password against the saved hash, in a way that resists timing attacks
function passwordMatches(password, user) {
  const attempt = Buffer.from(hashPassword(password, user.salt), "hex");
  const stored = Buffer.from(user.passwordHash, "hex");
  return attempt.length === stored.length && crypto.timingSafeEqual(attempt, stored);
}

// ---------- Session helpers ----------

// Read one cookie value from the request, e.g. the session token
function getCookie(req, name) {
  const pairs = (req.headers.cookie || "").split(";").map((part) => part.trim());
  const found = pairs.find((part) => part.startsWith(name + "="));
  return found ? decodeURIComponent(found.slice(name.length + 1)) : null;
}

// Start a session for a user and send the cookie to the browser
function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  sessions.set(token, { userId, expires });
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`
  );
}

// Find the logged-in user for this request. Returns { id, username } or null.
function currentUser(req) {
  const token = getCookie(req, SESSION_COOKIE);
  const session = token && sessions.get(token);
  if (!session) return null;

  if (session.expires < Date.now()) {
    sessions.delete(token);
    return null;
  }
  const user = readUsers().find((u) => u.id === session.userId);
  return user ? { id: user.id, username: user.username } : null;
}

// ---------- HTTP helpers ----------

// Send a JSON response
function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

// Read the whole request body as text (refuses bodies over 5 MB)
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 5 * 1024 * 1024) {
        reject(new Error("Request body is too large"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

// Read the request body as JSON. An empty body counts as {}.
async function readJson(req) {
  const text = await readBody(req);
  return text ? JSON.parse(text) : {};
}

// Serve a file from the website folder
function serveStaticFile(res, urlPath) {
  let requested;
  try {
    requested = decodeURIComponent(urlPath === "/" ? "/index.html" : urlPath);
  } catch {
    res.writeHead(400);
    return res.end("Bad request");
  }

  const fullPath = path.normalize(path.join(ROOT, requested));

  // Security: only allow files inside the website folder, never the data folder
  const insideSite = fullPath.startsWith(ROOT + path.sep);
  const insideData = fullPath.startsWith(DATA_DIR + path.sep);
  if (!insideSite || insideData) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(fullPath, (error, content) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Page not found");
    }
    const type = MIME_TYPES[path.extname(fullPath)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(content);
  });
}

// ---------- API routes ----------

// Create a new account
async function handleRegister(req, res) {
  const { username = "", password = "" } = await readJson(req);
  const name = String(username).trim();

  if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) {
    return sendJson(res, 400, { error: "Username must be 3–20 letters, numbers or _" });
  }
  if (String(password).length < 6) {
    return sendJson(res, 400, { error: "Password must be at least 6 characters" });
  }

  const users = readUsers();
  if (users.some((u) => u.username.toLowerCase() === name.toLowerCase())) {
    return sendJson(res, 409, { error: "That username is already taken" });
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const user = {
    id: crypto.randomUUID(),
    username: name,
    salt,
    passwordHash: hashPassword(String(password), salt),
  };
  writeJsonFile(USERS_FILE, [...users, user]);

  startSession(res, user.id);
  return sendJson(res, 201, { username: user.username });
}

// Log in with an existing account
async function handleLogin(req, res) {
  const { username = "", password = "" } = await readJson(req);
  const name = String(username).trim().toLowerCase();

  const user = readUsers().find((u) => u.username.toLowerCase() === name);
  if (!user || !passwordMatches(String(password), user)) {
    return sendJson(res, 401, { error: "Wrong username or password" });
  }

  startSession(res, user.id);
  return sendJson(res, 200, { username: user.username });
}

// Log out: forget the session and clear the cookie
function handleLogout(req, res) {
  const token = getCookie(req, SESSION_COOKIE);
  if (token) sessions.delete(token);
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`);
  return sendJson(res, 200, { ok: true });
}

// Get or save the logged-in user's finance data
async function handleData(req, res, user) {
  const file = userDataFile(user.id);

  if (req.method === "GET") {
    // null means this user has no data yet (first visit)
    return sendJson(res, 200, readJsonFile(file, null));
  }

  // PUT: replace the user's data with what the browser sends
  const data = await readJson(req);
  if (!isValidData(data)) {
    return sendJson(res, 400, { error: "Invalid data" });
  }
  writeJsonFile(file, data);
  return sendJson(res, 200, { ok: true });
}

async function handleApi(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  if (route === "POST /api/register") return handleRegister(req, res);
  if (route === "POST /api/login") return handleLogin(req, res);
  if (route === "POST /api/logout") return handleLogout(req, res);

  if (route === "GET /api/me") {
    const user = currentUser(req);
    if (!user) return sendJson(res, 401, { error: "Not logged in" });
    return sendJson(res, 200, { username: user.username });
  }

  // The finance data needs a logged-in user
  if (url.pathname === "/api/data" && (req.method === "GET" || req.method === "PUT")) {
    const user = currentUser(req);
    if (!user) return sendJson(res, 401, { error: "Not logged in" });
    return handleData(req, res, user);
  }

  return sendJson(res, 404, { error: "Not found" });
}

// ---------- The server ----------

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  try {
    if (url.pathname.startsWith("/api/")) {
      return await handleApi(req, res, url);
    }

    // Everything else is a website file (index.html, login.html, css, js...)
    if (req.method === "GET") {
      return serveStaticFile(res, url.pathname);
    }

    res.writeHead(405);
    res.end("Method not allowed");
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      sendJson(res, 500, { error: "Server error. Check the server window for details." });
    }
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Close the other program using it and try again.`);
  } else {
    console.error("Server error:", error);
  }
  process.exit(1);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`RupeeWise is running at http://localhost:${PORT}`);
  console.log("Close this window to stop the server.");
});
