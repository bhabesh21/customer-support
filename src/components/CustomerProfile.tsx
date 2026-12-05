import Link from "next/link";
import { Building2, ExternalLink, Mail, Phone } from "lucide-react";
import { CustomerAvatar } from "@/components/Avatar";
import StatusBadge from "@/components/StatusBadge";
import ActivityTimeline from "@/components/ActivityTimeline";
import { formatRelativeTime } from "@/lib/format";
import type { ActivityEvent, Customer, Ticket } from "@/types";

export default function CustomerProfile({
  customer,
  tickets,
  activity,
  currentTicketId,
}: { 
  customer: Customer;
  tickets: Ticket[];
  activity: ActivityEvent[];
  currentTicketId?: string;
}) {
  const customerTickets = tickets.filter((ticket) => ticket.customerId === customer.id);
  const openCount = customerTickets.filter((ticket) => !["Resolved", "Closed"].includes(ticket.status)).length;
  const previousTickets = customerTickets.filter((ticket) => ticket.id !== currentTicketId);

  return (
    <aside className="customer-profile panel">
      <div className="customer-profile-heading">
        <div><span className="panel-kicker">CUSTOMER PROFILE</span><h2>Customer</h2></div>
        <Link href={`/customers/${customer.id}`} aria-label="View full customer profile"><ExternalLink size={16} /></Link>
      </div>
      <div className="customer-identity">
        <CustomerAvatar customer={customer} size="lg" />
        <div><h3>{customer.name}</h3><span>Customer since {customer.since}</span></div>
      </div>
      <div className="customer-contact">
        <a href={`mailto:${customer.email}`}><Mail size={15} /><span>{customer.email}</span></a>
        <a href={`tel:${customer.phone.replace(/[^\d+]/g, "")}`}><Phone size={15} /><span>{customer.phone}</span></a>
        <div><Building2 size={15} /><span>{customer.company}</span></div>
      </div>
      <div className="customer-stat-row">
        <div><strong>{customerTickets.length}</strong><span>Total tickets</span></div>
        <div><strong>{openCount}</strong><span>Open tickets</span></div>
      </div>
      <section className="customer-subsection">
        <div className="subsection-title"><h3>Previous conversations</h3><Link href={`/customers/${customer.id}`}>View all</Link></div>
        {previousTickets.length ? previousTickets.slice(0, 3).map((ticket) => (
          <Link className="previous-conversation" href={`/tickets/${ticket.id}`} key={ticket.id}>
            <span className="previous-conversation-title">{ticket.subject}</span>
            <span className="previous-conversation-meta">{ticket.id} · {formatRelativeTime(ticket.updatedAt)}</span>
            <StatusBadge status={ticket.status} />
          </Link>
        )) : <p className="muted-empty">No other conversations with {customer.name.split(" ")[0]} yet.</p>}
      </section>
      <section className="customer-subsection customer-activity">
        <div className="subsection-title"><h3>Recent activity</h3><span>Latest</span></div>
        <div className="customer-activity-list"><ActivityTimeline events={activity} compact /></div>
      </section>
    </aside>
  );
}
