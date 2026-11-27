import { useEffect, useState } from "react";
import api from "../services/api";
import { Badge, Bar, BarChart, Card, Donut, Table, fmt } from "../ui";

const n = (v) => Number(v) || 0;

export default function Dashboard({ user }) {
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/dashboard").then((r) => setD(r.data)).catch(console.error); }, []);
  if (!d) return <p>Loading dashboard...</p>;
  const c = d.cards;
  const cards = [["Total requests", c.total, "border-slate-400"], ["Pending", c.pending, "border-amber-400"],
    ["In progress", c.inprogress, "border-sky-500"], ["Cleared", c.cleared, "border-emerald-500"], ["Rejected", c.rejected, "border-red-500"]];
  const pie = [
    { label: "Pending", value: n(c.pending), color: "#f59e0b" }, { label: "In Progress", value: n(c.inprogress), color: "#0ea5e9" },
    { label: "Cleared", value: n(c.cleared), color: "#10b981" }, { label: "Rejected", value: n(c.rejected), color: "#ef4444" }];
  const rows = d.byDept.map((x) => ({ name: x.name, approved: n(x.approved), pending: n(x.pending), rejected: n(x.rejected) }));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Welcome, {user.full_name}</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map(([label, v, b]) => (
          <div key={label} className={`rounded-lg border-l-4 bg-white p-4 shadow-sm ${b}`}>
            <p className="text-sm text-slate-500">{label}</p><p className="text-3xl font-bold">{v || 0}</p>
          </div>))}
      </div>
      <Card title={user.role === "student" ? "Your clearance progress" : "Overall approval progress"}>
        <Bar value={d.progress} /><p className="mt-2 text-sm text-slate-600">{d.progress}% of department sign-offs approved</p>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Requests by status"><Donut data={pie} /></Card>
        <Card title="Sign-offs by department"><BarChart rows={rows} /></Card>
      </div>
      <Card title="Recent requests">
        <Table head={["ID", "Student", "Term", "Status", "Submitted"]}>
          {d.recent.map((r) => (
            <tr key={r.id} className="border-t"><td className="p-3">#{r.id}</td><td className="p-3">{r.full_name}</td>
              <td className="p-3">{r.school_year} · {r.semester}</td><td className="p-3"><Badge s={r.status} /></td><td className="p-3">{fmt(r.created_at)}</td></tr>))}
        </Table>
        {d.recent.length === 0 && <p className="p-3 text-slate-500">No requests yet.</p>}
      </Card>
    </div>
  );
}