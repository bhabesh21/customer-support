import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import initialTickets from "@/data/tickets";
import initialCustomers from "@/data/customers";
import type {
  ActivityEvent,
  Agent,
  Customer,
  Ticket,
  TicketPriority,
  TicketStatus,
  TicketMessage,
  Toast,
} from "@/types";

type WorkspaceState = {
  tickets: Ticket[];
  customers: Customer[];
  selectedTicketId: string | null;
  hydrated: boolean;
  toast: Toast;
};

const initialState: WorkspaceState = {
  tickets: initialTickets,
  customers: initialCustomers,
  selectedTicketId: "TK-1048",
  hydrated: false,
  toast: null,
};

const activityItem = (type: string, text: string, createdAt: string, sequence: number): ActivityEvent => ({
  id: `${type}-${Date.parse(createdAt)}-${sequence}`,
  type,
  text,
  createdAt,
});

const systemMessage = (text: string, createdAt: string, sequence: number): TicketMessage => ({
  id: `system-${Date.parse(createdAt)}-${sequence}`,
  kind: "system",
  author: "System",
  text,
  createdAt,
});

const ticketSlice = createSlice({
  name: "workspace",
  initialState,
  reducers: {
    hydrateWorkspace(state, action: PayloadAction<Partial<WorkspaceState>>) {
      const payload = action.payload;
      if (Array.isArray(payload.tickets)) state.tickets = payload.tickets as Ticket[];
      if (Array.isArray(payload.customers)) state.customers = payload.customers as Customer[];
      state.selectedTicketId = payload.selectedTicketId ?? state.selectedTicketId;
      state.hydrated = true;
    },
    setHydrated(state) {
      state.hydrated = true;
    },
    setSelectedTicket(state, action: PayloadAction<string | null>) {
      state.selectedTicketId = action.payload;
    },
    showToast: {
      reducer(state, action: PayloadAction<NonNullable<Toast>>) {
        state.toast = action.payload;
      },
      prepare(payload: Omit<NonNullable<Toast>, "id">) {
        return { payload: { ...payload, id: `${Date.now()}` } };
      },
    },
    clearToast(state, action: PayloadAction<string>) {
      if (state.toast?.id === action.payload) state.toast = null;
    },
    markTicketRead(state, action: PayloadAction<string>) {
      const ticket = state.tickets.find((item) => item.id === action.payload);
      if (ticket) ticket.unread = false;
    },
    updateTicketStatus: {
      reducer(state, action: PayloadAction<{ id: string; status: TicketStatus; updatedAt: string }>) {
      const ticket = state.tickets.find((item) => item.id === action.payload.id);
      if (!ticket || ticket.status === action.payload.status) return;
      const now = action.payload.updatedAt;
      ticket.status = action.payload.status;
      ticket.updatedAt = now;
      if (action.payload.status === "Resolved") ticket.resolvedAt = now;
      ticket.messages.push(systemMessage(`Status changed to ${action.payload.status}`, now, ticket.messages.length));
      ticket.activity.unshift(activityItem("status", `Status changed to ${action.payload.status}`, now, ticket.activity.length));
      },
      prepare(payload: { id: string; status: TicketStatus }) {
        return { payload: { ...payload, updatedAt: new Date().toISOString() } };
      },
    },
    updateTicketPriority: {
      reducer(state, action: PayloadAction<{ id: string; priority: TicketPriority; updatedAt: string }>) {
      const ticket = state.tickets.find((item) => item.id === action.payload.id);
      if (!ticket || ticket.priority === action.payload.priority) return;
      const now = action.payload.updatedAt;
      ticket.priority = action.payload.priority;
      ticket.updatedAt = now;
      ticket.messages.push(systemMessage(`Priority changed to ${action.payload.priority}`, now, ticket.messages.length));
      ticket.activity.unshift(activityItem("priority", `Priority changed to ${action.payload.priority}`, now, ticket.activity.length));
      },
      prepare(payload: { id: string; priority: TicketPriority }) {
        return { payload: { ...payload, updatedAt: new Date().toISOString() } };
      },
    },
    assignTicket: {
      reducer(state, action: PayloadAction<{ id: string; agent: Agent; updatedAt: string }>) {
      const ticket = state.tickets.find((item) => item.id === action.payload.id);
      if (!ticket || ticket.agent.id === action.payload.agent.id) return;
      const now = action.payload.updatedAt;
      ticket.agent = action.payload.agent;
      ticket.updatedAt = now;
      ticket.messages.push(systemMessage(`Assigned to ${action.payload.agent.name}`, now, ticket.messages.length));
      ticket.activity.unshift(activityItem("assignment", `Assigned to ${action.payload.agent.name}`, now, ticket.activity.length));
      },
      prepare(payload: { id: string; agent: Agent }) {
        return { payload: { ...payload, updatedAt: new Date().toISOString() } };
      },
    },
    addMessage: {
      reducer(state, action: PayloadAction<{ id: string; kind: "agent" | "note"; author: string; text: string; messageId: string; createdAt: string }>) {
      const ticket = state.tickets.find((item) => item.id === action.payload.id);
      if (!ticket || !action.payload.text.trim()) return;
      const now = action.payload.createdAt;
      ticket.messages.push({
        id: action.payload.messageId,
        kind: action.payload.kind,
        author: action.payload.author,
        text: action.payload.text.trim(),
        createdAt: now,
      });
      ticket.updatedAt = now;
      ticket.activity.unshift(
        activityItem(
          action.payload.kind === "note" ? "note" : "reply",
          action.payload.kind === "note" ? "Internal note added" : `${action.payload.author} replied`,
          now,
          ticket.activity.length,
        ),
      );
      },
      prepare(payload: { id: string; kind: "agent" | "note"; author: string; text: string; messageId: string }) {
        return { payload: { ...payload, createdAt: new Date().toISOString() } };
      },
    },
    createTicket(state, action: PayloadAction<{ ticket: Ticket; customer?: Customer }>) {
      if (action.payload.customer) state.customers.push(action.payload.customer);
      state.tickets.unshift(action.payload.ticket);
      state.selectedTicketId = action.payload.ticket.id;
    },
    editTicket: {
      reducer(state, action: PayloadAction<{ id: string; updates: Partial<Ticket>; customer?: Customer; updatedAt: string }>) {
      const ticket = state.tickets.find((item) => item.id === action.payload.id);
      if (!ticket) return;
      Object.assign(ticket, action.payload.updates, { updatedAt: action.payload.updatedAt });
      if (action.payload.customer) {
        const index = state.customers.findIndex((customer) => customer.id === action.payload.customer?.id);
        if (index >= 0) state.customers[index] = action.payload.customer;
        else state.customers.push(action.payload.customer);
      }
      ticket.activity.unshift(activityItem("updated", "Ticket details updated", ticket.updatedAt, ticket.activity.length));
      },
      prepare(payload: { id: string; updates: Partial<Ticket>; customer?: Customer }) {
        return { payload: { ...payload, updatedAt: new Date().toISOString() } };
      },
    },
    deleteTicket(state, action: PayloadAction<string>) {
      state.tickets = state.tickets.filter((ticket) => ticket.id !== action.payload);
      if (state.selectedTicketId === action.payload) state.selectedTicketId = state.tickets[0]?.id ?? null;
    },
  },
});

export const {
  hydrateWorkspace,
  setHydrated,
  setSelectedTicket,
  showToast,
  clearToast,
  markTicketRead,
  updateTicketStatus,
  updateTicketPriority,
  assignTicket,
  addMessage,
  createTicket,
  editTicket,
  deleteTicket,
} = ticketSlice.actions;

export type { Agent, Customer, Ticket };
export default ticketSlice.reducer;
