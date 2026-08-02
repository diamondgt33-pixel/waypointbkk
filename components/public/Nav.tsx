"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n/LangContext";
import { useBookingModal } from "@/lib/bookingModal";
import { Logo } from "@/components/shared/Logo";
import type { Lang } from "@/lib/constants";

export function Nav() {
  const { lang, setLang, t } = useLang();
  const booking = useBookingModal();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-4 px-7 py-3">
        <Link href="/" className="brand-mark">
          <Logo className="text-xl" />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/#tours" className="hover:text-brand">{t("nav.tours")}</Link>
          <Link href="/#planner" className="hover:text-brand">{t("nav.custom")}</Link>
          <Link href="/gallery" className="hover:text-brand">{t("nav.gallery")}</Link>
          <Link href="/#reviews" className="hover:text-brand">{t("nav.reviews")}</Link>
          <Link href="/#contact-footer" className="hover:text-brand">{t("nav.contact")}</Link>
        </nav>
        <div className="flex items-center gap-3">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            className="rounded-full border border-line bg-paper px-2 py-1 text-xs"
            aria-label="Language"
          >
            <option value="en">EN</option>
            <option value="th">ไทย</option>
          </select>
          <button
            type="button"
            onClick={() => booking.open()}
            className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-brand transition hover:bg-brand-hover"
          >
            {t("nav.book")}
          </button>
        </div>
      </div>
    </header>
  );
}
