const express = require("express");
const fs = require("fs").promises;
const path = require("path");

const routerUser = express.Router();

// ---- helpers ----
const USERS_PATH = path.resolve(process.cwd(), "user.json"); // unambiguous root path

async function loadUsers() {
  const raw = await fs.readFile(USERS_PATH, "utf8");
  const json = JSON.parse(raw);
  return Array.isArray(json) ? json : [json]; // normalize to array
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ---- routes ----

// GET /api/v1/user/profile
// Return all details from user.json
routerUser.get("/profile", async (_req, res) => {
  try {
    const users = await loadUsers();
    res.json(users);
  } catch (err) {
    if (err.code === "ENOENT") {
      return res.status(500).json({ status: false, message: `user.json not found at ${USERS_PATH}` });
    }
    if (err instanceof SyntaxError) {
      return res.status(500).json({ status: false, message: "user.json is not valid JSON" });
    }
    console.error("Error reading user.json:", err);
    res.status(500).json({ status: false, message: "Server error" });
  }
});

/*
Modify /login to accept {username,password} in JSON, read user.json, and validate.
Responses:
- { status:true,  message:"User Is valid" }
- { status:false, message:"User Name is invalid" }
- { status:false, message:"Password is invalid" }
*/
routerUser.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({ status: false, message: "Please provide username and password" });
    }

    const users = await loadUsers();
    const user = users.find(u => u && u.username === username);

    if (!user) return res.json({ status: false, message: "User Name is invalid" });
    if (user.password !== password) return res.json({ status: false, message: "Password is invalid" });

    return res.json({ status: true, message: "User Is valid" });
  } catch (err) {
    if (err.code === "ENOENT") {
      return res.status(500).json({ status: false, message: `user.json not found at ${USERS_PATH}` });
    }
    if (err instanceof SyntaxError) {
      return res.status(500).json({ status: false, message: "user.json is not valid JSON" });
    }
    console.error("Login error:", err);
    res.status(500).json({ status: false, message: "Server error" });
  }
});

/*
Modify /logout to accept username as parameter and return HTML:
<b>${username} successfully logout.</b>

Supports either:
- GET /api/v1/user/logout/:username
- GET /api/v1/user/logout?username=foo
*/
routerUser.get("/logout/:username?", (req, res) => {
  const username = req.params.username || req.query.username;
  if (!username) {
    return res.status(400).type("html").send("<b>username is required</b>");
  }
  res.type("html").send(`<b>${escapeHtml(username)} successfully logout.</b>`);
});

module.exports = routerUser;
