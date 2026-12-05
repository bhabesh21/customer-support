"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Building2, Mail, Phone, Tag } from "lucide-react";
import { CustomerAvatar } from "@/components/Avatar";
import TicketTable from "@/components/TicketTable";
import ActivityTimeline from "@/components/ActivityTimeline";
import { useAppSelector } from "@/redux/hooks";

export default function CustomerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const customers = useAppSelector((state) => state.workspace.customers);
  const tickets = useAppSelector((state) => state.workspace.tickets);
  const customer = customers.find((item) => item.id === id);
  const related = tickets.filter((ticket) => ticket.customerId === id);
  const activity = related.flatMap((ticket) => ticket.activity).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const openCount = related.filter((ticket) => !["Resolved", "Closed"].includes(ticket.status)).length;

  if (!customer) return <div className="not-found-panel"><h1>Customer not found</h1><p>This customer may have been removed from the workspace.</p><Link className="button-primary" href="/customers"><ArrowLeft size={15} />Back to customers</Link></div>;

  return (
    <div className="page-stack">
      <Link className="back-link" href="/customers"><ArrowLeft size={15} />Back to customers</Link>
      <section className="customer-profile-hero panel">
        <div className="profile-hero-main"><CustomerAvatar customer={customer} size="lg" /><div><span className="eyebrow"><span className="eyebrow-dot" />CUSTOMER PROFILE</span><h1>{customer.name}</h1><p>Customer since {customer.since} <span>·</span> {customer.company}</p></div></div>
        <div className="profile-actions"><a className="button-secondary" href={`mailto:${customer.email}`}><Mail size={15} />Email customer</a><button className="button-primary" onClick={() => window.dispatchEvent(new CustomEvent("helio:create-ticket", { detail: { customerId: customer.id } }))}>Open a ticket</button></div>
      </section>
      <section className="customer-profile-grid">
        <div className="customer-profile-main">
          <article className="panel customer-overview-card">
            <div className="panel-heading"><div><span className="panel-kicker">CUSTOMER OVERVIEW</span><h2>Contact information</h2></div></div>
            <div className="profile-contact-grid">
              <div><Mail size={16} /><span><small>Email address</small><a href={`mailto:${customer.email}`}>{customer.email}</a></span></div>
              <div><Phone size={16} /><span><small>Phone number</small><a href={`tel:${customer.phone.replace(/[^\d+]/g, "")}`}>{customer.phone}</a></span></div>
              <div><Building2 size={16} /><span><small>Company</small><strong>{customer.company}</strong></span></div>
              <div><Tag size={16} /><span><small>Customer tags</small><strong>{customer.tags.join(", ") || "No tags"}</strong></span></div>
            </div>
          </article>
          <article className="panel customer-tickets-card">
            <div className="panel-heading"><div><span className="panel-kicker">CONVERSATION HISTORY</span><h2>Tickets <span className="count-pill">{related.length}</span></h2></div><Link className="panel-link" href="/tickets">Browse all <ArrowLeft className="arrow-forward" size={14} /></Link></div>
            <TicketTable tickets={[...related].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))} customers={customers} compact />
          </article>
        </div>
        <aside className="customer-profile-side">
          <div className="panel customer-numbers">
            <div><strong>{related.length}</strong><span>Total tickets</span></div>
            <div><strong>{openCount}</strong><span>Open tickets</span></div>
          </div>
          <article className="panel customer-history-activity"><div className="panel-heading"><div><span className="panel-kicker">LATEST UPDATES</span><h2>Recent activity</h2></div></div><ActivityTimeline events={activity} /></article>
        </aside>
      </section>
    </div>
  );
}
