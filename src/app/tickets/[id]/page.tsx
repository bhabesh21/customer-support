import { Suspense } from "react";
import TicketDetailsPage from "@/components/pages/TicketDetailsPage";

export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<div className="page-loading">Loading ticket…</div>}>
      <TicketDetailsPage />
    </Suspense>
  );
}
