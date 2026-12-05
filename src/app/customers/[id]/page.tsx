import { Suspense } from "react";
import CustomerProfilePage from "@/components/pages/CustomerProfilePage";

export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<div className="page-loading">Loading customer…</div>}>
      <CustomerProfilePage />
    </Suspense>
  );
}
