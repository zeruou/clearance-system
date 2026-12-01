import { useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Requests from "./pages/Requests";
import Reports from "./pages/Reports";
import Departments from "./pages/Departments";
import Logs from "./pages/Logs";
import Profile from "./pages/Profile";

// Separate modules per access level
const MODULES = {
  student: [["dash", "Dashboard"], ["req", "My Clearance"], ["profile", "My Profile"]],
  officer: [["dash", "Dashboard"], ["req", "Review Requests"], ["rep", "Reports"], ["profile", "My Profile"]],
  admin: [["dash", "Dashboard"], ["reqAC", "All Requests"], ["rep", "Reports"], ["dept", "Departments"], ["logs", "Activity Logs"], ["profile", "My Profile"]],
};
// reqAC must exist here, or clicking "All Requests" crashes the page
const PAGES = { dash: Dashboard, req: Requests, reqAC: Requests, rep: Reports, dept: Departments, logs: Logs, profile: Profile };

export default function App() {
  // ALL hooks first, before any early return
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [tab, setTab] = useState("dash");
  const [termsOk, setTermsOk] = useState(() => !!sessionStorage.getItem("termsOk"));
  const [agree, setAgree] = useState(false);

  const logout = () => {
    localStorage.clear();
    sessionStorage.removeItem("termsOk");
    setTermsOk(false);
    setAgree(false);
    setUser(null);
  };

  if (!user) {
    return (
      <Login
        onLogin={(u, t) => {
          localStorage.setItem("token", t);
          localStorage.setItem("user", JSON.stringify(u));
          setUser(u);
          setTab("dash");
        }}
      />
    );
  }

  const Page = PAGES[tab] || Dashboard; // fallback so an unknown tab never blanks the screen

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {user.role === "student" && !termsOk && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl">
            <h2 className="mb-3 text-xl font-bold">Terms and Conditions</h2>
            <ul className="mb-4 list-disc space-y-2 pl-5 text-sm text-slate-700">
              <li>Every department must approve your request before you are cleared.</li>
              <li>You can edit or cancel a request within 3 days of submitting it, and only while no department has reviewed it. After that it is locked.</li>
              <li>You can have only one active request per school year and semester.</li>
              <li>Information you submit must be true. All actions are recorded in the activity log.</li>
            </ul>
            <label className="mb-4 flex items-start gap-2 text-sm">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
              I have read and agree to the terms and conditions.
            </label>
            <button
              disabled={!agree}
              onClick={() => { sessionStorage.setItem("termsOk", "1"); setTermsOk(true); }}
              className="w-full rounded bg-red-700 p-3 font-semibold text-white hover:bg-red-800 disabled:opacity-50"
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      <aside className="bg-[#991b1b] p-5 text-white md:w-60 md:shrink-0">
        <div className="mb-8 flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="h-10 w-10 rounded-lg object-contain" />
          <span className="text-xl font-bold">ClearPath</span>
        </div>
        <nav className="flex gap-2 md:flex-col">
          {MODULES[user.role].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`rounded-lg px-3 py-2 text-left text-sm font-medium ${tab === k ? "bg-red-600" : "hover:bg-white/10"}`}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-8 border-t border-white/20 pt-4 text-sm">
          <p className="font-semibold">{user.full_name}</p>
          <p className="mb-3 capitalize text-red-200">{user.role}</p>
          <button onClick={logout} className="rounded bg-white/15 px-3 py-1.5 hover:bg-white/25">Log out</button>
        </div>
      </aside>

      <main
        className="flex-1 bg-cover bg-fixed bg-center p-4 md:p-8"
        style={{ backgroundImage: "linear-gradient(rgba(250,250,250,0), rgba(250,250,250,0)), url('/bg.png')" }}
      >
        <Page user={user} />
      </main>
    </div>
  );
}