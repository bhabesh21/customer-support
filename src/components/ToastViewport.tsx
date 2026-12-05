"use client";

import { useEffect } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearToast, showToast } from "@/redux/ticketSlice";

export default function ToastViewport() {
  const dispatch = useAppDispatch();
  const toast = useAppSelector((state) => state.workspace.toast);

  useEffect(() => {
    function handleToast(event: Event) {
      const customEvent = event as CustomEvent<{ message: string; type: "success" | "error" | "info" }>;
      dispatch(showToast(customEvent.detail));
    }

    window.addEventListener("helio:toast", handleToast);
    return () => window.removeEventListener("helio:toast", handleToast);
  }, [dispatch]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => dispatch(clearToast(toast.id)), 3600);
    return () => window.clearTimeout(timer);
  }, [dispatch, toast]);

  if (!toast) return null;
  const Icon = toast.type === "success" ? CheckCircle2 : toast.type === "error" ? XCircle : Info;

  return (
    <div className={`toast toast-${toast.type}`} role="status">
      <Icon size={18} />
      <span>{toast.message}</span>
      <button onClick={() => dispatch(clearToast(toast.id))} aria-label="Dismiss notification"><X size={15} /></button>
    </div>
  );
}
