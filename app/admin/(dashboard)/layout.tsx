"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AdminLangProvider, useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";

const NAV: { href: string; key: string }[] = [
  { href: "/admin", key: "dash" },
  { href: "/admin/bookings", key: "bookings" },
  { href: "/admin/chats", key: "chats" },
  { href: "/admin/hero", key: "hero" },
  { href: "/admin/tours", key: "tours" },
  { href: "/admin/packages", key: "packages" },
  { href: "/admin/reviews", key: "reviews" },
  { href: "/admin/calendar", key: "calendar" },
  { href: "/admin/reports", key: "reports" },
  { href: "/admin/sections", key: "sections" },
  { href: "/admin/wording", key: "content" },
  { href: "/admin/settings", key: "settings" },
];

function Shell({ children }: { children: React.ReactNode }) {
  const { adminLang, setAdminLang, at } = useAdminLang();
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await supabaseBrowser().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="flex w-[220px] flex-shrink-0 flex-col bg-ink text-white max-md:hidden">
        <div className="p-5">
          <div className="font-display text-lg font-semibold">
            <span className="text-white">Waypoint</span>
            <span className="text-brand">BKK</span>
          </div>
          <div className="mt-1 flex gap-1 text-xs">
            <button type="button" onClick={() => setAdminLang("en")} className={adminLang === "en" ? "font-bold text-gold" : "text-white/50"}>EN</button>
            /
            <button type="button" onClick={() => setAdminLang("th")} className={adminLang === "th" ? "font-bold text-gold" : "text-white/50"}>ไทย</button>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 px-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg px-3 py-2 text-sm ${
                pathname === item.href ? "bg-brand font-semibold text-white" : "text-white/75 hover:bg-white/10"
              }`}
            >
              {at(`nav.${item.key}`)}
            </Link>
          ))}
        </nav>
        <button type="button" onClick={handleLogout} className="m-3 rounded-lg border border-white/20 px-3 py-2 text-left text-sm text-white/70 hover:bg-white/10">
          {at("nav.logout")}
        </button>
      </aside>

      <div className="flex-1 overflow-x-auto">
        <div className="hidden gap-1 overflow-x-auto border-b border-line bg-paper p-2 max-md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs ${
                pathname === item.href ? "bg-brand text-white" : "bg-paper-dim text-ink"
              }`}
            >
              {at(`nav.${item.key}`)}
            </Link>
          ))}
        </div>
        <main className="p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminLangProvider>
      <Shell>{children}</Shell>
    </AdminLangProvider>
  );
}
