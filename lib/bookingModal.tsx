"use client";

import { createContext, useContext, useMemo, useState } from "react";

export interface BookingPrefill {
  tourId?: string;
  pkgLabel?: string;
  date?: string;
  notes?: string;
}

interface BookingModalContextValue {
  isOpen: boolean;
  prefill: BookingPrefill | null;
  open: (prefill?: BookingPrefill) => void;
  close: () => void;
}

const BookingModalContext = createContext<BookingModalContextValue | null>(null);

export function BookingModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefill, setPrefill] = useState<BookingPrefill | null>(null);

  const value = useMemo(
    () => ({
      isOpen,
      prefill,
      open: (p?: BookingPrefill) => {
        setPrefill(p ?? null);
        setIsOpen(true);
      },
      close: () => setIsOpen(false),
    }),
    [isOpen, prefill],
  );

  return <BookingModalContext.Provider value={value}>{children}</BookingModalContext.Provider>;
}

export function useBookingModal() {
  const ctx = useContext(BookingModalContext);
  if (!ctx) throw new Error("useBookingModal must be used within BookingModalProvider");
  return ctx;
}
