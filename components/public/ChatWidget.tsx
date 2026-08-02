"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n/LangContext";
import { useChatWidget } from "@/lib/chatWidget";
import { useSiteData } from "@/lib/siteData";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import { ensureAnonymousSession } from "@/lib/anonAuth";
import type { ChatMessage } from "@/lib/types";

type LocalMsg = { from: "customer" | "staff" | "ai"; text: string };

export function ChatWidget() {
  const { lang, t } = useLang();
  const { isOpen, close } = useChatWidget();
  const { tours } = useSiteData();
  const [tab, setTab] = useState<"ai" | "human">("ai");

  const [aiMsgs, setAiMsgs] = useState<LocalMsg[]>([]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [chatId, setChatId] = useState<string | null>(null);
  const [humanName, setHumanName] = useState("");
  const [starting, setStarting] = useState(false);
  const [humanMsgs, setHumanMsgs] = useState<LocalMsg[]>([]);
  const [humanInput, setHumanInput] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMsgs, humanMsgs, tab]);

  async function sendAi() {
    const message = aiInput.trim();
    if (!message) return;
    setAiMsgs((m) => [...m, { from: "customer", text: message }]);
    setAiInput("");
    setAiLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          lang,
          message,
          tours: tours.map((g) => ({ name: g.name_en, price: g.price_thb, duration: g.duration_en })),
        }),
      });
      const data = await res.json();
      setAiMsgs((m) => [...m, { from: "ai", text: data.reply ?? "…" }]);
    } catch {
      setAiMsgs((m) => [
        ...m,
        { from: "ai", text: lang === "th" ? "ขออภัย ระบบไม่พร้อมใช้งาน ติดต่อเราทาง Line ได้เลยค่ะ" : "Sorry, I'm unavailable right now — contact us via LINE or phone." },
      ]);
    } finally {
      setAiLoading(false);
    }
  }

  async function startHumanChat() {
    if (!humanName.trim()) return;
    setStarting(true);
    await ensureAnonymousSession();
    const { data } = await supabaseBrowser()
      .from("chats")
      .insert({ name: humanName.trim(), status: "open", lang } as never)
      .select()
      .single();
    setStarting(false);
    if (data) {
      setChatId((data as { id: string }).id);
      setHumanMsgs([{ from: "staff", text: t("chat.humanGreet") }]);
    }
  }

  async function sendHuman() {
    const text = humanInput.trim();
    if (!text || !chatId) return;
    setHumanInput("");
    setHumanMsgs((m) => [...m, { from: "customer", text }]);
    await supabaseBrowser().from("chat_messages").insert({ chat_id: chatId, from_role: "customer", text } as never);
  }

  async function refreshHuman() {
    if (!chatId) return;
    const { data } = await supabaseBrowser()
      .from("chat_messages")
      .select("*")
      .eq("chat_id", chatId)
      .order("created_at", { ascending: true });
    const rows = (data ?? []) as ChatMessage[];
    setHumanMsgs([{ from: "staff", text: t("chat.humanGreet") }, ...rows.map((r) => ({ from: r.from_role, text: r.text }))]);
  }

  useEffect(() => {
    if (!chatId) return;
    const channel = supabaseBrowser()
      .channel(`chat-${chatId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages", filter: `chat_id=eq.${chatId}` },
        (payload) => {
          const row = payload.new as ChatMessage;
          if (row.from_role === "staff") setHumanMsgs((m) => [...m, { from: "staff", text: row.text }]);
        },
      )
      .subscribe();
    return () => {
      supabaseBrowser().removeChannel(channel);
    };
  }, [chatId]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-24 right-5 z-[160] flex h-[460px] w-[340px] flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-brand">
      <div className="flex items-center justify-between border-b border-line bg-ink px-4 py-3 text-white">
        <div>
          <div className="text-sm font-semibold">{t("chat.title")}</div>
          <div className="text-xs text-white/60">{t("chat.subtitle")}</div>
        </div>
        <button type="button" onClick={close} aria-label="Close chat">✕</button>
      </div>
      <div className="flex border-b border-line text-sm font-semibold">
        <button
          type="button"
          onClick={() => setTab("ai")}
          className={`flex-1 py-2 ${tab === "ai" ? "border-b-2 border-brand text-brand" : "text-mute"}`}
        >
          {t("chat.tabAi")}
        </button>
        <button
          type="button"
          onClick={() => setTab("human")}
          className={`flex-1 py-2 ${tab === "human" ? "border-b-2 border-brand text-brand" : "text-mute"}`}
        >
          {t("chat.tabHuman")}
        </button>
      </div>

      {tab === "ai" ? (
        <>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {aiMsgs.length === 0 && (
              <div className="rounded-lg bg-paper-dim p-2.5">{t("chat.greet")}</div>
            )}
            {aiMsgs.length === 0 && (
              <div className="flex flex-wrap gap-1.5">
                {["chip1", "chip2", "chip3"].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setAiInput(t(`chat.${k}`))}
                    className="rounded-full border border-line px-2.5 py-1 text-xs"
                  >
                    {t(`chat.${k}`)}
                  </button>
                ))}
              </div>
            )}
            {aiMsgs.map((m, i) => (
              <div key={i} className={m.from === "customer" ? "ml-auto max-w-[85%] rounded-lg bg-brand p-2.5 text-white" : "max-w-[85%] rounded-lg bg-paper-dim p-2.5"}>
                {m.text}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
          <div className="flex gap-2 border-t border-line p-2.5">
            <input
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendAi()}
              placeholder={t("chat.placeholder")}
              className="flex-1 rounded-lg border border-line px-3 py-2 text-sm"
            />
            <button type="button" onClick={sendAi} disabled={aiLoading} className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {t("chat.send")}
            </button>
          </div>
        </>
      ) : !chatId ? (
        <div className="flex flex-1 flex-col justify-center gap-2 p-4">
          <p className="text-sm text-mute">{t("chat.humanNote")}</p>
          <input
            value={humanName}
            onChange={(e) => setHumanName(e.target.value)}
            placeholder={t("modal.name")}
            className="rounded-lg border border-line px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={startHumanChat}
            disabled={starting}
            className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {t("chat.tabHuman")}
          </button>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {humanMsgs.map((m, i) => (
              <div key={i} className={m.from === "customer" ? "ml-auto max-w-[85%] rounded-lg bg-brand p-2.5 text-white" : "max-w-[85%] rounded-lg bg-paper-dim p-2.5"}>
                {m.text}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
          <div className="flex gap-2 border-t border-line p-2.5">
            <button type="button" onClick={refreshHuman} className="rounded-lg border border-line px-2.5 py-2 text-xs" title={t("chat.refresh")}>
              ↻
            </button>
            <input
              value={humanInput}
              onChange={(e) => setHumanInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendHuman()}
              placeholder={t("chat.placeholder")}
              className="flex-1 rounded-lg border border-line px-3 py-2 text-sm"
            />
            <button type="button" onClick={sendHuman} className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white">
              {t("chat.send")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
