"use client";

import { useEffect, useState, type ReactNode } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import CreateTicketModal from "@/components/CreateTicketModal";
import ToastViewport from "@/components/ToastViewport";
import { useAppSelector } from "@/redux/hooks";

export default function AppShell({ children }: { children: ReactNode }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newTicketCustomerId, setNewTicketCustomerId] = useState<string | null>(null);
  const customers = useAppSelector((state) => state.workspace.customers);

  useEffect(() => {
    function handleCreateTicket(event: Event) {
      const customEvent = event as CustomEvent<{ customerId?: string }>;
      setNewTicketCustomerId(customEvent.detail?.customerId ?? null);
      setCreateOpen(true);
    }

    window.addEventListener("helio:create-ticket", handleCreateTicket);
    return () => window.removeEventListener("helio:create-ticket", handleCreateTicket);
  }, []);

  return (
    <div className="app-shell">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="main-area">
        <Header onCreateTicket={() => setCreateOpen(true)} onMenu={() => setMobileOpen((open) => !open)} mobileOpen={mobileOpen} />
        <main className="page-content">{children}</main>
      </div>
      <CreateTicketModal
        key={`${createOpen}-${newTicketCustomerId ?? ""}`}
        open={createOpen}
        initialCustomer={customers.find((customer) => customer.id === newTicketCustomerId)}
        onClose={() => setCreateOpen(false)}
      />
      <ToastViewport />
    </div>
  );
}
