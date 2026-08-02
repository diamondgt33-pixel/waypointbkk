import { NextResponse } from "next/server";

// Stub for the AI concierge. The prototype called api.anthropic.com directly from the
// browser with no API key — that only worked inside the Claude.ai sandbox and would
// fail (CORS/401) on a real deployment. This route is the real integration point:
// wire in ANTHROPIC_API_KEY (see .env.example) and call the Claude API here, server-side,
// once ready. Until then it returns a canned, friendly fallback in the caller's language.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const lang = body?.lang === "th" ? "th" : "en";

  const reply =
    lang === "th"
      ? "ขอบคุณสำหรับคำถามค่ะ ตอนนี้ผู้ช่วย AI ยังไม่เปิดใช้งาน ทีมงานของเรายินดีตอบทุกคำถามทาง LINE หรือ WhatsApp ได้เลยค่ะ"
      : "Thanks for your question! Our AI assistant isn't switched on yet — our team is happy to help directly over LINE or WhatsApp.";

  return NextResponse.json({ reply });
}
