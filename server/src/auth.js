const jwt = require("jsonwebtoken");
const db = require("./db");

// Verifies the JWT on every protected route
function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ message: "Please log in again." }); }
}
// Access levels: role("admin","officer") blocks everyone else on the SERVER
const role = (...allowed) => (req, res, next) =>
  allowed.includes(req.user.role) ? next() : res.status(403).json({ message: "You do not have access to this module." });

async function log(userId, action, details = "") {
  try { await db.execute("INSERT INTO activity_logs (user_id,action,details) VALUES (?,?,?)", [userId, action, details]); }
  catch (e) { console.error("log failed", e.message); }
}
module.exports = { auth, role, log };
