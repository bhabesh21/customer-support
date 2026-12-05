"use client";

import { useRouter } from "next/navigation";
import { Edit3, ExternalLink, Trash2 } from "lucide-react";
import { AgentAvatar, CustomerAvatar } from "@/components/Avatar";
import PriorityBadge from "@/components/PriorityBadge";
import StatusBadge from "@/components/StatusBadge";
import { useAppDispatch } from "@/redux/hooks";
import { markTicketRead, setSelectedTicket } from "@/redux/ticketSlice";
import { formatRelativeTime } from "@/lib/format";
import type { Customer, Ticket } from "@/types";

export default function TicketTable({
  tickets,
  customers,
  onEdit,
  onDelete,
  compact = false,
}: {
  tickets: Ticket[];
  customers: Customer[];
  onEdit?: (ticket: Ticket) => void;
  onDelete?: (ticket: Ticket) => void;
  compact?: boolean;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  function openTicket(ticket: Ticket) {
    dispatch(setSelectedTicket(ticket.id));
    dispatch(markTicketRead(ticket.id));
    router.push(`/tickets/${ticket.id}`);
  }

  return (
    <div className={`table-scroll${compact ? " table-compact" : ""}`}>
      <table className="tickets-table">
        <thead>
          <tr>
            <th>Ticket</th><th>Customer</th><th>Subject &amp; preview</th><th>Priority</th><th>Status</th><th>Assigned agent</th><th>Last updated</th>
            {!compact && <th className="actions-heading">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => {
            const customer = customers.find((item) => item.id === ticket.customerId);
            if (!customer) return null;
            return (
              <tr
                className="ticket-table-row"
                key={ticket.id}
                onClick={() => openTicket(ticket)}
                onKeyDown={(event) => { if (event.key === "Enter") openTicket(ticket); }}
                tabIndex={0}
                aria-label={`Open ${ticket.id}: ${ticket.subject}`}
              >
                <td><span className="ticket-id-cell">{ticket.unread && <i className="unread-dot" />}<span>{ticket.id}</span></span></td>
                <td><div className="table-customer"><CustomerAvatar customer={customer} size="sm" /><span>{customer.name}</span></div></td>
                <td><div className="table-subject"><strong>{ticket.subject}</strong><span>{ticket.description}</span></div></td>
                <td><PriorityBadge priority={ticket.priority} /></td>
                <td><StatusBadge status={ticket.status} /></td>
                <td><div className="table-agent"><AgentAvatar agent={ticket.agent} size="sm" /><span>{ticket.agent.name}</span></div></td>
                <td><span className="updated-time">{formatRelativeTime(ticket.updatedAt)}</span></td>
                {!compact && <td><div className="row-actions">
                  {onEdit && <button aria-label={`Edit ${ticket.id}`} onClick={(event) => { event.stopPropagation(); onEdit(ticket); }}><Edit3 size={15} /></button>}
                  {onDelete && <button className="delete-action" aria-label={`Delete ${ticket.id}`} onClick={(event) => { event.stopPropagation(); onDelete(ticket); }}><Trash2 size={15} /></button>}
                  <button aria-label={`Open ${ticket.id}`} onClick={(event) => { event.stopPropagation(); openTicket(ticket); }}><ExternalLink size={15} /></button>
                </div></td>}
              </tr>
            );
          })}
          {tickets.length === 0 && <tr><td className="table-empty-cell" colSpan={compact ? 7 : 8}><div className="table-empty"><span className="empty-graphic">⌕</span><strong>No tickets found</strong><span>Try changing your search or filters.</span></div></td></tr>}
        </tbody>
      </table>
    </div>
  );
}
