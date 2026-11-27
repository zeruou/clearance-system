import { useEffect, useState } from "react";
import api from "../services/api";
import { Badge, Bar, Card, Table, fmt } from "../ui";

export default function Dashboard({ user }) {
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/dashboard").then((r) => setD(r.data)).catch(console.error); }, []);
  if (!d) return <p>Loading dashboard...</p>;
  const c = d.cards;
  const cards = [["Total requests", c.total, "border-slate-400"], ["Pending", c.pending, "border-amber-400"],
    ["In progress", c.inprogress, "border-sky-500"], ["Cleared", c.cleared, "border-emerald-500"], ["Rejected", c.rejected, "border-red-500"]];
  const max = Math.max(1, ...d.byDept.map((x) => +x.approved + +x.pending + +x.rejected));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Welcome, {user.full_name}</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map(([label, n, b]) => (
          <div key={label} className={`rounded-lg border-l-4 bg-white p-4 shadow-sm ${b}`}>
            <p className="text-sm text-slate-500">{label}</p><p className="text-3xl font-bold">{n || 0}</p>
          </div>))}
      </div>
      <Card title={user.role === "student" ? "Your clearance progress" : "Overall approval progress"}>
        <Bar value={d.progress} /><p className="mt-2 text-sm text-slate-600">{d.progress}% of department sign-offs approved</p>
      </Card>
      <Card title="Sign-offs by department">
        <div className="space-y-3">
          {d.byDept.map((x) => (
            <div key={x.name} className="grid grid-cols-[110px_1fr] items-center gap-3 text-sm">
              <span>{x.name}</span>
              <div className="flex h-5 overflow-hidden rounded bg-slate-100">
                <div className="bg-emerald-500" style={{ width: `${(x.approved / max) * 100}%` }} title={`Approved ${x.approved}`} />
                <div className="bg-amber-400" style={{ width: `${(x.pending / max) * 100}%` }} title={`Pending ${x.pending}`} />
                <div className="bg-red-500" style={{ width: `${(x.rejected / max) * 100}%` }} title={`Rejected ${x.rejected}`} />
              </div>
            </div>))}
        </div>
        <p className="mt-3 text-xs text-slate-500">Green approved, yellow pending, red rejected.</p>
      </Card>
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
