import { Suspense } from "react";
import TicketsPage from "@/components/pages/TicketsPage";

export const instant = false;

export default function Page() {
  return <Suspense fallback={<div className="page-loading">Loading tickets…</div>}><TicketsPage /></Suspense>;
}
