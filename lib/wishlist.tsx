"use client";

import { createContext, useContext, useMemo, useState } from "react";

// Session-only (in-memory) — matches the prototype's wishlist exactly: reset on reload,
// no persistence.
interface WishlistContextValue {
  ids: string[];
  toggle: (tourId: string) => void;
  has: (tourId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const value = useMemo(
    () => ({
      ids,
      toggle: (tourId: string) =>
        setIds((prev) => (prev.includes(tourId) ? prev.filter((id) => id !== tourId) : [...prev, tourId])),
      has: (tourId: string) => ids.includes(tourId),
    }),
    [ids],
  );
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
