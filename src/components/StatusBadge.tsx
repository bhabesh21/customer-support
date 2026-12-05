import type { TicketStatus } from "@/types";
import Chip from "@mui/material/Chip";

export default function StatusBadge({ status }: { status: TicketStatus }) {
  const className = status.toLowerCase().replaceAll(" ", "-");
  return <Chip className={`status-badge status-${className}`} label={status} size="small" />;
}
