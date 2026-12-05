"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface ToastBannerProps {
  type: "success" | "error";
  message: string;
  onClose?: () => void;
}

export function ToastBanner({ type, message, onClose }: ToastBannerProps) {
  const isSuccess = type === "success";

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm ${
        isSuccess
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-red-200 bg-red-50 text-red-900"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
      )}
      <span className="flex-1 leading-relaxed">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดการแจ้งเตือน"
          className="rounded-lg p-1 opacity-70 transition hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
