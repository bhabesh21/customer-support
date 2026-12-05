"use client";

import Button from "@mui/material/Button";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <button className="modal-close" onClick={onCancel} aria-label="Close dialog"><X size={18} /></button>
        <span className="confirm-icon"><AlertTriangle size={20} /></span>
        <h2 id="confirm-title">{title}</h2>
        <p>{description}</p>
        <div className="modal-actions">
          <Button className="button-secondary" variant="outlined" onClick={onCancel}>Cancel</Button>
          <Button className="button-danger" variant="contained" color="error" disableElevation onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </section>
    </div>
  );
}
