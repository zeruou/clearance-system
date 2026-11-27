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
