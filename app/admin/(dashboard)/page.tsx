"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import type { Booking, Chat, Tour, NewsletterSignup } from "@/lib/types";

export default function DashboardPage() {
  const { at } = useAdminLang();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [tourCount, setTourCount] = useState(0);
  const [newsletterCount, setNewsletterCount] = useState(0);

  useEffect(() => {
    const client = supabaseBrowser();
    client.from("bookings").select("*").order("created_at", { ascending: false }).then(({ data }) => setBookings((data ?? []) as Booking[]));
    client.from("chats").select("*").then(({ data }) => setChats((data ?? []) as Chat[]));
    client.from("tours").select("*").then(({ data }) => setTourCount(((data ?? []) as Tour[]).length));
    client.from("newsletter_signups").select("*").then(({ data }) => setNewsletterCount(((data ?? []) as NewsletterSignup[]).length));
  }, []);

  const newBookings = bookings.filter((b) => b.status === "new").length;
  const openChats = chats.filter((c) => c.status === "open").length;
  const recent = bookings.slice(0, 5);

  const stats = [
    { label: at("dash.totalBookings"), value: bookings.length },
    { label: at("dash.newUnconfirmed"), value: newBookings },
    { label: at("dash.chatConvos"), value: chats.length },
    { label: at("dash.openChats"), value: openChats },
    { label: at("dash.activeTours"), value: tourCount },
    { label: at("dash.newsletterSignups"), value: newsletterCount },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">{at("dash.title")}</h1>
      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-paper p-4">
            <div className="text-2xl font-semibold text-brand">{s.value}</div>
            <div className="mt-1 text-xs text-mute">{s.label}</div>
          </div>
        ))}
      </div>

      <h2 className="mt-8 mb-3 text-sm font-semibold text-ink">{at("dash.recent")}</h2>
      <div className="overflow-x-auto rounded-xl border border-line bg-paper">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs text-mute">
              <th className="p-3">{at("dash.thName")}</th>
              <th className="p-3">{at("dash.thDate")}</th>
              <th className="p-3">{at("dash.thTravelers")}</th>
              <th className="p-3">{at("dash.thStatus")}</th>
            </tr>
          </thead>
          <tbody>
            {recent.length === 0 && (
              <tr><td colSpan={4} className="p-4 text-center text-mute">{at("dash.noBookings")}</td></tr>
            )}
            {recent.map((b) => (
              <tr key={b.id} className="border-b border-line last:border-0">
                <td className="p-3">{b.name}</td>
                <td className="p-3">{b.date}</td>
                <td className="p-3">{b.people}</td>
                <td className="p-3">{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href="/admin/bookings" className="mt-3 inline-block text-sm font-semibold text-brand">
        {at("nav.bookings")} →
      </Link>
    </div>
  );
}
