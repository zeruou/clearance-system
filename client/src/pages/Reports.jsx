import { useEffect, useState } from "react";
import api from "../services/api";
import { Badge, Card, Table, input } from "../ui";

export default function Reports() {
  const [sy, setSy] = useState("");
  const [data, setData] = useState({ byDept: [], students: [] });
  useEffect(() => { api.get("/reports", { params: { school_year: sy || undefined } }).then((r) => setData(r.data)).catch(console.error); }, [sy]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Reports</h1>
        <div className="flex gap-2">
          <input placeholder="Filter by school year (2026-2027)" value={sy} onChange={(e) => setSy(e.target.value)} className={input} />
          <button onClick={() => window.print()} className="rounded bg-teal-700 px-4 text-white">Print</button>
        </div>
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
