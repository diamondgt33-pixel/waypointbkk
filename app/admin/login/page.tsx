"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminLangProvider, useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { Logo } from "@/components/shared/Logo";

function LoginForm() {
  const { adminLang, setAdminLang, at } = useAdminLang();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(false);
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(true);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-sm rounded-2xl bg-paper p-8 shadow-brand">
        <div className="mb-1 flex items-center justify-between">
          <Logo className="text-lg" />
          <div className="flex gap-1 text-xs">
            <button type="button" onClick={() => setAdminLang("en")} className={adminLang === "en" ? "font-bold text-brand" : "text-mute"}>EN</button>
            /
            <button type="button" onClick={() => setAdminLang("th")} className={adminLang === "th" ? "font-bold text-brand" : "text-mute"}>ไทย</button>
          </div>
        </div>
        <h1 className="mt-4 font-display text-xl font-semibold text-ink">{at("gate.title")}</h1>
        <p className="mt-1 text-sm text-mute">{at("gate.sub")}</p>
        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={at("gate.emailPh")}
            className="w-full rounded-lg border border-line px-3 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={at("gate.passPh")}
            className="w-full rounded-lg border border-line px-3 py-2.5 text-sm"
          />
          {error && <p className="text-sm text-clay">{at("gate.err")}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
          >
            {at("gate.enter")}
          </button>
        </form>
        <a href="/" className="mt-4 block text-center text-xs text-mute hover:text-ink">
          {at("gate.back")}
        </a>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <AdminLangProvider>
      <LoginForm />
    </AdminLangProvider>
  );
}
