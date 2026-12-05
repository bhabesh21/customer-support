"use client";

import { useState, type FormEvent } from "react";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import { X } from "lucide-react";
import { agents } from "@/data/tickets";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { createTicket, editTicket, showToast } from "@/redux/ticketSlice";
import type { Customer, Ticket, TicketPriority, TicketStatus } from "@/types";

const statuses: TicketStatus[] = ["Open", "In Progress", "Waiting for Customer", "Resolved", "Closed"];
const priorities: TicketPriority[] = ["Low", "Medium", "High", "Urgent"];

type FormFields = {
  customerName: string;
  customerEmail: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  agentId: string;
};

const emptyForm: FormFields = {
  customerName: "",
  customerEmail: "",
  subject: "",
  description: "",
  priority: "Medium",
  status: "Open",
  agentId: "AG-01",
};

function getInitialForm(ticket: Ticket | null | undefined, initialCustomer: Customer | undefined, customers: Customer[]): FormFields {
  const customer = ticket ? customers.find((item) => item.id === ticket.customerId) : undefined;
  if (ticket && customer) {
    return {
      customerName: customer.name,
      customerEmail: customer.email,
      subject: ticket.subject,
      description: ticket.description,
      priority: ticket.priority,
      status: ticket.status,
      agentId: ticket.agent.id,
    };
  }
  if (initialCustomer) {
    return { ...emptyForm, customerName: initialCustomer.name, customerEmail: initialCustomer.email };
  }
  return emptyForm;
}

export default function CreateTicketModal({
  open,
  ticket,
  initialCustomer,
  onClose,
}: {
  open: boolean;
  ticket?: Ticket | null;
  initialCustomer?: Customer;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const customers = useAppSelector((state) => state.workspace.customers);
  const tickets = useAppSelector((state) => state.workspace.tickets);
  const [form, setForm] = useState<FormFields>(() => getInitialForm(ticket, initialCustomer, customers));
  const [error, setError] = useState("");

  if (!open) return null;

  function update<K extends keyof FormFields>(field: K, value: FormFields[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function makeCustomer(existing?: Customer): Customer {
    const initials = form.customerName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
    return {
      id: existing?.id ?? `CUS-${Date.now()}`,
      name: form.customerName.trim(),
      email: form.customerEmail.trim().toLowerCase(),
      phone: existing?.phone ?? "Not provided",
      company: existing?.company ?? "Independent",
      since: existing?.since ?? new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(new Date()),
      initials: initials || "CU",
      color: existing?.color ?? "lilac",
      tags: existing?.tags ?? [],
    };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const customerEmail = form.customerEmail.trim().toLowerCase();
    if (!form.customerName.trim() || !customerEmail || !form.subject.trim() || !form.description.trim()) {
      setError("Complete all required fields before saving.");
      return;
    }

    const existing = customers.find((item) => item.email.toLowerCase() === customerEmail);
    const customer = makeCustomer(existing);
    const assignedAgent = agents.find((item) => item.id === form.agentId) ?? agents[0];
    const now = new Date().toISOString();
    const eventId = `${Date.now()}`;

    if (ticket) {
      dispatch(editTicket({
        id: ticket.id,
        updates: {
          customerId: customer.id,
          subject: form.subject.trim(),
          description: form.description.trim(),
          priority: form.priority,
          status: form.status,
          agent: assignedAgent,
        },
        customer,
      }));
      dispatch(showToast({ message: "Ticket details updated.", type: "success" }));
    } else {
      const maxId = tickets.reduce((maximum, item) => Math.max(maximum, Number(item.id.replace(/\D/g, "")) || 0), 1000);
      const id = `TK-${maxId + 1}`;
      const newTicket: Ticket = {
        id,
        customerId: customer.id,
        subject: form.subject.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
        agent: assignedAgent,
        channel: "Email",
        unread: false,
        createdAt: now,
        updatedAt: now,
        firstResponseMinutes: null,
        messages: [
          { id: `m-${eventId}`, kind: "system", author: "System", text: "Ticket created manually", createdAt: now },
          { id: `m-${eventId}-customer`, kind: "customer", author: customer.name, text: form.description.trim(), createdAt: now },
        ],
        activity: [
          { id: `a-${eventId}`, type: "created", text: "Ticket created", createdAt: now },
          { id: `a-${eventId}-agent`, type: "assignment", text: `${assignedAgent.name} was assigned`, createdAt: now },
        ],
      };
      dispatch(createTicket({ ticket: newTicket, customer: existing ? undefined : customer }));
      dispatch(showToast({ message: `${id} created successfully.`, type: "success" }));
    }
    onClose();
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="ticket-modal" role="dialog" aria-modal="true" aria-labelledby="ticket-modal-title">
        <div className="modal-heading">
          <div><span className="modal-eyebrow">{ticket ? "TICKET MANAGEMENT" : "NEW SUPPORT REQUEST"}</span><h2 id="ticket-modal-title">{ticket ? `Edit ${ticket.id}` : "Create a ticket"}</h2><p>Capture the details so your team can take it from here.</p></div>
          <button className="modal-close" onClick={onClose} aria-label="Close dialog"><X size={18} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <TextField autoFocus required size="small" label="Customer name" placeholder="e.g. Olivia Rhye" value={form.customerName} onChange={(event) => update("customerName", event.target.value)} />
            <TextField required size="small" type="email" label="Email address" placeholder="name@company.com" value={form.customerEmail} onChange={(event) => update("customerEmail", event.target.value)} />
            <TextField className="form-span" required size="small" label="Subject" placeholder="What can we help with?" value={form.subject} onChange={(event) => update("subject", event.target.value)} />
            <TextField className="form-span" required size="small" label="Description" multiline minRows={3} placeholder="Add the details of the request..." value={form.description} onChange={(event) => update("description", event.target.value)} />
            <TextField select size="small" label="Priority" value={form.priority} onChange={(event) => update("priority", event.target.value as TicketPriority)}>
              {priorities.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </TextField>
            <TextField select size="small" label="Status" value={form.status} onChange={(event) => update("status", event.target.value as TicketStatus)}>
              {statuses.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
            </TextField>
            <TextField className="form-span" select size="small" label="Assigned agent" value={form.agentId} onChange={(event) => update("agentId", event.target.value)}>
              {agents.map((item) => <MenuItem key={item.id || "unassigned"} value={item.id}>{item.name}</MenuItem>)}
            </TextField>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <Button type="button" className="button-secondary" variant="outlined" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary" variant="contained" disableElevation>{ticket ? "Save changes" : "Create ticket"}</Button>
          </div>
        </form>
      </section>
    </div>
  );
}
