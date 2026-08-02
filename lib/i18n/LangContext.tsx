"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { I18N } from "@/lib/i18n/site";
import { getByPath } from "@/lib/i18n/path";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import type { Lang } from "@/lib/constants";
import type { ContentOverride } from "@/lib/types";

type Overrides = Record<Lang, Record<string, string>>;

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (path: string) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  const [overrides, setOverrides] = useState<Overrides>({ en: {}, th: {} });

  useEffect(() => {
    let cancelled = false;
    supabaseBrowser()
      .from("content_overrides")
      .select("*")
      .then(({ data }) => {
        if (cancelled || !data) return;
        const next: Overrides = { en: {}, th: {} };
        for (const row of data as ContentOverride[]) {
          if (row.en) next.en[row.path] = row.en;
          if (row.th) next.th[row.path] = row.th;
        }
        setOverrides(next);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const t = useCallback(
    (path: string): string => {
      const override = overrides[lang][path];
      if (override) return override;
      const fallback = getByPath(I18N[lang], path);
      return fallback ?? path;
    },
    [lang, overrides],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LangProvider");
  return ctx;
}
