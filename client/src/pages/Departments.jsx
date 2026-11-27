import { useEffect, useState } from "react";
import api, { errMsg } from "../services/api";
import { Card, Table, input } from "../ui";

export default function Departments() {
  const [rows, setRows] = useState([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState("");
  const load = () => api.get("/departments").then((r) => setRows(r.data));
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault(); setMsg("");
    try {
      if (editId) await api.put(`/departments/${editId}`, { name }); else await api.post("/departments", { name });
      setName(""); setEditId(null); load();
    } catch (err) { setMsg(errMsg(err, "Unable to save.")); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this department? Its sign-offs are removed too.")) return;
    await api.delete(`/departments/${id}`); load();
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Departments</h1>
      <Card title={editId ? "Edit department" : "Add department"}>
        <form onSubmit={save} className="flex flex-wrap gap-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Department name" required className={`min-w-64 flex-1 ${input}`} />
          <button className="rounded bg-teal-700 px-5 text-white">{editId ? "Update" : "Add"}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setName(""); }} className="rounded bg-slate-500 px-5 text-white">Cancel</button>}
        </form>
        {msg && <p className="mt-2 text-red-600">{msg}</p>}
        <p className="mt-3 text-xs text-slate-500">New departments apply to requests submitted from now on.</p>
      </Card>
      <Card>
        <Table head={["ID", "Name", "Actions"]}>
          {rows.map((d) => (
            <tr key={d.id} className="border-t"><td className="p-3">{d.id}</td><td className="p-3">{d.name}</td>
              <td className="p-3"><div className="flex gap-2">
                <button onClick={() => { setEditId(d.id); setName(d.name); }} className="rounded bg-amber-500 px-3 py-1.5 text-white">Edit</button>
                <button onClick={() => remove(d.id)} className="rounded bg-red-500 px-3 py-1.5 text-white">Delete</button></div></td></tr>))}
        </Table>
      </Card>
    </div>
  );
}
