"use client";

import { CONTACT_LINKS } from "@/lib/constants";
import { useChatWidget } from "@/lib/chatWidget";

export function FloatingContacts() {
  const chat = useChatWidget();
  return (
    <div className="fixed bottom-6 right-5 z-[150] flex flex-col items-end gap-2.5">
      <a
        href={CONTACT_LINKS.whatsapp}
        target="_blank"
        rel="noopener"
        aria-label="WhatsApp"
        className="flex h-13 w-13 items-center justify-center rounded-full shadow-lg"
        style={{ background: "#25D366", width: 52, height: 52 }}
      >
        <svg viewBox="0 0 24 24" width="27" height="27" fill="#fff">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2.05 22l5.25-1.38a9.9 9.9 0 004.74 1.21h.005c5.46 0 9.91-4.45 9.91-9.91C21.97 6.45 17.5 2 12.04 2zm5.83 14.05c-.245.69-1.42 1.32-1.96 1.4-.5.08-1.14.11-1.84-.115-.42-.13-.965-.32-1.665-.63-2.93-1.265-4.84-4.21-4.99-4.41-.145-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.585-.375.78-.375.195 0 .39.002.56.01.18.008.42-.068.655.5.245.585.83 2.02.9 2.17.07.15.115.325.02.52-.09.195-.14.315-.28.485-.14.17-.29.38-.415.51-.14.145-.285.305-.125.6.16.295.71 1.17 1.525 1.895 1.05.935 1.935 1.225 2.23 1.365.295.14.465.12.635-.075.17-.195.73-.85.925-1.145.195-.295.39-.245.655-.145.265.1 1.68.79 1.97.935.29.145.48.215.55.335.07.12.07.695-.175 1.385z" />
        </svg>
      </a>
      <a
        href={CONTACT_LINKS.line}
        target="_blank"
        rel="noopener"
        aria-label="Line"
        className="flex items-center justify-center rounded-full shadow-lg"
        style={{ background: "#06C755", width: 52, height: 52 }}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff">
          <path d="M12 2.5C6.2 2.5 1.5 6.36 1.5 11.1c0 4.25 3.73 7.81 8.77 8.49.34.07.81.22.93.51.1.26.07.68.03.94l-.15.9c-.05.27-.21 1.04.91.57 1.12-.47 6.05-3.56 8.26-6.1 1.52-1.67 2.25-3.36 2.25-5.31 0-4.74-4.75-8.6-10.5-8.6zm-3.87 11.2h-1.7a.3.3 0 01-.3-.3V8.53a.3.3 0 01.3-.3h.65a.3.3 0 01.3.3v3.72h1.05a.3.3 0 01.3.3v.6a.3.3 0 01-.3.3zm2.4-.3a.3.3 0 01-.3.3h-.65a.3.3 0 01-.3-.3V8.53a.3.3 0 01.3-.3h.65a.3.3 0 01.3.3zm5.68 0a.3.3 0 01-.3.3h-.65a.3.3 0 01-.26-.14l-2.1-2.84v2.68a.3.3 0 01-.3.3h-.65a.3.3 0 01-.3-.3V8.53a.3.3 0 01.3-.3h.64c.1 0 .19.05.26.14l2.11 2.84V8.53a.3.3 0 01.3-.3h.65a.3.3 0 01.3.3zm4.3-3.44a.3.3 0 01-.3.3h-1.75v.88h1.75c.16 0 .3.13.3.3v.6a.3.3 0 01-.3.3h-1.75v.88h1.75c.16 0 .3.13.3.3v.6a.3.3 0 01-.3.3h-2.7a.3.3 0 01-.3-.3V8.53a.3.3 0 01.3-.3h2.7a.3.3 0 01.3.3z" />
        </svg>
      </a>
      <a
        href={CONTACT_LINKS.messenger}
        target="_blank"
        rel="noopener"
        aria-label="Facebook Messenger"
        className="flex items-center justify-center rounded-full shadow-lg text-white text-xl"
        style={{ background: "#0084FF", width: 52, height: 52 }}
      >
        💬
      </a>
      <button
        type="button"
        onClick={() => chat.toggle()}
        aria-label="chat"
        className="flex items-center justify-center rounded-full bg-brand text-xl shadow-lg"
        style={{ width: 52, height: 52 }}
      >
        💭
      </button>
    </div>
  );
}
