const r = require("express").Router();
["get", "post", "put", "patch", "delete"].forEach((m) => {
  const orig = r[m].bind(r);
  r[m] = (path, ...fns) => orig(path, ...fns.map((fn) =>
    fn.constructor.name === "AsyncFunction" ? (req, res, next) => fn(req, res, next).catch(next) : fn));
});
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db");
const { auth, role, log } = require("./auth");

const WINDOW_HOURS = 72; // Terms: edit/cancel window (3 days)
// A request is editable only while no department has acted AND the window is open
const EDITABLE = `(cr.status='Pending' AND TIMESTAMPDIFF(HOUR,cr.created_at,NOW())<=${WINDOW_HOURS}
  AND NOT EXISTS (SELECT 1 FROM clearance_items x WHERE x.request_id=cr.id AND x.status<>'Pending'))`;

/* ---------- AUTH ---------- */
r.post("/auth/register", async (req, res) => {
  const { full_name, email, password, student_no } = req.body;
  if (!full_name || !email || !student_no || !password || password.length < 6)
    return res.status(400).json({ message: "All fields are required. Password needs 6+ characters." });
  try {
    const hash = await bcrypt.hash(password, 10);
    const [x] = await db.execute("INSERT INTO users (full_name,email,password_hash,student_no) VALUES (?,?,?,?)", [full_name, email, hash, student_no]);
    await log(x.insertId, "REGISTER", email);
    res.status(201).json({ id: x.insertId });
    } catch (e) {
    if (e.code === "ER_DUP_ENTRY") {
      const sn = String(e.sqlMessage).includes("student_no");
      return res.status(409).json({ message: sn ? "That student number is already taken." : "That email is already registered." });
    }
    res.status(500).json({ message: "Registration failed." });
  }
});

r.post("/auth/login", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM users WHERE email=?", [req.body.email || ""]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(req.body.password || "", u.password_hash)))
    return res.status(401).json({ message: "Invalid email or password." });
  const user = { id: u.id, role: u.role, department_id: u.department_id, full_name: u.full_name };
  await log(u.id, "LOGIN", u.email);
  res.json({ token: jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "8h" }), user });
});

r.get("/auth/check-student", async (req, res) => {
  const [rows] = await db.execute("SELECT id FROM users WHERE student_no=?", [String(req.query.student_no || "").trim()]);
  res.json({ taken: rows.length > 0 });
});

r.use(auth); // everything below requires login

r.get("/filters", async (req, res) => {
  const [years] = await db.execute("SELECT DISTINCT school_year FROM clearance_requests ORDER BY school_year DESC");
  const [courses] = await db.execute("SELECT DISTINCT course FROM users WHERE course IS NOT NULL AND course<>'' ORDER BY course");
  res.json({
    school_years: years.map((y) => y.school_year),
    courses: req.user.role === "student" ? [] : courses.map((c) => c.course),
  });
});

/* ---------- PROFILE (name and student no. are read-only) ---------- */
r.get("/profile", async (req, res) => {
  const [rows] = await db.execute(
    `SELECT u.full_name, u.email, u.role, u.student_no, u.phone, u.course, u.year_level, d.name AS department
     FROM users u LEFT JOIN departments d ON d.id=u.department_id WHERE u.id=?`, [req.user.id]);
  res.json(rows[0]);
});
r.put("/profile", async (req, res) => {
  const { email, phone, course, year_level } = req.body;
  if (!String(email || "").includes("@")) return res.status(400).json({ message: "Enter a valid email." });
  try {
    await db.execute("UPDATE users SET email=?, phone=?, course=?, year_level=? WHERE id=?",
      [email.trim(), phone || null, course || null, year_level || null, req.user.id]);
    await log(req.user.id, "PROFILE_EDIT", email.trim());
    res.json({ message: "Profile updated." });
  } catch (e) {
    res.status(e.code === "ER_DUP_ENTRY" ? 409 : 500).json({ message: e.code === "ER_DUP_ENTRY" ? "That email is already used." : "Unable to update profile." });
  }
});
r.put("/profile/password", async (req, res) => {
  const { current, next } = req.body;
  if (!next || next.length < 6) return res.status(400).json({ message: "New password needs 6+ characters." });
  const [rows] = await db.execute("SELECT password_hash FROM users WHERE id=?", [req.user.id]);
  if (!(await bcrypt.compare(current || "", rows[0].password_hash))) return res.status(400).json({ message: "Current password is wrong." });
  await db.execute("UPDATE users SET password_hash=? WHERE id=?", [await bcrypt.hash(next, 10), req.user.id]);
  await log(req.user.id, "PASSWORD_CHANGE", "");
  res.json({ message: "Password changed." });
});

/* ---------- OFFICER: items still waiting for their department ---------- */
r.get("/tasks", role("officer"), async (req, res) => {
  const [rows] = await db.execute(
    `SELECT ci.id, cr.id AS request_id, u.full_name, u.student_no, cr.school_year, cr.semester, cr.purpose, cr.created_at
     FROM clearance_items ci
     JOIN clearance_requests cr ON cr.id=ci.request_id
     JOIN users u ON u.id=cr.student_id
     WHERE ci.department_id=? AND ci.status='Pending' AND cr.status<>'Cancelled'
     ORDER BY cr.created_at ASC`, [req.user.department_id]);
  res.json(rows);
});

/* ---------- DEPARTMENTS (admin CRUD) ---------- */
r.get("/departments", async (req, res) => {
  const [rows] = await db.execute("SELECT id,name FROM departments ORDER BY name");
  res.json(rows);
});
r.post("/departments", role("admin"), async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) return res.status(400).json({ message: "Department name is required." });
  try {
    const [x] = await db.execute("INSERT INTO departments (name) VALUES (?)", [name]);
    await log(req.user.id, "DEPT_ADD", name); res.status(201).json({ id: x.insertId, name });
  } catch { res.status(409).json({ message: "That department already exists." }); }
});
r.put("/departments/:id", role("admin"), async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) return res.status(400).json({ message: "Department name is required." });
  await db.execute("UPDATE departments SET name=? WHERE id=?", [name, req.params.id]);
  await log(req.user.id, "DEPT_EDIT", `#${req.params.id} -> ${name}`); res.json({ id: +req.params.id, name });
});
r.delete("/departments/:id", role("admin"), async (req, res) => {
  await db.execute("DELETE FROM departments WHERE id=?", [req.params.id]);
  await log(req.user.id, "DEPT_DELETE", `#${req.params.id}`); res.json({ message: "Deleted." });
});

/* ---------- CLEARANCE REQUESTS ---------- */
// List with search + status filter. Students only ever see their own rows.
r.get("/requests", async (req, res) => {
    const { search, status, school_year, semester, course, year_level } = req.query;
  const p = []; let where = "WHERE 1=1";
  if (semester) { where += " AND cr.semester=?"; p.push(semester); }
  if (course) { where += " AND u.course=?"; p.push(course); }
  if (year_level) { where += " AND u.year_level=?"; p.push(year_level); }
  if (req.user.role === "student") { where += " AND cr.student_id=?"; p.push(req.user.id); } 
  if (req.user.role === "student") { where += " AND cr.student_id=?"; p.push(req.user.id); }
  if (req.user.role === "officer") { where += " AND cr.id IN (SELECT request_id FROM clearance_items WHERE department_id=?)"; p.push(req.user.department_id); }
  if (search) { where += " AND (u.full_name LIKE ? OR u.student_no LIKE ? OR cr.purpose LIKE ?)"; p.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  if (status) { where += " AND cr.status=?"; p.push(status); }
  if (school_year) { where += " AND cr.school_year=?"; p.push(school_year); }
  const [rows] = await db.execute(
    `SELECT cr.id, cr.school_year, cr.semester, cr.purpose, cr.status, cr.created_at,
            u.full_name, u.student_no, SUM(ci.status='Approved') AS approved, COUNT(ci.id) AS total,
            ${EDITABLE} AS editable
     FROM clearance_requests cr
     JOIN users u ON u.id=cr.student_id
     JOIN clearance_items ci ON ci.request_id=cr.id
     ${where} GROUP BY cr.id, u.id ORDER BY cr.id DESC`, p);
  res.json(rows);
});

r.get("/requests/:id", async (req, res) => {
  const [h] = await db.execute("SELECT cr.*, u.full_name, u.student_no FROM clearance_requests cr JOIN users u ON u.id=cr.student_id WHERE cr.id=?", [req.params.id]);
  if (!h[0]) return res.status(404).json({ message: "Request not found." });
  if (req.user.role === "student" && h[0].student_id !== req.user.id) return res.status(403).json({ message: "Not your request." });
  const [items] = await db.execute(
    `SELECT ci.id, ci.department_id, d.name AS department, ci.status, ci.remarks, ci.reviewed_at, rv.full_name AS reviewed_by
     FROM clearance_items ci JOIN departments d ON d.id=ci.department_id
     LEFT JOIN users rv ON rv.id=ci.reviewed_by WHERE ci.request_id=? ORDER BY d.name`, [req.params.id]);
  res.json({ ...h[0], items });
});

r.post("/requests", role("student"), async (req, res) => {
  const { school_year, semester, purpose, agreed } = req.body;
  if (!agreed) return res.status(400).json({ message: "You must accept the terms and conditions." });
  if (!school_year || !semester || !String(purpose || "").trim()) return res.status(400).json({ message: "School year, semester and purpose are required." });
  const [dup] = await db.execute("SELECT id FROM clearance_requests WHERE student_id=? AND school_year=? AND semester=? AND status NOT IN ('Cancelled','Rejected')", [req.user.id, school_year, semester]);
  if (dup.length) return res.status(409).json({ message: "You already have an active request for that term." });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [x] = await conn.execute("INSERT INTO clearance_requests (student_id,school_year,semester,purpose) VALUES (?,?,?,?)", [req.user.id, school_year, semester, purpose.trim()]);
    await conn.execute("INSERT INTO clearance_items (request_id,department_id) SELECT ?, id FROM departments", [x.insertId]);
    await conn.commit();
    await log(req.user.id, "REQUEST_SUBMIT", `#${x.insertId} ${school_year} ${semester}`);
    res.status(201).json({ id: x.insertId });
  } catch (e) { await conn.rollback(); console.error(e); res.status(500).json({ message: "Unable to submit request." }); }
  finally { conn.release(); }
});

async function ownEditable(req) {
  const [rows] = await db.execute(`SELECT ${EDITABLE} AS ok FROM clearance_requests cr WHERE cr.id=? AND cr.student_id=?`, [req.params.id, req.user.id]);
  return rows[0] && rows[0].ok;
}
const LOCKED = `Changes are only allowed within ${WINDOW_HOURS / 24} days of submitting and before any department reviews the request.`;

r.put("/requests/:id", role("student"), async (req, res) => {
  if (!(await ownEditable(req))) return res.status(403).json({ message: LOCKED });
  const purpose = String(req.body.purpose || "").trim();
  if (!purpose) return res.status(400).json({ message: "Purpose is required." });
  await db.execute("UPDATE clearance_requests SET purpose=? WHERE id=?", [purpose, req.params.id]);
  await log(req.user.id, "REQUEST_EDIT", `#${req.params.id}`); res.json({ message: "Updated." });
});

r.delete("/requests/:id", role("student"), async (req, res) => {
  if (!(await ownEditable(req))) return res.status(403).json({ message: LOCKED });
  await db.execute("UPDATE clearance_requests SET status='Cancelled' WHERE id=?", [req.params.id]);
  await log(req.user.id, "REQUEST_CANCEL", `#${req.params.id}`); res.json({ message: "Request cancelled." });
});

/* ---------- DIGITAL APPROVAL ---------- */
r.patch("/items/:id", role("admin", "officer"), async (req, res) => {
  const { status, remarks } = req.body;
  if (!["Approved", "Rejected"].includes(status)) return res.status(400).json({ message: "Invalid status." });
  if (status === "Rejected" && !String(remarks || "").trim()) return res.status(400).json({ message: "Add a remark explaining the rejection." });
  const [it] = await db.execute("SELECT ci.*, cr.status AS rstatus FROM clearance_items ci JOIN clearance_requests cr ON cr.id=ci.request_id WHERE ci.id=?", [req.params.id]);
  const item = it[0];
  if (!item) return res.status(404).json({ message: "Item not found." });
  if (item.rstatus === "Cancelled") return res.status(409).json({ message: "This request was cancelled." });
  if (req.user.role === "officer" && item.department_id !== req.user.department_id) return res.status(403).json({ message: "You can only review your own department." });
  await db.execute("UPDATE clearance_items SET status=?, remarks=?, reviewed_by=?, reviewed_at=NOW() WHERE id=?", [status, remarks || null, req.user.id, req.params.id]);
  // Re-compute the overall request status from its items
  await db.execute(
    `UPDATE clearance_requests cr SET status = (
       SELECT CASE WHEN SUM(status='Rejected')>0 THEN 'Rejected'
                   WHEN SUM(status='Approved')=COUNT(*) THEN 'Cleared'
                   WHEN SUM(status='Approved')>0 THEN 'In Progress' ELSE 'Pending' END
       FROM clearance_items WHERE request_id=cr.id) WHERE cr.id=?`, [item.request_id]);
  await log(req.user.id, "ITEM_" + status.toUpperCase(), `request #${item.request_id}, item #${item.id}`);
  res.json({ message: status });
});

/* ---------- DASHBOARD ---------- */
r.get("/dashboard", async (req, res) => {
  const stu = req.user.role === "student";
  const [cards] = await db.execute(
    `SELECT COUNT(*) total, SUM(status='Pending') pending, SUM(status='In Progress') inprogress,
            SUM(status='Cleared') cleared, SUM(status='Rejected') rejected
     FROM clearance_requests ${stu ? "WHERE student_id=?" : ""}`, stu ? [req.user.id] : []);
  const [byDept] = await db.execute(
    `SELECT d.name,
            COALESCE(SUM(x.status='Pending'),0)  AS pending,
            COALESCE(SUM(x.status='Approved'),0) AS approved,
            COALESCE(SUM(x.status='Rejected'),0) AS rejected
     FROM departments d
     LEFT JOIN (
       SELECT ci.department_id, ci.status
       FROM clearance_items ci
       JOIN clearance_requests cr ON cr.id=ci.request_id
       WHERE cr.status<>'Cancelled' ${stu ? "AND cr.student_id=?" : ""}
     ) x ON x.department_id=d.id
     GROUP BY d.id, d.name ORDER BY d.name`, stu ? [req.user.id] : []);
  const [recent] = await db.execute(
    `SELECT cr.id, u.full_name, cr.school_year, cr.semester, cr.status, cr.created_at
     FROM clearance_requests cr JOIN users u ON u.id=cr.student_id
     ${stu ? "WHERE cr.student_id=?" : ""} ORDER BY cr.id DESC LIMIT 5`, stu ? [req.user.id] : []);
  const a = byDept.reduce((s, d) => s + +d.approved, 0), t = byDept.reduce((s, d) => s + +d.approved + +d.pending + +d.rejected, 0);
  res.json({ cards: cards[0], byDept, recent, progress: t ? Math.round((a / t) * 100) : 0 });
});

/* ---------- REPORTS (JOINs + aggregates) ---------- */
r.get("/reports", role("admin", "officer"), async (req, res) => {
    const { school_year, semester, course, year_level } = req.query;
    const p = []; let f = "";
      if (school_year) { f += " AND cr.school_year=?"; p.push(school_year); }
      if (semester) { f += " AND cr.semester=?"; p.push(semester); }
      if (course) { f += " AND cr.student_id IN (SELECT id FROM users WHERE course=?)"; p.push(course); }
      if (year_level) { f += " AND cr.student_id IN (SELECT id FROM users WHERE year_level=?)"; p.push(year_level); }
  const [byDept] = await db.execute(
    `SELECT d.name AS department, COUNT(x.id) AS total,
            COALESCE(SUM(x.status='Approved'),0) AS approved,
            COALESCE(SUM(x.status='Pending'),0)  AS pending,
            COALESCE(SUM(x.status='Rejected'),0) AS rejected,
            ROUND(AVG(TIMESTAMPDIFF(HOUR,x.created_at,x.reviewed_at)),1) AS avg_hours
     FROM departments d
     LEFT JOIN (
       SELECT ci.id, ci.department_id, ci.status, ci.reviewed_at, cr.created_at
       FROM clearance_items ci
       JOIN clearance_requests cr ON cr.id=ci.request_id AND cr.status<>'Cancelled' ${f}
     ) x ON x.department_id=d.id
     GROUP BY d.id, d.name ORDER BY d.name`, p);
  const [students] = await db.execute(
    `SELECT u.student_no, u.full_name, cr.school_year, cr.semester, cr.status, SUM(x.status='Approved') AS approved, COUNT(x.id) AS total
     FROM clearance_requests cr JOIN users u ON u.id=cr.student_id JOIN (
       SELECT ci.request_id, ci.status
       FROM clearance_items ci
       JOIN clearance_requests cr ON cr.id=ci.request_id AND cr.status<>'Cancelled' ${f}
     ) x ON x.request_id=cr.id
     WHERE 1=1 ${f} GROUP BY cr.id, u.id ORDER BY u.full_name`, p);
  res.json({ byDept, students });
});

/* ---------- ACTIVITY LOGS (admin) ---------- */
r.get("/logs", role("admin"), async (req, res) => {
  const q = req.query.search ? `%${req.query.search}%` : "%";
  const act = req.query.action || "";
  const [rows] = await db.execute(
    `SELECT l.id, COALESCE(u.full_name,'(deleted user)') AS user_name, l.action, l.details, l.created_at
     FROM activity_logs l LEFT JOIN users u ON u.id=l.user_id
     WHERE (l.action LIKE ? OR l.details LIKE ? OR u.full_name LIKE ?) AND (?='' OR l.action=?)
     ORDER BY l.id DESC LIMIT 200`, [q, q, q, act, act]);
  res.json(rows);
});

module.exports = r;
