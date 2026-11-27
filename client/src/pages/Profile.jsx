import { useEffect, useState } from "react";
import api, { errMsg } from "../services/api";
import { Card, input } from "../ui";

export default function Profile() {
  const [p, setP] = useState(null);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [msg, setMsg] = useState({ text: "", bad: false });
  const [pwMsg, setPwMsg] = useState({ text: "", bad: false });
  useEffect(() => { api.get("/profile").then((r) => setP(r.data)); }, []);
  if (!p) return <p>Loading profile...</p>;
  const set = (e) => setP({ ...p, [e.target.name]: e.target.value });
  const locked = `w-full bg-slate-100 text-slate-500 ${input}`;

  async function saveProfile(e) {
    e.preventDefault();
    try { await api.put("/profile", p); setMsg({ text: "Profile updated.", bad: false }); }
    catch (err) { setMsg({ text: errMsg(err, "Unable to update."), bad: true }); }
  }
  async function savePassword(e) {
    e.preventDefault();
    if (pw.next !== pw.confirm) return setPwMsg({ text: "New passwords do not match.", bad: true });
    try {
      await api.put("/profile/password", { current: pw.current, next: pw.next });
      setPw({ current: "", next: "", confirm: "" }); setPwMsg({ text: "Password changed.", bad: false });
    } catch (err) { setPwMsg({ text: errMsg(err, "Unable to change password."), bad: true }); }
  }
  const Note = ({ m }) => m.text && <p className={m.bad ? "text-red-600" : "text-emerald-700"}>{m.text}</p>;

  return (
    <div className="space-y-6">
  <h1 className="text-2xl font-bold">My Profile</h1>
  <div className="grid items-start gap-6 lg:grid-cols-[2fr_2fr]">

  <Card title="Personal information">
        <form onSubmit={saveProfile} className="grid gap-4 md:grid-cols-2">
          <label className="text-sm">Full name <input value={p.full_name} disabled className={locked} /></label>
          {p.role === "student"
            ? <label className="text-sm">Student number <input value={p.student_no || ""} disabled className={locked} /></label>
            : <label className="text-sm">Role / Department <input value={`${p.role}${p.department ? " · " + p.department : ""}`} disabled className={locked} /></label>}
          <label className="text-sm">Email<input name="email" type="email" value={p.email} onChange={set} required className={`w-full ${input}`} /></label>
          <label className="text-sm">Phone<input name="phone" value={p.phone || ""} onChange={set} className={`w-full ${input}`} /></label>
          {p.role === "student" && <>
            <label className="text-sm">Course<input name="course" value={p.course || ""} onChange={set} className={`w-full ${input}`} /></label>
            <label className="text-sm">Year level
              <select name="year_level" value={p.year_level || ""} onChange={set} className={`w-full ${input}`}>
                <option value="">Select</option>{["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"].map((y) => <option key={y}>{y}</option>)}
              </select></label></>}
          <button className="rounded bg-teal-700 p-3 text-white hover:bg-teal-800 md:col-span-2">Save changes</button>
          <div className="md:col-span-2"><Note m={msg} /></div>
        </form>
      </Card>

      <Card title="Change password">
        <form onSubmit={savePassword} className="grid gap-4 md:grid-cols-3">
          <input type="password" placeholder="Current password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required className={input} />
          <input type="password" placeholder="New password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required className={input} />
          <input type="password" placeholder="Confirm new password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required className={input} />
          <button className="rounded bg-slate-700 p-3 text-white hover:bg-slate-800 md:col-span-3">Update password</button>
          <div className="md:col-span-3"><Note m={pwMsg} /></div>
        </form>
      </Card>
    </div>
    </div>
  );
}