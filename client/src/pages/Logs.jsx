import { useEffect, useState } from "react";
import api from "../services/api";
import { Card, Select, Table, fmt, input } from "../ui";
const ACTIONS = ["LOGIN", "REGISTER", "REQUEST_SUBMIT", "REQUEST_EDIT", "REQUEST_CANCEL", "ITEM_APPROVED", "ITEM_REJECTED", "DEPT_ADD", "DEPT_EDIT", "DEPT_DELETE", "PROFILE_EDIT", "PASSWORD_CHANGE"];

export default function Logs() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");
  useEffect(() => { api.get("/logs", { params: { search, action } }).then((r) => setRows(r.data)); }, [search, action]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Activity Logs</h1>
      <Card>
                <div className="mb-4 flex flex-wrap gap-3">
          <input placeholder="Search user, action or details" value={search} onChange={(e) => setSearch(e.target.value)} className={`min-w-64 flex-1 ${input}`} />
          <Select value={action} onChange={(e) => setAction(e.target.value)} all="All actions" options={ACTIONS} />
        </div>
        <Table head={["When", "User", "Action", "Details"]}>
          {rows.map((l) => (
            <tr key={l.id} className="border-t"><td className="p-3">{fmt(l.created_at)}</td><td className="p-3">{l.user_name}</td>
              <td className="p-3 font-medium">{l.action}</td><td className="p-3">{l.details}</td></tr>))}
        </Table>
      </Card>
    </div>
  );
}
