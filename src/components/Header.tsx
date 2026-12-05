"use client";

import Button from "@mui/material/Button";
import { Bell, Menu, Plus, Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

const pageNames: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/tickets": "Tickets",
  "/customers": "Customers",
  "/reporting": "Reporting",
};

export default function Header({
  onCreateTicket,
  onMenu,
  mobileOpen,
}: {
  onCreateTicket: () => void;
  onMenu: () => void;
  mobileOpen: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const baseRoute = pathname.startsWith("/tickets/")
    ? "Ticket details"
    : pathname.startsWith("/customers/")
      ? "Customer profile"
      : pageNames[pathname] ?? "Workspace";

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="mobile-menu-button" onClick={onMenu} aria-label={mobileOpen ? "Close menu" : "Open menu"}>
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        <div className="breadcrumbs"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{baseRoute}</strong></div>
      </div>
      <div className="topbar-actions">
        <div className="topbar-divider" />
        <span className="topbar-avatar" aria-label="Maya Chen">BM</span>
      </div>
    </header>
  );
}
