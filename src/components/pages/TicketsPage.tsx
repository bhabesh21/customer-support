"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { Search, TicketPlus } from "lucide-react";
import TicketTable from "@/components/TicketTable";
import CreateTicketModal from "@/components/CreateTicketModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { deleteTicket, showToast } from "@/redux/ticketSlice";
import { agents } from "@/data/tickets";
import type { Ticket, TicketPriority, TicketStatus } from "@/types";

const statuses: Array<TicketStatus | "All statuses"> = ["All statuses", "Open", "In Progress", "Waiting for Customer", "Resolved", "Closed"];
const priorities: Array<TicketPriority | "All priorities"> = ["All priorities", "Low", "Medium", "High", "Urgent"];

export default function TicketsPage() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view");
  return <TicketsPageContent key={view ?? "all"} view={view} />;
}

function TicketsPageContent({ view }: { view: string | null }) {
  const dispatch = useAppDispatch();
  const tickets = useAppSelector((state) => state.workspace.tickets);
  const customers = useAppSelector((state) => state.workspace.customers);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<TicketStatus | "All statuses">(
    view === "my-open" ? "Open" : view === "waiting" ? "Waiting for Customer" : "All statuses",
  );
  const [priority, setPriority] = useState<TicketPriority | "All priorities">(view === "urgent" ? "Urgent" : "All priorities");
  const [agentId, setAgentId] = useState(view === "my-open" ? "AG-01" : "all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Ticket | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Ticket | null>(null);
  const pageSize = 6;

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const customer = customers.find((item) => item.id === ticket.customerId);
      const matchesSearch = !normalized || [
        ticket.id,
        ticket.subject,
        ticket.description,
        customer?.name ?? "",
        customer?.email ?? "",
      ].some((value) => value.toLowerCase().includes(normalized));
      return matchesSearch
        && (status === "All statuses" || ticket.status === status)
        && (priority === "All priorities" || ticket.priority === priority)
        && (agentId === "all" || ticket.agent.id === agentId);
    }).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  }, [tickets, customers, query, status, priority, agentId]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleTickets = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function confirmDelete() {
    if (!deleteTarget) return;
    dispatch(deleteTicket(deleteTarget.id));
    dispatch(showToast({ message: `${deleteTarget.id} was deleted.`, type: "success" }));
    setDeleteTarget(null);
  }

  return (
    <div className="page-stack">
      <section className="page-heading-row">
        <div><h1>Tickets</h1></div>
        <div className="page-heading-actions"><Button className="button-primary" variant="contained" disableElevation onClick={() => window.dispatchEvent(new CustomEvent("helio:create-ticket"))}><TicketPlus size={17} />Create ticket</Button></div>
      </section>

      <section className="panel ticket-list-panel">
        <div className="list-toolbar">
          <div className="list-toolbar-title"><h2>All tickets</h2><span className="count-pill">{filtered.length}</span></div>
          <div className="ticket-filters">
            <TextField
              className="ticket-search-field"
              size="small"
              placeholder="Search tickets..."
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              slotProps={{
                htmlInput: { "aria-label": "Search tickets" },
                input: { startAdornment: <InputAdornment position="start"><Search size={17} /></InputAdornment> },
              }}
            />
            <TextField select className="ticket-filter-field" size="small" label="Status" value={status} onChange={(event) => { setStatus(event.target.value as TicketStatus | "All statuses"); setPage(1); }}>
              {statuses.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </TextField>
            <TextField select className="ticket-filter-field" size="small" label="Priority" value={priority} onChange={(event) => { setPriority(event.target.value as TicketPriority | "All priorities"); setPage(1); }}>
              {priorities.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </TextField>
            <TextField select className="ticket-filter-field" size="small" label="Agent" value={agentId} onChange={(event) => { setAgentId(event.target.value); setPage(1); }}>
              <MenuItem value="all">All agents</MenuItem>
              {agents.map((item) => <MenuItem key={item.id || "unassigned"} value={item.id}>{item.name}</MenuItem>)}
            </TextField>
          </div>
        </div>
        <TicketTable tickets={visibleTickets} customers={customers} onEdit={setEditing} onDelete={setDeleteTarget} />
        <div className="pagination">
          <span>Showing <strong>{filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)}</strong> of <strong>{filtered.length}</strong> tickets</span>
          <div><button disabled={currentPage === 1} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {currentPage} of {totalPages}</span><button disabled={currentPage >= totalPages} onClick={() => setPage((current) => current + 1)}>Next</button></div>
        </div>
      </section>

      <CreateTicketModal key={editing?.id ?? "closed"} open={Boolean(editing)} ticket={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this ticket?"
        description={deleteTarget ? `${deleteTarget.id} and its conversation history will be removed. This can't be undone.` : ""}
        confirmLabel="Delete ticket"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
