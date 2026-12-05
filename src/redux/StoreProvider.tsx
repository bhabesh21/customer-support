"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "@/redux/store";
import { useAppSelector } from "@/redux/hooks";
import { agents } from "@/data/tickets";
import initialCustomers from "@/data/customers";
import type { Customer, Ticket } from "@/types";
import {
  hydrateWorkspace,
  setHydrated,
  showToast,
} from "@/redux/ticketSlice";

const STORAGE_KEY = "helio-support-workspace-v1";

type PersistedWorkspace = {
  tickets?: Ticket[];
  customers?: Customer[];
  selectedTicketId?: string | null;
};

const previousSampleCustomers: Record<string, Customer> = {
  "CUS-001": { id: "CUS-001", name: "Olivia Rhye", email: "olivia@layers.com", phone: "+1 (555) 019-2834", company: "Layers", since: "Jan 2023", initials: "OR", color: "lilac", tags: ["Pro plan", "Product feedback"] },
  "CUS-002": { id: "CUS-002", name: "Phoenix Baker", email: "phoenix@candor.co", phone: "+1 (555) 012-9951", company: "Candor", since: "Aug 2022", initials: "PB", color: "peach", tags: ["Enterprise"] },
  "CUS-003": { id: "CUS-003", name: "Lana Steiner", email: "lana@blossom.io", phone: "+1 (555) 013-4402", company: "Blossom", since: "Mar 2024", initials: "LS", color: "mint", tags: ["Growth plan"] },
  "CUS-004": { id: "CUS-004", name: "Demi Wilkinson", email: "demi@quotient.app", phone: "+1 (555) 014-6720", company: "Quotient", since: "Nov 2021", initials: "DW", color: "blue", tags: ["Enterprise", "Beta"] },
  "CUS-005": { id: "CUS-005", name: "Candice Wu", email: "candice@circooles.com", phone: "+1 (555) 016-9918", company: "Circooles", since: "Jun 2023", initials: "CW", color: "rose", tags: ["Pro plan"] },
  "CUS-006": { id: "CUS-006", name: "Drew Cano", email: "drew@acme.com", phone: "+1 (555) 017-1190", company: "Acme Inc.", since: "Feb 2024", initials: "DC", color: "amber", tags: ["Starter plan"] },
};

const previousSampleTicketCustomers: Record<string, string> = {
  "TK-1048": "CUS-001",
  "TK-1047": "CUS-002",
  "TK-1046": "CUS-003",
  "TK-1045": "CUS-004",
  "TK-1044": "CUS-005",
  "TK-1043": "CUS-006",
  "TK-1012": "CUS-001",
};

function migrateSavedWorkspace(saved: PersistedWorkspace): PersistedWorkspace {
  const updatedCustomers = Array.isArray(saved.customers)
    ? saved.customers.map((customer) => {
        const previous = previousSampleCustomers[customer.id];
        const sample = initialCustomers.find((item) => item.id === customer.id);
        const isPreviousSample =
          previous &&
          customer.name === previous.name &&
          customer.email === previous.email &&
          customer.phone === previous.phone &&
          customer.company === previous.company &&
          customer.since === previous.since &&
          customer.initials === previous.initials &&
          customer.color === previous.color &&
          JSON.stringify(customer.tags) === JSON.stringify(previous.tags);

        return isPreviousSample && sample ? { ...customer, ...sample } : customer;
      })
    : saved.customers;
  const updatedCustomersById = new Map((updatedCustomers ?? []).map((customer) => [customer.id, customer]));
  const updatedTickets = Array.isArray(saved.tickets)
    ? saved.tickets.map((ticket) => {
        const currentAgent = agents.find((agent) => agent.id === ticket.agent.id);
        const ticketWithCurrentAgent = currentAgent
          ? { ...ticket, agent: currentAgent }
          : ticket;
        const previous = previousSampleCustomers[ticket.customerId];
        const customer = updatedCustomersById.get(ticket.customerId);
        const isSampleTicket = previousSampleTicketCustomers[ticket.id] === ticket.customerId;
        const hasPreviousContent = previous && (
          ticketWithCurrentAgent.messages.some((message) =>
            message.author === previous.name ||
            message.text.includes(previous.name) ||
            message.text.includes(previous.email),
          ) ||
          ticketWithCurrentAgent.activity.some((event) =>
            event.text.includes(previous.name) || event.text.includes(previous.email),
          )
        );
        if (!isSampleTicket || !hasPreviousContent || !previous || !customer) return ticketWithCurrentAgent;

        return {
          ...ticketWithCurrentAgent,
          messages: ticketWithCurrentAgent.messages.map((message) => ({
            ...message,
            author: message.kind === "customer" && message.author === previous.name
              ? customer.name
              : message.author,
            text: message.text
              .split(previous.name).join(customer.name)
              .split(previous.email).join(customer.email),
          })),
          activity: ticketWithCurrentAgent.activity.map((event) => ({
            ...event,
            text: event.text
              .split(previous.name).join(customer.name)
              .split(previous.email).join(customer.email),
          })),
        };
      })
    : saved.tickets;

  return { ...saved, customers: updatedCustomers, tickets: updatedTickets };
}

export default function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState<AppStore>(makeStore);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) store.dispatch(hydrateWorkspace(migrateSavedWorkspace(JSON.parse(saved) as PersistedWorkspace)));
      else store.dispatch(setHydrated());
    } catch (error) {
      console.error("Could not restore the saved support workspace.", error);
      store.dispatch(
        showToast({
          message: "Saved data could not be restored. Sample data is available.",
          type: "error",
        }),
      );
      store.dispatch(setHydrated());
    }

    let persistenceErrorReported = false;
    const unsubscribe = store.subscribe(() => {
      const state = store.getState().workspace;
      if (!state.hydrated) return;
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            tickets: state.tickets,
            customers: state.customers,
            selectedTicketId: state.selectedTicketId,
          }),
        );
      } catch (error) {
        if (!persistenceErrorReported) {
          persistenceErrorReported = true;
          console.error("Could not save the support workspace to local storage.", error);
          store.dispatch(
            showToast({
              message: "Changes could not be saved to this browser.",
              type: "error",
            }),
          );
        }
      }
    });

    return unsubscribe;
  }, [store]);

  return (
    <Provider store={store}>
      <HydratedWorkspace>{children}</HydratedWorkspace>
    </Provider>
  );
}

function HydratedWorkspace({ children }: { children: ReactNode }) {
  const hydrated = useAppSelector((state) => state.workspace.hydrated);
  return hydrated ? children : <div className="workspace-loading">Loading your workspace...</div>;
}
