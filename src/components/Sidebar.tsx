"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Inbox,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { useAppSelector } from "@/redux/hooks";

const primaryLinks = [
  { label: "Dashboard", href: "/dashboard", Icon: LayoutDashboard },
  { label: "Tickets", href: "/tickets", Icon: Inbox },
  { label: "Customers", href: "/customers", Icon: Users },
  { label: "Reporting", href: "/reporting", Icon: BarChart3 },
];

const views = [
  { label: "My open tickets", href: "/tickets?view=my-open", dot: "violet" },
  { label: "Waiting for customer", href: "/tickets?view=waiting", dot: "orange" },
  { label: "Urgent priority", href: "/tickets?view=urgent", dot: "red" },
];

export default function Sidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const unreadCount = useAppSelector((state) => state.workspace.tickets.filter((ticket) => ticket.unread).length);

  return (
    <>
      {mobileOpen && <button className="sidebar-backdrop" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar${mobileOpen ? " sidebar-open" : ""}`}>
        <Link className="brand" href="/dashboard" onClick={onClose}>
          <Image className="brand-logo" src="/logo.svg" alt="" width={24} height={24} priority />
          <span>ICSPL<span className="brand-period">.</span></span>
        </Link>

        <p className="nav-heading">WORKSPACE</p>
        <nav className="primary-nav" aria-label="Main navigation">
          {primaryLinks.map(({ label, href, Icon }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Link
                className={`nav-link${active ? " nav-link-active" : ""}`}
                href={href}
                key={href}
                onClick={onClose}
              >
                <Icon size={17} strokeWidth={1.8} />
                <span>{label}</span>
                {label === "Tickets" && unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="views-heading"><p className="nav-heading">YOUR VIEWS</p></div>
        <nav className="saved-views" aria-label="Saved ticket views">
          {views.map((view) => (
            <Link className="saved-view" href={view.href} key={view.href} onClick={onClose}>
              <span className={`view-dot dot-${view.dot}`} />
              {view.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="user-avatar">MC<span className="availability-dot" /></span>
            <span className="user-copy"><strong>Maya Chen</strong><small>Available</small></span>
            <span className="user-menu-dots">•••</span>
          </div>
        </div>
      </aside>
    </>
  );
}
