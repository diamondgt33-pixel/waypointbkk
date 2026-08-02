"use client";

import { useEffect, useMemo, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { I18N } from "@/lib/i18n/site";
import { flattenKeys, getByPath } from "@/lib/i18n/path";
import type { ContentOverride } from "@/lib/types";

const CONTENT_KEYS = flattenKeys(I18N.en);

export default function WordingAdminPage() {
  const { at } = useAdminLang();
  const [overrides, setOverrides] = useState<Record<string, { en?: string; th?: string }>>({});
  const [search, setSearch] = useState("");

  useEffect(() => {
    supabaseBrowser().from("content_overrides").select("*").then(({ data }) => {
      const rows = (data ?? []) as ContentOverride[];
      const map: Record<string, { en?: string; th?: string }> = {};
      for (const r of rows) map[r.path] = { en: r.en ?? undefined, th: r.th ?? undefined };
      setOverrides(map);
    });
  }, []);

  async function saveField(path: string, lang: "en" | "th", value: string) {
    setOverrides((prev) => ({ ...prev, [path]: { ...prev[path], [lang]: value } }));
    const existing = overrides[path] ?? {};
    await supabaseBrowser()
      .from("content_overrides")
      .upsert({ path, en: lang === "en" ? value : (existing.en ?? null), th: lang === "th" ? value : (existing.th ?? null) } as never);
  }

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const groups: Record<string, string[]> = {};
    for (const key of CONTENT_KEYS) {
      const en = overrides[key]?.en ?? getByPath(I18N.en, key) ?? "";
      const th = overrides[key]?.th ?? getByPath(I18N.th, key) ?? "";
      if (q && !key.toLowerCase().includes(q) && !en.toLowerCase().includes(q) && !th.toLowerCase().includes(q)) continue;
      const ns = key.split(".")[0];
      (groups[ns] ??= []).push(key);
    }
    return groups;
  }, [search, overrides]);

  const namespaces = Object.keys(grouped);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">{at("content.title")}</h1>
      <p className="mt-1 max-w-2xl text-sm text-mute">{at("content.sub")}</p>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={at("content.searchPh")}
        className="mt-4 w-full max-w-md rounded-lg border border-line px-3 py-2 text-sm"
      />
      {namespaces.length === 0 && <p className="mt-4 text-sm text-mute">{at("content.noMatch")}</p>}
      <div className="mt-4 space-y-2">
        {namespaces.map((ns) => (
          <details key={ns} className="rounded-xl border border-line bg-paper p-4" open={!!search}>
            <summary className="cursor-pointer text-sm font-semibold capitalize">{ns}</summary>
            <div className="mt-3 space-y-3">
              {grouped[ns].map((key) => {
                const enVal = overrides[key]?.en ?? getByPath(I18N.en, key) ?? "";
                const thVal = overrides[key]?.th ?? getByPath(I18N.th, key) ?? "";
                const long = enVal.length > 60;
                const Field = (long ? "textarea" : "input") as "textarea" | "input";
                return (
                  <div key={key} className="grid grid-cols-1 gap-2 border-t border-line pt-3 first:border-0 first:pt-0 md:grid-cols-[160px_1fr_1fr]">
                    <div className="text-xs text-mute">{key}</div>
                    <Field
                      defaultValue={enVal}
                      onBlur={(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => saveField(key, "en", e.target.value)}
                      className="rounded border border-line px-2 py-1.5 text-sm"
                      placeholder={at("content.english")}
                    />
                    <Field
                      defaultValue={thVal}
                      onBlur={(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => saveField(key, "th", e.target.value)}
                      className="rounded border border-line px-2 py-1.5 text-sm"
                      placeholder={at("content.thai")}
                    />
                  </div>
                );
              })}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
