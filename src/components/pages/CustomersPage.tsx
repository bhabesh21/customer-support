"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Search, UsersRound } from "lucide-react";
import { CustomerAvatar } from "@/components/Avatar";
import { useAppSelector } from "@/redux/hooks";
import { formatRelativeTime } from "@/lib/format";

export default function CustomersPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const customers = useAppSelector((state) => state.workspace.customers);
  const tickets = useAppSelector((state) => state.workspace.tickets);

  const rows = useMemo(() => customers.map((customer) => {
    const related = tickets.filter((ticket) => ticket.customerId === customer.id);
    return {
      customer,
      related,
      open: related.filter((ticket) => !["Resolved", "Closed"].includes(ticket.status)).length,
      lastActivity: related.reduce((latest, ticket) => Date.parse(ticket.updatedAt) > Date.parse(latest) ? ticket.updatedAt : latest, related[0]?.updatedAt ?? customer.since),
    };
  }).filter(({ customer, open }) => {
    const normalized = query.trim().toLowerCase();
    const matchesSearch = !normalized || [customer.name, customer.email, customer.company, customer.phone]
      .some((value) => value.toLowerCase().includes(normalized));
    return matchesSearch && (filter === "all" || (filter === "active" ? open > 0 : open === 0));
  }), [customers, tickets, query, filter]);

  return (
    <div className="page-stack">
      <section className="page-heading-row">
        <div><span className="eyebrow"></span><h1>Customers</h1></div>
      </section>
      <section className="panel data-panel">
        <div className="list-toolbar">
          <div className="ticket-filters">
            <label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customers..." aria-label="Search customers" /></label>
            <label className="select-field"><UsersRound size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter customers"><option value="all">All customers</option><option value="active">Has open tickets</option><option value="inactive">No open tickets</option></select></label>
          </div>
        </div>
        <div className="table-scroll">
          <table className="customers-table">
            <thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Company</th><th>Total tickets</th><th>Open tickets</th><th>Customer since</th><th>Recent activity</th><th /></tr></thead>
            <tbody>
              {rows.map(({ customer, related, open, lastActivity }) => (
                <tr key={customer.id} onClick={() => router.push(`/customers/${customer.id}`)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") router.push(`/customers/${customer.id}`); }}>
                  <td><Link className="table-customer" href={`/customers/${customer.id}`} onClick={(event) => event.stopPropagation()}><CustomerAvatar customer={customer} size="sm" /><strong>{customer.name}</strong></Link></td>
                  <td><a href={`mailto:${customer.email}`} onClick={(event) => event.stopPropagation()}>{customer.email}</a></td>
                  <td>{customer.phone}</td>
                  <td>{customer.company}</td>
                  <td><span className="customer-count">{related.length}</span></td>
                  <td><span className={`customer-count${open ? " count-open" : ""}`}>{open}</span></td>
                  <td>{customer.since}</td>
                  <td>{related.length ? formatRelativeTime(lastActivity) : "—"}</td>
                  <td><Link className="table-open-link" href={`/customers/${customer.id}`} aria-label={`View ${customer.name}`} onClick={(event) => event.stopPropagation()}><ArrowUpRight size={16} /></Link></td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td className="table-empty-cell" colSpan={9}><div className="table-empty"><span className="empty-graphic">⌕</span><strong>No customers found</strong><span>Try a different search or filter.</span></div></td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
