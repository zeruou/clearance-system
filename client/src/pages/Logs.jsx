import { useEffect, useState } from "react";
import api from "../services/api";
import { Card, Table, fmt, input } from "../ui";

export default function Logs() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  useEffect(() => { api.get("/logs", { params: { search } }).then((r) => setRows(r.data)); }, [search]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Activity Logs</h1>
      <Card>
        <input placeholder="Search user, action or details" value={search} onChange={(e) => setSearch(e.target.value)} className={`mb-4 w-full ${input}`} />
        <Table head={["When", "User", "Action", "Details"]}>
          {rows.map((l) => (
            <tr key={l.id} className="border-t"><td className="p-3">{fmt(l.created_at)}</td><td className="p-3">{l.user_name}</td>
              <td className="p-3 font-medium">{l.action}</td><td className="p-3">{l.details}</td></tr>))}
        </Table>
      </Card>
    </div>
  );
}
