"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Clock3,
  Inbox,
  MessageSquareText,
  Sparkles,
  TicketCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import DashboardCards from "@/components/DashboardCards";
import TicketTable from "@/components/TicketTable";
import ActivityTimeline from "@/components/ActivityTimeline";
import { useAppSelector } from "@/redux/hooks";
import { isToday } from "@/lib/format";
import type { DashboardMetric } from "@/components/DashboardCards";
import type { Ticket } from "@/types";

const chartColors = ["#7869e9", "#f0ac70", "#5cb488", "#e27b86", "#a3a1b7"];

function getLastSevenDays(tickets: Ticket[]) {
  const now = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (6 - index));
    const key = date.toLocaleDateString("en-CA");
    const dayTickets = tickets.filter((ticket) => new Date(ticket.createdAt).toLocaleDateString("en-CA") === key);
    return { day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date), tickets: dayTickets.length };
  });
}

export default function DashboardPage() {
  const tickets = useAppSelector((state) => state.workspace.tickets);
  const customers = useAppSelector((state) => state.workspace.customers);
  const activeTickets = tickets.filter((ticket) => !["Resolved", "Closed"].includes(ticket.status));
  const highPriority = activeTickets.filter((ticket) => ["High", "Urgent"].includes(ticket.priority)).length;
  const waiting = tickets.filter((ticket) => ticket.status === "Waiting for Customer").length;
  const resolvedToday = tickets.filter((ticket) => ticket.status === "Resolved" && isToday(ticket.updatedAt)).length;
  const responses = tickets.map((ticket) => ticket.firstResponseMinutes).filter((value): value is number => value !== null);
  const averageResponse = responses.length ? Math.round(responses.reduce((total, value) => total + value, 0) / responses.length) : 0;

  const metrics: DashboardMetric[] = [
    { label: "Total open tickets", value: activeTickets.length, caption: "Across all statuses", Icon: Inbox, tone: "purple" },
    { label: "High priority", value: highPriority, caption: "Needs attention", Icon: Sparkles, tone: "rose" },
    { label: "Waiting for customer", value: waiting, caption: "Awaiting a reply", Icon: Clock3, tone: "amber" },
    { label: "Resolved today", value: resolvedToday, caption: "Great work, team", Icon: TicketCheck, tone: "green" },
    { label: "Avg. response time", value: `${averageResponse}m`, caption: "First reply average", Icon: MessageSquareText, tone: "blue" },
  ];

  const trend = getLastSevenDays(tickets);
  const statusData = ["Open", "In Progress", "Waiting for Customer", "Resolved", "Closed"].map((status) => ({
    name: status,
    value: tickets.filter((ticket) => ticket.status === status).length,
  })).filter((item) => item.value > 0);
  const latestTickets = [...tickets].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)).slice(0, 5);
  const activity = tickets.flatMap((ticket) => ticket.activity).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 8);

  return (
    <div className="page-stack">
      <section className="dashboard-welcome page-heading-row">
        <div><span className="eyebrow"><span className="eyebrow-dot" />SATURDAY, DECEMBER 5, 2026</span><h1>Good morning,bhabesh <span className="greeting-spark">✦</span></h1><p>Here&apos;s what&apos;s happening with your support team today.</p></div>
      </section>

      <DashboardCards metrics={metrics} />

      <section className="dashboard-charts">
        <article className="panel chart-panel">
          <div className="panel-heading"><div><span className="panel-kicker">YOUR SUPPORT PULSE</span><h2>Ticket analytics</h2></div><span className="chart-period">Last 7 days <span>⌄</span></span></div>
          <div className="chart-legend"><span><i className="legend-purple" />New tickets</span><span className="chart-caption">Created per day</span></div>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#f0eff5" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#9998a8", fontSize: 11 }} dy={8} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#aaa9b6", fontSize: 10 }} />
                <Tooltip cursor={{ fill: "#f7f5ff" }} contentStyle={{ border: "1px solid #eeedf3", borderRadius: 9, fontSize: 12 }} />
                <Bar dataKey="tickets" name="New tickets" fill="#7869e9" radius={[5, 5, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="panel chart-panel distribution-panel">
          <div className="panel-heading"><div><span className="panel-kicker">AT A GLANCE</span><h2>Ticket distribution</h2></div><button className="subtle-icon-button" aria-label="View all tickets"><Link href="/tickets"><ArrowUpRight size={17} /></Link></button></div>
          <div className="distribution-content">
            <div className="donut-chart">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius="69%" outerRadius="92%" paddingAngle={3} stroke="none">
                    {statusData.map((item, index) => <Cell key={item.name} fill={chartColors[index % chartColors.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ border: "1px solid #eeedf3", borderRadius: 9, fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center"><strong>{tickets.length}</strong><span>tickets</span></div>
            </div>
            <div className="distribution-legend">{statusData.map((item, index) => <div key={item.name}><i style={{ backgroundColor: chartColors[index % chartColors.length] }} /><span>{item.name}</span><strong>{item.value}</strong></div>)}</div>
          </div>
        </article>
      </section>

      <section className="dashboard-lower">
        <article className="panel recent-tickets-panel">
          <div className="panel-heading"><div><span className="panel-kicker">STAY ON TOP OF THINGS</span><h2>Recent tickets</h2></div><Link className="panel-link" href="/tickets">View all tickets <ArrowUpRight size={14} /></Link></div>
          <TicketTable tickets={latestTickets} customers={customers} compact />
        </article>
        <article className="panel recent-activity-panel">
          <div className="panel-heading"><div><span className="panel-kicker">TEAM WORKSPACE</span><h2>Recent activity</h2></div><span className="activity-live"><i />Live</span></div>
          <ActivityTimeline events={activity} />
        </article>
      </section>
    </div>
  );
}
