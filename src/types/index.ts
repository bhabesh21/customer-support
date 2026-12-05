export type TicketStatus =
  | "Open"
  | "In Progress"
  | "Waiting for Customer"
  | "Resolved"
  | "Closed";

export type TicketPriority = "Low" | "Medium" | "High" | "Urgent";

export type Agent = {
  id: string;
  name: string;
  initials: string;
  color: string;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  since: string;
  initials: string;
  color: string;
  tags: string[];
};

export type MessageKind = "customer" | "agent" | "note" | "system";

export type TicketMessage = {
  id: string;
  kind: MessageKind;
  author: string;
  text: string;
  createdAt: string;
};

export type ActivityEvent = {
  id: string;
  type: string;
  text: string;
  createdAt: string;
};

export type Ticket = {
  id: string;
  customerId: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  agent: Agent;
  channel: string;
  unread: boolean;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  firstResponseMinutes: number | null;
  messages: TicketMessage[];
  activity: ActivityEvent[];
};

export type Toast = {
  id: string;
  message: string;
  type: "success" | "error" | "info";
} | null;
