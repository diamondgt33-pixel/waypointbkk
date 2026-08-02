"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";

export function NewsletterSection() {
  const { lang, t } = useLang();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    const { error } = await supabaseBrowser().from("newsletter_signups").insert({ email, lang } as never);
    // A duplicate-email conflict (23505) means they're already subscribed — treat as success.
    if (!error || error.code === "23505") {
      setSubscribed(true);
      setEmail("");
    }
  }

  return (
    <div className="newsletter bg-brand py-10 text-white">
      <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-5 px-7">
        <div>
          <h3 className="font-display text-xl font-semibold">{t("news.title")}</h3>
          <p className="mt-1 text-sm text-white/85">{t("news.sub")}</p>
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={subscribed ? (lang === "th" ? "ขอบคุณสำหรับการสมัคร!" : "Thanks for subscribing!") : t("news.ph")}
            className="w-56 rounded-full border-0 px-4 py-2.5 text-sm text-ink"
          />
          <button type="submit" className="rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white">
            {t("news.btn")}
          </button>
        </form>
      </div>
    </div>
  );
}
