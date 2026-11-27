import { useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Requests from "./pages/Requests";
import Reports from "./pages/Reports";
import Departments from "./pages/Departments";
import Logs from "./pages/Logs";

// Separate modules per access level
const MODULES = {
  student: [["dash", "Dashboard"], ["req", "My Clearance"]],
  officer: [["dash", "Dashboard"], ["req", "Review Requests"], ["rep", "Reports"]],
  admin: [["dash", "Dashboard"], ["req", "All Requests"], ["rep", "Reports"], ["dept", "Departments"], ["logs", "Activity Logs"]],
};
const PAGES = { dash: Dashboard, req: Requests, rep: Reports, dept: Departments, logs: Logs };

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [tab, setTab] = useState("dash");
  if (!user) return <Login onLogin={(u, t) => { localStorage.setItem("token", t); localStorage.setItem("user", JSON.stringify(u)); setUser(u); setTab("dash"); }} />;
  const Page = PAGES[tab];
  const logout = () => { localStorage.clear(); setUser(null); };
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="bg-[#0d3b3f] p-5 text-white md:w-60 md:shrink-0">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-amber-400 text-xl font-bold text-[#0d3b3f]">C</div>
          <span className="text-xl font-bold">ClearPath</span>
        </div>
        <nav className="flex gap-2 md:flex-col">
          {MODULES[user.role].map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`rounded-lg px-3 py-2 text-left text-sm font-medium ${tab === k ? "bg-teal-600" : "hover:bg-white/10"}`}>{label}</button>
          ))}
        </nav>
        <div className="mt-8 border-t border-white/20 pt-4 text-sm">
          <p className="font-semibold">{user.full_name}</p>
          <p className="mb-3 capitalize text-teal-200">{user.role}</p>
          <button onClick={logout} className="rounded bg-white/15 px-3 py-1.5 hover:bg-white/25">Log out</button>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8"><Page user={user} /></main>
    </div>
  );
}
