import type { LucideIcon } from "lucide-react";

export type DashboardMetric = {
  label: string;
  value: string | number;
  trend?: string;
  caption?: string;
  Icon: LucideIcon;
  tone: "purple" | "rose" | "amber" | "green" | "blue";
};

export default function DashboardCards({ metrics }: { metrics: DashboardMetric[] }) {
  return (
    <section className="dashboard-stats" aria-label="Support overview">
      {metrics.map(({ label, value, trend, caption, Icon, tone }) => (
        <article className="stat-card" key={label}>
          <div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={17} /></span></div>
          <div className="stat-value">{value}{trend && <span className="stat-change">{trend}</span>}</div>
          <div className="stat-foot"><span>{caption}</span><div className={`mini-bars bars-${tone}`}><i /><i /><i /><i /><i /><i /><i /></div></div>
        </article>
      ))}
    </section>
  );
}
