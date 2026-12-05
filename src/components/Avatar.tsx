import type { Agent, Customer } from "@/types";

export function CustomerAvatar({
  customer,
  size = "md",
}: {
  customer: Pick<Customer, "initials" | "color" | "name">;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span className={`avatar avatar-${customer.color} avatar-${size}`} aria-label={customer.name}>
      {customer.initials}
    </span>
  );
}

export function AgentAvatar({
  agent,
  size = "sm",
}: {
  agent: Pick<Agent, "initials" | "color" | "name">;
  size?: "sm" | "md";
}) {
  return (
    <span className={`avatar agent-avatar avatar-${agent.color} avatar-${size}`} aria-label={agent.name}>
      {agent.initials}
    </span>
  );
}
