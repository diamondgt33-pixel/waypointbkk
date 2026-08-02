"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import type { HeroSlide } from "@/lib/types";

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const { lang, t } = useLang();
  const [index, setIndex] = useState(0);
  const active = slides.length ? slides[index % slides.length] : null;

  useEffect(() => {
    if (slides.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [slides.length]);

  const caption = active ? (lang === "th" ? active.caption_th : active.caption_en) : "";

  return (
    <header className="relative isolate overflow-hidden">
      <div
        className="absolute inset-0 -z-10 bg-cover bg-center transition-all duration-700"
        style={
          active?.image_url
            ? { backgroundImage: `url(${active.image_url})` }
            : { background: active?.color ?? "linear-gradient(135deg,#3f5a48,#1c2a20)" }
        }
      />
      <div className="absolute inset-0 -z-10 bg-black/45" />
      <div className="mx-auto max-w-[1220px] px-7 py-24 text-white md:py-32">
        <div className="text-sm font-semibold tracking-wide text-gold">{t("hero.eyebrow")}</div>
        <h1
          className="mt-3 max-w-2xl font-display text-4xl font-semibold leading-tight md:text-5xl"
          dangerouslySetInnerHTML={{ __html: t("hero.title") }}
        />
        <p className="mt-4 max-w-lg text-white/85">{t("hero.sub")}</p>
        <div className="mt-6 flex flex-wrap gap-2 text-sm">
          {["hero.chip1", "hero.chip2", "hero.chip3"].map((k, i) => (
            <span key={k} className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">
              {["🧭", "🚙", "📷"][i]} {t(k)}
            </span>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href="#tours"
            className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            {t("hero.cta1")}
          </a>
          <a
            href="#planner"
            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink hover:bg-white/90"
          >
            {t("hero.cta2")}
          </a>
        </div>
        {caption && <div className="mt-8 text-sm text-white/70">{caption}</div>}
      </div>
      {slides.length > 1 && (
        <>
          <button
            aria-label="previous"
            onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/30 px-3 py-2 text-xl text-white hover:bg-black/50"
          >
            ‹
          </button>
          <button
            aria-label="next"
            onClick={() => setIndex((i) => (i + 1) % slides.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/30 px-3 py-2 text-xl text-white hover:bg-black/50"
          >
            ›
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                aria-label={`slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 w-2 rounded-full ${i === index ? "bg-white" : "bg-white/40"}`}
              />
            ))}
          </div>
        </>
      )}
    </header>
  );
}
