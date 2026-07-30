"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type ToastVariant = "info" | "success" | "error" | "pending";

export type Toast = {
  id: number;
  message: string;
  variant: ToastVariant;
};

type ToastStore = {
  toast: Toast | null;
  show: (message: string, variant?: ToastVariant, durationMs?: number) => number;
  dismiss: () => void;
};

const ToastContext = createContext<ToastStore | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timerRef = useRef<number | null>(null);
  const nextId = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const dismiss = useCallback(() => {
    clearTimer();
    setToast(null);
  }, [clearTimer]);

  const show = useCallback<ToastStore["show"]>(
    (message, variant = "info", durationMs = 2200) => {
      clearTimer();
      const id = ++nextId.current;
      setToast({ id, message, variant });

      if (variant !== "pending") {
        timerRef.current = window.setTimeout(() => setToast(null), durationMs);
      }
      return id;
    },
    [clearTimer],
  );

  useEffect(() => clearTimer, [clearTimer]);

  const value = useMemo<ToastStore>(() => ({ toast, show, dismiss }), [toast, show, dismiss]);

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast(): ToastStore {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside a ToastProvider");
  }
  return context;
}
