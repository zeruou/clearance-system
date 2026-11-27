export const STATUS = {
  Pending: "bg-amber-100 text-amber-800", "In Progress": "bg-sky-100 text-sky-800",
  Cleared: "bg-emerald-100 text-emerald-800", Approved: "bg-emerald-100 text-emerald-800",
  Rejected: "bg-red-100 text-red-800", Cancelled: "bg-slate-200 text-slate-600",
};
export const Badge = ({ s }) => <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[s] || ""}`}>{s}</span>;
export const Card = ({ title, children, className = "" }) => (
  <section className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
    {title && <h2 className="mb-4 text-lg font-semibold">{title}</h2>}{children}
  </section>
);
export const Bar = ({ value }) => (
  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
    <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${value}%` }} />
  </div>
);
export const Table = ({ head, children }) => (
  <div className="overflow-x-auto"><table className="w-full text-left text-sm">
    <thead className="bg-slate-100"><tr>{head.map((h) => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead>
    <tbody>{children}</tbody></table></div>
);
export const input = "rounded border border-slate-300 p-2.5 focus:border-teal-600 focus:outline-none";
export const fmt = (d) => new Date(d).toLocaleString();

export function Donut({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let acc = 0;
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <svg viewBox="0 0 42 42" className="h-44 w-44 -rotate-90">
        <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#e2e8f0" strokeWidth="6" />
        {total > 0 && data.map((d) => {
          const len = (d.value / total) * 100;
          const el = <circle key={d.label} cx="21" cy="21" r="15.9155" fill="none" stroke={d.color} strokeWidth="6"
            strokeDasharray={`${len} ${100 - len}`} strokeDashoffset={-acc} />;
          acc += len; return el;
        })}
      </svg>
      <ul className="space-y-1 text-sm">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm" style={{ background: d.color }} />
            {d.label}: <b>{d.value}</b>{total ? ` (${Math.round((d.value / total) * 100)}%)` : ""}
          </li>))}
      </ul>
    </div>
  );
}

export function BarChart({ rows }) {
  const max = Math.max(1, ...rows.flatMap((r) => [r.approved, r.pending, r.rejected]));
  const series = [["approved", "#10b981"], ["pending", "#f59e0b"], ["rejected", "#ef4444"]];
  return (
    <div>
      <div className="flex gap-3 overflow-x-auto">
        {rows.map((r) => (
          <div key={r.name} className="flex min-w-16 flex-1 flex-col items-center">
            <div className="flex h-44 items-end gap-1 border-b border-slate-300">
              {series.map(([k, color]) => (
                <div key={k} title={`${k}: ${r[k]}`} className="w-4 rounded-t"
                  style={{ height: `${(r[k] / max) * 100}%`, minHeight: r[k] > 0 ? 4 : 0, background: color }} />))}
            </div>
            <span className="mt-1 text-center text-xs">{r.name}</span>
          </div>))}
      </div>
      <p className="mt-3 text-xs text-slate-500">Green approved, yellow pending, red rejected.</p>
    </div>
  );
}

export const SEMESTERS = ["1st Semester", "2nd Semester", "Summer"];
export const YEAR_LEVELS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"];
export const STATUSES = ["Pending", "In Progress", "Cleared", "Rejected", "Cancelled"];
export const COURSES = ["BS Information Technology", "BS Computer Science", "BS Business Administration", "BS Education", "BS Nursing"];

export const Select = ({ value, onChange, all, options }) => (
  <select value={value} onChange={onChange} className={input}>
    <option value="">{all}</option>
    {options.map((o) => <option key={o}>{o}</option>)}
  </select>
);