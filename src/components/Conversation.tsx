"use client";

import { useRef, useState, type FormEvent } from "react";
import { Paperclip, Send, StickyNote } from "lucide-react";
import { AgentAvatar, CustomerAvatar } from "@/components/Avatar";
import { agents } from "@/data/tickets";
import { formatDateTime } from "@/lib/format";
import { useAppDispatch } from "@/redux/hooks";
import { addMessage, showToast } from "@/redux/ticketSlice";
import type { Customer, Ticket } from "@/types";

export default function Conversation({
  ticket,
  customer,
}: {
  ticket: Ticket;
  customer: Customer;
}) {
  const dispatch = useAppDispatch();
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text && !attachment) return;
    const message = attachment ? `${text}${text ? "\n" : ""}Attachment: ${attachment.name}` : text;
    dispatch(addMessage({
      id: ticket.id,
      kind: mode === "note" ? "note" : "agent",
      author: "Maya Chen",
      text: message,
      messageId: `message-${Date.now()}`,
    }));
    dispatch(showToast({ message: mode === "note" ? "Internal note added." : "Reply sent to the customer.", type: "success" }));
    setDraft("");
    setAttachment(null);
  }

  return (
    <section className="conversation-panel panel">
      <div className="conversation-heading">
        <div><span className="ticket-id-kicker">{ticket.id}<span className="channel-chip">{ticket.channel}</span></span><h2>{ticket.subject}</h2><p>Created {formatDateTime(ticket.createdAt)} · via {ticket.channel.toLowerCase()}</p></div>
      </div>
      <div className="conversation-stream" aria-label="Ticket conversation">
        <div className="conversation-date-divider"><span />Conversation<span /></div>
        {ticket.messages.map((message) => (
          message.kind === "system" ? (
            <div className="system-event" key={message.id}><span className="system-check">✓</span><span>{message.text}</span><time>{formatDateTime(message.createdAt)}</time></div>
          ) : (
            <article className={`message message-${message.kind}`} key={message.id}>
              <div className="message-avatar">
                {message.kind === "customer"
                  ? <CustomerAvatar customer={customer} size="sm" />
                  : message.kind === "note"
                    ? <span className="note-avatar"><StickyNote size={14} /></span>
                    : <AgentAvatar agent={agents.find((agent) => agent.name === message.author) ?? agents[0]} size="sm" />}
              </div>
              <div className="message-content">
                <div className="message-author">
                  <strong>{message.author}</strong>
                  {message.kind === "customer" && <span className="message-role">CUSTOMER</span>}
                  {message.kind === "note" && <span className="message-role note-role">INTERNAL NOTE</span>}
                  <time>{formatDateTime(message.createdAt)}</time>
                </div>
                <div className="message-bubble">{message.text}</div>
              </div>
            </article>
          )
        ))}
      </div>
      <form className={`reply-composer${mode === "note" ? " composer-internal" : ""}`} onSubmit={submit}>
        <div className="composer-tabs">
          <button type="button" className={mode === "reply" ? "composer-tab active" : "composer-tab"} onClick={() => setMode("reply")}><Send size={14} />Reply</button>
          <button type="button" className={mode === "note" ? "composer-tab active" : "composer-tab"} onClick={() => setMode("note")}><StickyNote size={14} />Internal note</button>
        </div>
        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if ((event.metaKey || event.ctrlKey) && event.key === "Enter") { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} placeholder={mode === "note" ? "Add a private note for your team…" : `Reply to ${customer.name.split(" ")[0]}…`} aria-label={mode === "note" ? "Internal note" : "Reply"} rows={3} />
        {attachment && <div className="attachment-pill">{attachment.name}<button type="button" onClick={() => setAttachment(null)} aria-label="Remove attachment">×</button></div>}
        <div className="composer-footer">
          <div className="composer-tools">
            <button type="button" onClick={() => fileInput.current?.click()} aria-label="Attach file"><Paperclip size={17} /></button>
            <input ref={fileInput} type="file" className="visually-hidden" onChange={(event) => setAttachment(event.target.files?.[0] ?? null)} />
            <span>Press <kbd>⌘</kbd> + <kbd>↵</kbd> to send</span>
          </div>
          <button className="button-primary composer-send" type="submit" disabled={!draft.trim() && !attachment}>{mode === "note" ? "Add note" : "Send reply"}<Send size={14} /></button>
        </div>
      </form>
    </section>
  );
}
