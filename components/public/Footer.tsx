"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n/LangContext";
import { CONTACT_LINKS } from "@/lib/constants";
import { Logo } from "@/components/shared/Logo";

export function Footer() {
  const { t } = useLang();
  return (
    <footer id="contact-footer" className="border-t border-line bg-paper-dim">
      <div className="mx-auto max-w-[1220px] px-7 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2">
            <Logo className="text-lg" />
            <p className="mt-2 max-w-[240px] text-sm text-mute">{t("footer.desc")}</p>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold">{t("footer.quick")}</h4>
            <div className="flex flex-col gap-1.5 text-sm text-mute">
              <Link href="/#tours">{t("nav.tours")}</Link>
              <Link href="/#planner">{t("nav.custom")}</Link>
              <Link href="/#reviews">{t("nav.reviews")}</Link>
            </div>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold">{t("footer.support")}</h4>
            <div className="flex flex-col gap-1.5 text-sm text-mute">
              <span>{t("footer.faq")}</span>
              <span>{t("footer.payment")}</span>
              <span>{t("footer.cancel")}</span>
            </div>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold">{t("footer.contactUs")}</h4>
            <div className="flex flex-col gap-1.5 text-sm text-mute">
              <a href={CONTACT_LINKS.whatsapp} target="_blank" rel="noopener">WhatsApp: 080-782-4423</a>
              <a href={CONTACT_LINKS.line} target="_blank" rel="noopener">Line: diamondgt</a>
              <Link href="/admin" className="mt-1.5 font-semibold text-ink">
                {t("footer.staff")}
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-mute">
          <span>{t("footer.note")}</span>
        </div>
      </div>
    </footer>
  );
}
