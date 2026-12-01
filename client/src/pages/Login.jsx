import { useState } from "react";
import api, { errMsg } from "../services/api";
import { input } from "../ui";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ full_name: "", student_no: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
    const [taken, setTaken] = useState(false);
  async function checkStudent() {
    const v = f.student_no.trim();
    if (!v) return setTaken(false);
    try { const { data } = await api.get("/auth/check-student", { params: { student_no: v } }); setTaken(data.taken); } catch {}
  }

  async function submit(e) {
    e.preventDefault(); setMsg("");
    try {
      if (mode === "register") {
        await api.post("/auth/register", { ...f, student_no: f.student_no.trim() });
        setMode("login"); setMsg("Account created. You can log in now.");
      } else {
        const { data } = await api.post("/auth/login", { email: f.email, password: f.password });
        onLogin(data.user, data.token);
      }
    } catch (err) { setMsg(errMsg(err, "Something went wrong.")); }
  }
  return (
    <div
        className="grid min-h-screen place-items-center bg-cover bg-center p-4"
        style={{ backgroundImage: "linear-gradient(rgba(220,90,90,0.5), rgba(220,90,90,0.5)), url('/bg.png')" }}
      >
      <form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-lg bg-white p-8 shadow-lg">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="h-10 w-10 rounded-lg object-contain" />
          <h1 className="text-2xl font-bold text-[#0d3b3f]">ClearPath</h1>
        </div>
        <p className="text-slate-600">{mode === "login" ? "Log in to track your clearance." : "Create a student account."}</p>
        {mode === "register" && <>
          <input name="full_name" placeholder="Full name" value={f.full_name} onChange={set} className={`w-full ${input}`} />
          <input name="student_no" placeholder="Student number" value={f.student_no}
            onChange={(e) => { set(e); setTaken(false); }} onBlur={checkStudent} className={`w-full ${input}`} />
          {taken && <p className="-mt-2 text-sm text-red-600">This student number is already taken.</p>}
        </>}
        <input name="email" type="email" placeholder="Email" value={f.email} onChange={set} className={`w-full ${input}`} required />
        <input name="password" type="password" placeholder="Password" value={f.password} onChange={set} className={`w-full ${input}`} required />
        {msg && <p className="text-sm text-red-600">{msg}</p>}
        <button className="w-full rounded bg-red-700 p-3 font-semibold text-white hover:bg-red-800">{mode === "login" ? "Log in" : "Create account"}</button>
        <button disabled={taken} className="... disabled:opacity-50"></button>
        <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setMsg(""); }} className="w-full text-sm text-red-700">
          {mode === "login" ? "New student? Create an account" : "Already registered? Log in"}
        </button>
      </form>
    </div>
  );
}
