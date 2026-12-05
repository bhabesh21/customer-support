import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import Chip from "@mui/material/Chip";
import type { TicketPriority } from "@/types";

const icons = {
  Low: ArrowDown,
  Medium: Minus,
  High: ArrowUp,
  Urgent: ArrowUp,
};

export default function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const Icon = icons[priority];
  return (
    <Chip
      className={`priority-badge priority-${priority.toLowerCase()}`}
      icon={<Icon size={14} strokeWidth={2.2} />}
      label={priority}
      size="small"
      variant="outlined"
    />
  );
}
