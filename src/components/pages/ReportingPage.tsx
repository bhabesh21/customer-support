"use client";

import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, CheckCheck, Clock3, Inbox, UsersRound } from "lucide-react";
import DashboardCards from "@/components/DashboardCards";
import ActivityTimeline from "@/components/ActivityTimeline";
import { agents } from "@/data/tickets";
import { useAppSelector } from "@/redux/hooks";
import type { DashboardMetric } from "@/components/DashboardCards";

const colors = ["#7869e9", "#f0ac70", "#5cb488", "#e27b86", "#a3a1b7"];

export default function ReportingPage() {
  const tickets = useAppSelector((state) => state.workspace.tickets);
  const resolvedCount = tickets.filter((ticket) => ticket.status === "Resolved").length;
  const pendingCount = tickets.filter((ticket) => ["Open", "In Progress", "Waiting for Customer"].includes(ticket.status)).length;
  const responseValues = tickets.map((ticket) => ticket.firstResponseMinutes).filter((value): value is number => value !== null);
  const averageResponse = responseValues.length ? Math.round(responseValues.reduce((sum, value) => sum + value, 0) / responseValues.length) : 0;
  const metrics: DashboardMetric[] = [
    { label: "Total tickets", value: tickets.length, caption: "In this workspace", Icon: Inbox, tone: "purple" },
    { label: "Resolved tickets", value: resolvedCount, caption: "Successfully closed", Icon: CheckCheck, tone: "green" },
    { label: "Pending tickets", value: pendingCount, caption: "Need a response", Icon: Activity, tone: "amber" },
    { label: "Avg. response time", value: `${averageResponse}m`, caption: "First reply average", Icon: Clock3, tone: "blue" },
    { label: "Active agents", value: agents.filter((agent) => agent.id).length, caption: "On the support team", Icon: UsersRound, tone: "rose" },
  ];

  const trend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toLocaleDateString("en-CA");
    const dayTickets = tickets.filter((ticket) => new Date(ticket.createdAt).toLocaleDateString("en-CA") === key);
    return {
      day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
      created: dayTickets.length,
      resolved: dayTickets.filter((ticket) => ticket.status === "Resolved").length,
    };
  });
  const priorityData = ["Urgent", "High", "Medium", "Low"].map((priority) => ({
    name: priority,
    value: tickets.filter((ticket) => ticket.priority === priority).length,
  })).filter((item) => item.value > 0);
  const statusData = ["Open", "In Progress", "Waiting for Customer", "Resolved", "Closed"].map((status) => ({
    name: status,
    value: tickets.filter((ticket) => ticket.status === status).length,
  })).filter((item) => item.value > 0);
  const agentStats = agents.filter((agent) => agent.id).map((agent) => {
    const assigned = tickets.filter((ticket) => ticket.agent.id === agent.id);
    const answered = assigned.map((ticket) => ticket.firstResponseMinutes).filter((value): value is number => value !== null);
    return {
      ...agent,
      assigned: assigned.length,
      resolved: assigned.filter((ticket) => ticket.status === "Resolved" || ticket.status === "Closed").length,
      avgResponse: answered.length ? `${Math.round(answered.reduce((sum, value) => sum + value, 0) / answered.length)}m` : "—",
    };
  });
  const recentActivity = tickets.flatMap((ticket) => ticket.activity).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 6);

  return (
    <div className="page-stack">
      <section className="page-heading-row"><div><span className="eyebrow"><span className="eyebrow-dot" />TEAM PERFORMANCE</span><h1>Reporting</h1><p>Understand your team&apos;s workload and customer response trends.</p></div><span className="report-period">All time <span>⌄</span></span></section>
      <DashboardCards metrics={metrics} />
      <section className="report-chart-grid">
        <article className="panel chart-panel report-trend-panel"><div className="panel-heading"><div><span className="panel-kicker">TICKET VOLUME</span><h2>Ticket trends</h2></div><span className="chart-period">Last 7 days</span></div><div className="chart-legend"><span><i className="legend-purple" />Created</span><span><i className="legend-green" />Resolved</span></div><div className="chart-frame"><ResponsiveContainer width="100%" height="100%"><LineChart data={trend} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#f0eff5" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#9998a8", fontSize: 11 }} dy={8} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#aaa9b6", fontSize: 10 }} /><Tooltip contentStyle={{ border: "1px solid #eeedf3", borderRadius: 9, fontSize: 12 }} /><Line type="monotone" dataKey="created" name="Created" stroke="#7869e9" strokeWidth={2.5} dot={{ r: 3, fill: "#7869e9" }} /><Line type="monotone" dataKey="resolved" name="Resolved" stroke="#5cb488" strokeWidth={2.5} dot={{ r: 3, fill: "#5cb488" }} /></LineChart></ResponsiveContainer></div></article>
        <article className="panel chart-panel priority-chart-panel"><div className="panel-heading"><div><span className="panel-kicker">WORKLOAD MIX</span><h2>Priority distribution</h2></div></div><div className="distribution-content"><div className="donut-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={priorityData} dataKey="value" nameKey="name" innerRadius="69%" outerRadius="92%" paddingAngle={3} stroke="none">{priorityData.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}</Pie><Tooltip contentStyle={{ border: "1px solid #eeedf3", borderRadius: 9, fontSize: 11 }} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{tickets.length}</strong><span>tickets</span></div></div><div className="distribution-legend">{priorityData.map((item, index) => <div key={item.name}><i style={{ backgroundColor: colors[index % colors.length] }} /><span>{item.name}</span><strong>{item.value}</strong></div>)}</div></div></article>
      </section>
      <section className="report-lower-grid">
        <article className="panel agent-performance"><div className="panel-heading"><div><span className="panel-kicker">TEAM OVERVIEW</span><h2>Agent performance</h2></div></div><div className="table-scroll"><table className="performance-table"><thead><tr><th>Agent</th><th>Assigned</th><th>Resolved</th><th>Avg. response</th></tr></thead><tbody>{agentStats.map((agent) => <tr key={agent.id}><td><span className={`avatar avatar-${agent.color} avatar-sm`}>{agent.initials}</span><strong>{agent.name}</strong></td><td>{agent.assigned}</td><td>{agent.resolved}</td><td>{agent.avgResponse}</td></tr>)}</tbody></table></div></article>
        <article className="panel report-status-panel"><div className="panel-heading"><div><span className="panel-kicker">TICKET LIFECYCLE</span><h2>Status distribution</h2></div></div><div className="status-bars">{statusData.map((item, index) => <div className="status-bar-row" key={item.name}><div><span>{item.name}</span><strong>{item.value}</strong></div><div className="status-bar-track"><i style={{ width: `${Math.max(4, item.value / Math.max(tickets.length, 1) * 100)}%`, background: colors[index % colors.length] }} /></div></div>)}</div><div className="report-activity"><h3>Recent activity</h3><ActivityTimeline events={recentActivity} compact /></div></article>
      </section>
    </div>
  );
}
