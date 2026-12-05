import {
  ArrowRightLeft,
  CheckCheck,
  CirclePlus,
  Flag,
  MessageCircle,
  StickyNote,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/format";
import type { ActivityEvent } from "@/types";

const iconByType: Record<string, LucideIcon> = {
  created: CirclePlus,
  reply: MessageCircle,
  note: StickyNote,
  status: CheckCheck,
  priority: Flag,
  assignment: UserRound,
  updated: ArrowRightLeft,
};

export default function ActivityTimeline({
  events,
  compact = false,
}: {
  events: ActivityEvent[];
  compact?: boolean;
}) {
  const sortedEvents = [...events].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  if (!sortedEvents.length) return <p className="muted-empty">No recent activity yet.</p>;

  return (
    <div className={`activity-timeline${compact ? " activity-compact" : ""}`}>
      {sortedEvents.slice(0, compact ? 4 : 12).map((event) => {
        const Icon = iconByType[event.type] ?? ArrowRightLeft;
        return (
          <div className="activity-event" key={event.id}>
            <span className={`activity-icon activity-${event.type}`}><Icon size={13} /></span>
            <div className="activity-copy"><p>{event.text}</p><time>{formatRelativeTime(event.createdAt)}</time></div>
          </div>
        );
      })}
    </div>
  );
}
