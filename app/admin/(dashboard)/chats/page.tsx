"use client";

import { useEffect, useState } from "react";
import { useAdminLang } from "@/lib/i18n/AdminLangContext";
import { supabaseBrowser } from "@/lib/supabase/browserClient";
import type { Chat, ChatMessage } from "@/lib/types";

export default function ChatsPage() {
  const { at } = useAdminLang();
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reply, setReply] = useState("");

  useEffect(() => {
    supabaseBrowser().from("chats").select("*").order("created_at", { ascending: false }).then(({ data }) => setChats((data ?? []) as Chat[]));
  }, []);

  useEffect(() => {
    if (!activeId) return;
    loadMessages(activeId);
    const channel = supabaseBrowser()
      .channel(`admin-chat-${activeId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages", filter: `chat_id=eq.${activeId}` }, () => loadMessages(activeId))
      .subscribe();
    return () => {
      supabaseBrowser().removeChannel(channel);
    };
  }, [activeId]);

  async function loadMessages(id: string) {
    const { data } = await supabaseBrowser().from("chat_messages").select("*").eq("chat_id", id).order("created_at", { ascending: true });
    setMessages((data ?? []) as ChatMessage[]);
  }

  async function sendReply() {
    if (!reply.trim() || !activeId) return;
    await supabaseBrowser().from("chat_messages").insert({ chat_id: activeId, from_role: "staff", text: reply.trim() } as never);
    setReply("");
    loadMessages(activeId);
  }

  const active = chats.find((c) => c.id === activeId);

  return (
    <div>
      <h1 className="mb-5 font-display text-2xl font-semibold text-ink">{at("chats.title")}</h1>
      <div className="flex gap-5">
        <div className="w-60 flex-shrink-0 space-y-2">
          {chats.length === 0 && <p className="text-sm text-mute">{at("chats.noConvos")}</p>}
          {chats.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveId(c.id)}
              className={`block w-full rounded-lg border p-3 text-left text-sm ${activeId === c.id ? "border-brand" : "border-line"}`}
            >
              <div className="font-semibold">{c.name}</div>
              <div className="text-xs text-mute">{c.status}</div>
            </button>
          ))}
        </div>
        <div className="flex h-[520px] flex-1 flex-col rounded-lg border border-line bg-paper">
          {!active ? (
            <div className="flex flex-1 items-center justify-center text-sm text-mute">{at("chats.selectConvo")}</div>
          ) : (
            <>
              <div className="flex-1 space-y-2 overflow-y-auto p-4">
                {messages.length === 0 && <p className="text-sm text-mute">{at("chats.noMsgs")}</p>}
                {messages.map((m) => (
                  <div key={m.id} className={m.from_role === "customer" ? "max-w-[80%] rounded-lg bg-paper-dim p-2.5 text-sm" : "ml-auto max-w-[80%] rounded-lg bg-brand p-2.5 text-sm text-white"}>
                    {m.text}
                  </div>
                ))}
              </div>
              <div className="flex border-t border-line">
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendReply()}
                  placeholder={at("chats.replyPh")}
                  className="flex-1 px-3 py-3 text-sm"
                />
                <button type="button" onClick={sendReply} className="bg-brand px-4 text-sm font-semibold text-white">
                  {at("chats.reply")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
