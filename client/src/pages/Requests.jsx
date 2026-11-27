import { useEffect, useState } from "react";
import api, { errMsg } from "../services/api";
import { Badge, Bar, Card, Select, Table, fmt, input, SEMESTERS, STATUSES, YEAR_LEVELS } from "../ui";

const empty = { school_year: "2026-2027", semester: "1st Semester", purpose: "", agreed: false };

export default function Requests({ user }) {
  const [rows, setRows] = useState([]);
  const empty_f = { search: "", status: "", school_year: "", semester: "", course: "", year_level: "" };
  const [filters, setFilters] = useState(empty_f);
  const [opts, setOpts] = useState({ school_years: [], courses: [] });
  useEffect(() => { api.get("/filters").then((r) => setOpts(r.data)); }, []);
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [remarks, setRemarks] = useState({});
  const [msg, setMsg] = useState({ text: "", bad: false });
  const isStudent = user.role === "student";
  const say = (text, bad = false) => setMsg({ text, bad });

  const [tasks, setTasks] = useState([]);
  const loadTasks = () => user.role === "officer" && api.get("/tasks").then((r) => setTasks(r.data)).catch(console.error);
  useEffect(() => { loadTasks(); }, []);
  async function actTask(t, status) {
    try {
      await api.patch(`/items/${t.id}`, { status, remarks: remarks[`t${t.id}`] || "" });
      say(`Request #${t.request_id} ${status.toLowerCase()}.`); loadTasks(); load();
    } catch (err) { say(errMsg(err, "Unable to review."), true); }
  }

  const load = () => api.get("/requests", { params: filters }).then((r) => setRows(r.data)).catch(console.error);
  useEffect(() => { load(); }, [filters]);
  const open = (id) => api.get(`/requests/${id}`).then((r) => setDetail(r.data));

  async function save(e) {
    e.preventDefault(); say("");
    try {
      if (editId) { await api.put(`/requests/${editId}`, { purpose: form.purpose }); say("Request updated."); }
      else { await api.post("/requests", form); say("Clearance request submitted."); }
      setForm(empty); setEditId(null); load();
    } catch (err) { say(errMsg(err, "Unable to save."), true); }
  }
  async function cancel(id) {
    if (!window.confirm("Cancel this clearance request?")) return;
    try { await api.delete(`/requests/${id}`); say("Request cancelled."); setDetail(null); load(); }
    catch (err) { say(errMsg(err, "Unable to cancel."), true); }
  }
  async function review(item, status) {
    try {
      await api.patch(`/items/${item.id}`, { status, remarks: remarks[item.id] || "" });
      say(`${item.department} ${status.toLowerCase()}.`); open(detail.id); loadTasks(); load();
    } catch (err) { say(errMsg(err, "Unable to review."), true); }
  }
  const canReview = (item) => user.role === "admin" || item.department_id === user.department_id;

    // Detail view: replaces the list, form and filters
  if (detail) {
    return (
      <div className="space-y-6">
        {msg.text && <p className={msg.bad ? "text-red-600" : "text-emerald-700"}>{msg.text}</p>}
        <Card title={`Request #${detail.id} · ${detail.full_name} (${detail.student_no})`}>
          <p className="mb-1 text-sm text-slate-600">{detail.school_year} · {detail.semester} · submitted {fmt(detail.created_at)}</p>
          <p className="mb-4">Purpose: {detail.purpose} <Badge s={detail.status} /></p>
          <Table head={["Department", "Status", "Remarks", "Reviewed by", ...(isStudent ? [] : ["Action"])]}>
            {detail.items.map((it) => (
              <tr key={it.id} className="border-t">
                <td className="p-3">{it.department}</td>
                <td className="p-3"><Badge s={it.status} /></td>
                <td className="p-3">{it.remarks || "-"}</td>
                <td className="p-3">{it.reviewed_by ? `${it.reviewed_by} · ${fmt(it.reviewed_at)}` : "-"}</td>
                {!isStudent && (
                  <td className="p-3">
                    {canReview(it) && detail.status !== "Cancelled" ? (
                      <div className="flex flex-wrap gap-2">
                        <input placeholder="Remarks" value={remarks[it.id] || ""}
                          onChange={(e) => setRemarks({ ...remarks, [it.id]: e.target.value })}
                          className={`w-40 ${input}`} />
                        <button onClick={() => review(it, "Approved")} className="rounded bg-emerald-600 px-3 py-1.5 text-white">Approve</button>
                        <button onClick={() => review(it, "Rejected")} className="rounded bg-red-500 px-3 py-1.5 text-white">Reject</button>
                      </div>
                    ) : "-"}
                  </td>
                )}
              </tr>
            ))}
          </Table>
          <button onClick={() => { setDetail(null); setMsg({ text: "", bad: false }); load(); }}
            className="mt-4 rounded bg-slate-500 px-4 py-2 text-white hover:bg-slate-600">
            Back
          </button>
        </Card>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{isStudent ? "My Clearance" : "Clearance Requests"}</h1>
      {msg.text && <p className={msg.bad ? "text-red-600" : "text-emerald-700"}>{msg.text}</p>}
      {user.role === "officer" && (
        <Card title={`Pending tasks for your department (${tasks.length})`} className="!border-amber-300">
          {tasks.length === 0 ? (
            <p className="text-emerald-700">You have no pending tasks. You're all caught up!</p>
          ) : (
            <Table head={["Request", "Student", "Term", "Purpose", "Submitted", "Action"]}>
              {tasks.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="p-3">#{t.request_id}</td>
                  <td className="p-3">{t.full_name}<br /><span className="text-xs text-slate-500">{t.student_no}</span></td>
                  <td className="p-3">{t.school_year} · {t.semester}</td>
                  <td className="p-3">{t.purpose}</td>
                  <td className="p-3">{fmt(t.created_at)}</td>
                  <td className="p-3"><div className="flex flex-wrap gap-2">
                    <input placeholder="Remarks" value={remarks[`t${t.id}`] || ""}
                      onChange={(e) => setRemarks({ ...remarks, [`t${t.id}`]: e.target.value })} className={`w-36 ${input}`} />
                    <button onClick={() => actTask(t, "Approved")} className="rounded bg-emerald-600 px-3 py-1.5 text-white">Approve</button>
                    <button onClick={() => actTask(t, "Rejected")} className="rounded bg-red-500 px-3 py-1.5 text-white">Reject</button>
                  </div></td>
                </tr>))}
            </Table>)}
        </Card>)}
      {isStudent && (
        <Card title={editId ? "Edit request purpose" : "Submit a clearance request"}>
          <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
            <input value={form.school_year} onChange={(e) => setForm({ ...form, school_year: e.target.value })} disabled={!!editId} placeholder="School year" className={input} />
            <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} disabled={!!editId} className={input}>
              <option>1st Semester</option><option>2nd Semester</option><option>Summer</option></select>
            <input value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder="Purpose (e.g. Graduation, Transfer)" required className={`md:col-span-2 ${input}`} />
            {!editId && (
              <label className="flex items-start gap-2 text-sm md:col-span-2">
                <input type="checkbox" checked={form.agreed} onChange={(e) => setForm({ ...form, agreed: e.target.checked })} className="mt-1" />
                <span><b>Terms and conditions:</b> I can edit or cancel this request within 3 days of submitting it, and only while no department has reviewed it. After that, the request is locked. Each department must approve before I am cleared.</span>
              </label>)}
            <button className="rounded bg-teal-700 p-3 text-white hover:bg-teal-800">{editId ? "Save changes" : "Submit request"}</button>
            {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }} className="rounded bg-slate-500 p-3 text-white">Cancel edit</button>}
          </form>
        </Card>)}

      <Card>
          <div className="mb-4 flex flex-wrap gap-3">
          <input placeholder="Search name, student no. or purpose" value={filters.search} onChange={setF("search")} className={`min-w-64 flex-1 ${input}`} />
          <Select value={filters.school_year} onChange={setF("school_year")} all="All school years" options={opts.school_years} />
          <Select value={filters.semester} onChange={setF("semester")} all="All semesters" options={SEMESTERS} />
          <Select value={filters.status} onChange={setF("status")} all="All statuses" options={STATUSES} />
          {!isStudent && <>
            <Select value={filters.course} onChange={setF("course")} all="All courses" options={opts.courses} />
            <Select value={filters.year_level} onChange={setF("year_level")} all="All year levels" options={YEAR_LEVELS} />
          </>}
          <button onClick={() => setFilters(empty_f)} className="rounded bg-slate-200 px-4 text-sm hover:bg-slate-300">Clear</button>
        </div>
        <Table head={["ID", "Student", "Term", "Purpose", "Progress", "Status", "Actions"]}>
          {rows.map((r) => (
            <tr key={r.id} className="border-t">
              <td className="p-3">#{r.id}</td>
              <td className="p-3">{r.full_name}<br /><span className="text-xs text-slate-500">{r.student_no}</span></td>
              <td className="p-3">{r.school_year}<br /><span className="text-xs text-slate-500">{r.semester}</span></td>
              <td className="p-3">{r.purpose}</td>
              <td className="w-36 p-3"><Bar value={Math.round((r.approved / r.total) * 100)} /><span className="text-xs">{r.approved}/{r.total}</span></td>
              <td className="p-3"><Badge s={r.status} /></td>
              <td className="p-3"><div className="flex gap-2">
                <button onClick={() => open(r.id)} className="rounded bg-teal-700 px-3 py-1.5 text-white hover:bg-teal-800">View</button>
                {isStudent && !!r.editable && <>
                  <button onClick={() => { setEditId(r.id); setForm({ ...empty, purpose: r.purpose, school_year: r.school_year, semester: r.semester }); window.scrollTo(0, 0); }} className="rounded bg-amber-500 px-3 py-1.5 text-white hover:bg-amber-600">Edit</button>
                  <button onClick={() => cancel(r.id)} className="rounded bg-red-500 px-3 py-1.5 text-white hover:bg-red-600">Cancel</button></>}
              </div></td>
            </tr>))}
        </Table>
        {rows.length === 0 && <p className="p-3 text-slate-500">No requests match your filters.</p>}
      </Card>

      {detail && (
        <Card title={`Request #${detail.id} · ${detail.full_name} (${detail.student_no})`}>
          <p className="mb-1 text-sm text-slate-600">{detail.school_year} · {detail.semester} · submitted {fmt(detail.created_at)}</p>
          <p className="mb-4">Purpose: {detail.purpose} <Badge s={detail.status} /></p>
          <Table head={["Department", "Status", "Remarks", "Reviewed by", ...(isStudent ? [] : ["Action"])]}>
            {detail.items.map((it) => (
              <tr key={it.id} className="border-t">
                <td className="p-3">{it.department}</td><td className="p-3"><Badge s={it.status} /></td>
                <td className="p-3">{it.remarks || "-"}</td>
                <td className="p-3">{it.reviewed_by ? `${it.reviewed_by} · ${fmt(it.reviewed_at)}` : "-"}</td>
                {!isStudent && <td className="p-3">{canReview(it) && detail.status !== "Cancelled" ? (
                  <div className="flex flex-wrap gap-2">
                    <input placeholder="Remarks" value={remarks[it.id] || ""} onChange={(e) => setRemarks({ ...remarks, [it.id]: e.target.value })} className={`w-40 ${input}`} />
                    <button onClick={() => review(it, "Approved")} className="rounded bg-emerald-600 px-3 py-1.5 text-white">Approve</button>
                    <button onClick={() => review(it, "Rejected")} className="rounded bg-red-500 px-3 py-1.5 text-white">Reject</button>
                  </div>) : "-"}</td>}
              </tr>))}
          </Table>
          <button onClick={() => setDetail(null)} className="mt-4 rounded bg-slate-500 px-4 py-2 text-white">Close</button>
        </Card>)}
    </div>
  );
}
