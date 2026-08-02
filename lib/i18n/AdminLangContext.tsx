"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { ADMIN_I18N } from "@/lib/i18n/admin";
import { getByPath } from "@/lib/i18n/path";
import type { Lang } from "@/lib/constants";

interface AdminLangContextValue {
  adminLang: Lang;
  setAdminLang: (l: Lang) => void;
  at: (path: string) => string;
}

const AdminLangContext = createContext<AdminLangContextValue | null>(null);

export function AdminLangProvider({ children }: { children: React.ReactNode }) {
  const [adminLang, setAdminLang] = useState<Lang>("en");

  const at = useCallback(
    (path: string): string => getByPath(ADMIN_I18N[adminLang], path) ?? path,
    [adminLang],
  );

  const value = useMemo(() => ({ adminLang, setAdminLang, at }), [adminLang, at]);

  return <AdminLangContext.Provider value={value}>{children}</AdminLangContext.Provider>;
}

export function useAdminLang() {
  const ctx = useContext(AdminLangContext);
  if (!ctx) throw new Error("useAdminLang must be used within AdminLangProvider");
  return ctx;
}
