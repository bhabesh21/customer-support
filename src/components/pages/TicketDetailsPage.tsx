"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronUp, Clock3, UserRound } from "lucide-react";
import { useParams } from "next/navigation";
import Conversation from "@/components/Conversation";
import CustomerProfile from "@/components/CustomerProfile";
import ConfirmDialog from "@/components/ConfirmDialog";
import PriorityBadge from "@/components/PriorityBadge";
import StatusBadge from "@/components/StatusBadge";
import { AgentAvatar, CustomerAvatar } from "@/components/Avatar";
import { agents } from "@/data/tickets";
import { formatDateTime } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  assignTicket,
  markTicketRead,
  setSelectedTicket,
  showToast,
  updateTicketPriority,
  updateTicketStatus,
} from "@/redux/ticketSlice";
import type { TicketPriority, TicketStatus } from "@/types";

const statuses: TicketStatus[] = ["Open", "In Progress", "Waiting for Customer", "Resolved", "Closed"];
const priorities: TicketPriority[] = ["Low", "Medium", "High", "Urgent"];

export default function TicketDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const tickets = useAppSelector((state) => state.workspace.tickets);
  const customers = useAppSelector((state) => state.workspace.customers);
  const ticket = tickets.find((item) => item.id === id);
  const customer = ticket && customers.find((item) => item.id === ticket.customerId);
  const [confirmClose, setConfirmClose] = useState(false);
  const [customerOpen, setCustomerOpen] = useState(true);

  useEffect(() => {
    if (!id) return;
    dispatch(setSelectedTicket(id));
    dispatch(markTicketRead(id));
  }, [dispatch, id]);

  if (!ticket || !customer) {
    return <div className="not-found-panel"><span className="not-found-mark">!</span><h1>Ticket not found</h1><p>It may have been deleted, or the link may be incorrect.</p><Link className="button-primary" href="/tickets"><ChevronLeft size={15} />Back to tickets</Link></div>;
  }

  function changeStatus(status: TicketStatus) {
    if (!ticket) return;
    dispatch(updateTicketStatus({ id: ticket.id, status }));
    dispatch(showToast({ message: `Ticket marked ${status.toLowerCase()}.`, type: "success" }));
  }

  return (
    <div className="page-stack">
      <div className="detail-back-row"><Link href="/tickets"><ChevronLeft size={16} />All tickets</Link><span>/</span><strong>{ticket.id}</strong></div>
      <div className="ticket-detail-grid">
        <div className="ticket-detail-main">
          <section className="ticket-summary panel">
            <div className="ticket-summary-top">
              <div>
                <span className="ticket-id-kicker">{ticket.id}<span className="channel-chip">{ticket.channel}</span></span>
                <h1>{ticket.subject}</h1>
                <p className="ticket-created-by"><CustomerAvatar customer={customer} size="sm" />{customer.name}<span>·</span><Clock3 size={13} />Created {formatDateTime(ticket.createdAt)}</p>
              </div>
            </div>
            <div className="ticket-properties">
              <label><span>STATUS</span><span className="property-select"><StatusBadge status={ticket.status} /><select aria-label="Ticket status" value={ticket.status} onChange={(event) => changeStatus(event.target.value as TicketStatus)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={13} /></span></label>
              <label><span>PRIORITY</span><span className="property-select"><PriorityBadge priority={ticket.priority} /><select aria-label="Ticket priority" value={ticket.priority} onChange={(event) => { dispatch(updateTicketPriority({ id: ticket.id, priority: event.target.value as TicketPriority })); dispatch(showToast({ message: "Ticket priority updated.", type: "success" })); }}>{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select><ChevronDown size={13} /></span></label>
              <label><span>ASSIGNED TO</span><span className="property-select agent-property"><AgentAvatar agent={ticket.agent} size="sm" /><select aria-label="Assigned agent" value={ticket.agent.id} onChange={(event) => { const agent = agents.find((item) => item.id === event.target.value); if (agent) { dispatch(assignTicket({ id: ticket.id, agent })); dispatch(showToast({ message: `Assigned to ${agent.name}.`, type: "success" })); } }}>{agents.map((agent) => <option key={agent.id || "unassigned"} value={agent.id}>{agent.name}</option>)}</select><ChevronDown size={13} /></span></label>
              <button className={`resolve-ticket-button${ticket.status === "Closed" ? " reopen-ticket-button" : ""}`} onClick={() => ticket.status === "Closed" ? changeStatus("Open") : setConfirmClose(true)}>{ticket.status === "Closed" ? <><ChevronUp size={15} />Reopen ticket</> : <><span className="resolve-check">✓</span>Close ticket</>}</button>
            </div>
          </section>
          <Conversation ticket={ticket} customer={customer} />
        </div>
        <div className="customer-aside-column">
          <button className="customer-panel-toggle" onClick={() => setCustomerOpen((open) => !open)}>{customerOpen ? "Hide customer details" : "Show customer details"}{customerOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</button>
          {customerOpen && <CustomerProfile customer={customer} tickets={tickets} activity={ticket.activity} currentTicketId={ticket.id} />}
          <div className="ticket-meta-card panel"><span className="panel-kicker">TICKET DETAILS</span><div><span>Ticket channel</span><strong>{ticket.channel}</strong></div><div><span>Last updated</span><strong>{formatDateTime(ticket.updatedAt)}</strong></div><div><span>Customer ID</span><strong>{customer.id}</strong></div><div><span>Related tickets</span><strong>{tickets.filter((item) => item.customerId === customer.id).length}</strong></div><Link href={`/customers/${customer.id}`}><UserRound size={14} />Open customer record</Link></div>
        </div>
      </div>
      <ConfirmDialog open={confirmClose} title="Close this ticket?" description="The ticket will move to Closed. You can reopen it at any time." confirmLabel="Close ticket" onCancel={() => setConfirmClose(false)} onConfirm={() => { changeStatus("Closed"); setConfirmClose(false); }} />
    </div>
  );
}
