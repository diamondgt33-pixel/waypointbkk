"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { SECTION_LIST } from "@/lib/constants";
import type { SectionVisibilityRow } from "@/lib/types";

export default function SectionsAdminPage() {
  const { adminLang, at } = useAdminLang();
  const [visibility, setVisibility] = useState<Record<string, boolean>>({});

  useEffect(() => {
    supabaseBrowser().from("section_visibility").select("*").then(({ data }) => {
      const rows = (data ?? []) as SectionVisibilityRow[];
      setVisibility(Object.fromEntries(rows.map((r) => [r.section_id, r.visible])));
    });
  }, []);

  async function toggle(id: string, visible: boolean) {
    setVisibility((prev) => ({ ...prev, [id]: visible }));
    await supabaseBrowser().from("section_visibility").upsert({ section_id: id, visible } as never);
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">{at("sections.title")}</h1>
      <p className="mt-1 max-w-xl text-sm text-mute">{at("sections.sub")}</p>
      <div className="mt-5 space-y-2">
        {SECTION_LIST.map((s) => {
          const visible = visibility[s.id] !== false;
          return (
            <div key={s.id} className="flex items-center justify-between rounded-xl border border-line bg-paper px-4 py-3">
              <span className="text-sm font-semibold">{s.label[adminLang]}</span>
              <label className="flex items-center gap-2 text-xs text-mute">
                <input type="checkbox" checked={visible} onChange={(e) => toggle(s.id, e.target.checked)} />
                {visible ? at("sections.visible") : at("sections.hidden")}
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}
