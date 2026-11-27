import { useEffect, useState } from "react";
import api from "../services/api";
import { Badge, BarChart, Card, Donut, Select, Table, SEMESTERS, YEAR_LEVELS } from "../ui";


export default function Reports() {
  const [f, setFilter] = useState({ school_year: "", semester: "", course: "", year_level: "" });
  const [opts, setOpts] = useState({ school_years: [], courses: [] });
  useEffect(() => { api.get("/filters").then((r) => setOpts(r.data)); }, []);
  useEffect(() => { api.get("/reports", { params: f }).then((r) => setData(r.data)).catch(console.error); }, [f]);
  const set = (k) => (e) => setFilter({ ...f, [k]: e.target.value });
  const [data, setData] = useState({ byDept: [], students: [] });
  const n = (v) => Number(v) || 0;
  const rows = data.byDept.map((d) => ({ name: d.department, approved: n(d.approved), pending: n(d.pending), rejected: n(d.rejected) }));
  const sum = (k) => rows.reduce((s, r) => s + r[k], 0);
  const pie = [{ label: "Approved", value: sum("approved"), color: "#10b981" },
    { label: "Pending", value: sum("pending"), color: "#f59e0b" }, { label: "Rejected", value: sum("rejected"), color: "#ef4444" }];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Reports</h1>
          <div className="flex flex-wrap gap-2">
          <Select value={f.school_year} onChange={set("school_year")} all="All school years" options={opts.school_years} />
          <Select value={f.semester} onChange={set("semester")} all="All semesters" options={SEMESTERS} />
          <Select value={f.course} onChange={set("course")} all="All courses" options={opts.courses} />
          <Select value={f.year_level} onChange={set("year_level")} all="All year levels" options={YEAR_LEVELS} />
          <button onClick={() => window.print()} className="rounded bg-teal-700 px-4 text-white">Print</button>
        </div>
      </div>
            <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Sign-off status"><Donut data={pie} /></Card>
        <Card title="Sign-offs by department"><BarChart rows={rows} /></Card>
      </div>
      <Card title="Department processing report">
        <Table head={["Department", "Total", "Approved", "Pending", "Rejected", "Avg. hours to review"]}>
          {data.byDept.map((d) => (
            <tr key={d.department} className="border-t"><td className="p-3">{d.department}</td><td className="p-3">{d.total}</td>
              <td className="p-3">{d.approved || 0}</td><td className="p-3">{d.pending || 0}</td><td className="p-3">{d.rejected || 0}</td>
              <td className="p-3">{d.avg_hours ?? "-"}</td></tr>))}
        </Table>
      </Card>
      <Card title="Student clearance report">
        <Table head={["Student no.", "Name", "Term", "Sign-offs", "Status"]}>
          {data.students.map((s, i) => (
            <tr key={i} className="border-t"><td className="p-3">{s.student_no}</td><td className="p-3">{s.full_name}</td>
              <td className="p-3">{s.school_year} · {s.semester}</td><td className="p-3">{s.approved}/{s.total}</td><td className="p-3"><Badge s={s.status} /></td></tr>))}
        </Table>
      </Card>
    </div>
  );
}
