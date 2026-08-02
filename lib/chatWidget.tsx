"use client";

import { createContext, useContext, useMemo, useState } from "react";

interface ChatWidgetContextValue {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
}

const ChatWidgetContext = createContext<ChatWidgetContextValue | null>(null);

export function ChatWidgetProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const value = useMemo(
    () => ({ isOpen, toggle: () => setIsOpen((o) => !o), close: () => setIsOpen(false) }),
    [isOpen],
  );
  return <ChatWidgetContext.Provider value={value}>{children}</ChatWidgetContext.Provider>;
}

export function useChatWidget() {
  const ctx = useContext(ChatWidgetContext);
  if (!ctx) throw new Error("useChatWidget must be used within ChatWidgetProvider");
  return ctx;
}
