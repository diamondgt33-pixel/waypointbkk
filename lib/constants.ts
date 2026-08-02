export const CATEGORIES = [
  "nature",
  "culture",
  "beach",
  "food",
  "family",
  "couple",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CAT_LABEL: Record<"en" | "th", Record<Category, string>> = {
  en: {
    nature: "Nature",
    culture: "Culture",
    beach: "Beach",
    food: "Food",
    family: "Family",
    couple: "Couple",
  },
  th: {
    nature: "ธรรมชาติ",
    culture: "วัฒนธรรม",
    beach: "ชายหาด",
    food: "อาหาร",
    family: "ครอบครัว",
    couple: "คู่รัก",
  },
};

export const BOOKING_STATUSES = [
  "new",
  "contacted",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const BOOKING_SOURCES = [
  "website",
  "phone",
  "line",
  "facebook",
  "whatsapp",
  "walkin",
  "other",
] as const;
export type BookingSource = (typeof BOOKING_SOURCES)[number];

// "website" is reserved for real customer submissions — not offered in the
// admin's manual "+ Add Booking" source dropdown.
export const ADMIN_BOOKING_SOURCES = BOOKING_SOURCES.filter(
  (s) => s !== "website",
) as Exclude<BookingSource, "website">[];

export const AVAILABILITY_STATUSES = ["limited", "full", "blocked"] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];
// A day with no row in `availability` is implicitly "open" — never stored explicitly.
export const AVAILABILITY_CYCLE = ["open", ...AVAILABILITY_STATUSES] as const;

export type ChatRole = "customer" | "staff";
export type ChatStatus = "open" | "closed";

export type Lang = "en" | "th";

export interface SectionDef {
  id: string;
  label: Record<Lang, string>;
}

export const SECTION_LIST: SectionDef[] = [
  { id: "hero", label: { en: "Hero Banner (top of page)", th: "แบนเนอร์ด้านบนสุด (Hero)" } },
  { id: "availability", label: { en: "Live Availability Calendar", th: "ปฏิทินตารางว่าง" } },
  { id: "tours", label: { en: "Tours Grid", th: "รายการทัวร์" } },
  { id: "whyus", label: { en: "Why Travel With Us", th: "ทำไมต้องเลือกเรา" } },
  { id: "promo", label: { en: "AI Recommendation / SUV / Photo Gallery boxes", th: "กล่อง AI แนะนำ / รถ SUV / แกลอรี่ภาพ" } },
  { id: "reviews", label: { en: "Reviews", th: "รีวิว" } },
  { id: "trust", label: { en: "Trust Badges Strip", th: "แถบความน่าเชื่อถือ" } },
  { id: "planner", label: { en: "Custom Trip Builder", th: "สร้างทริปเอง" } },
  { id: "newsletter", label: { en: "Newsletter Signup Bar", th: "แถบสมัครรับข่าวสาร" } },
];

export const CONTACT_LINKS = {
  whatsapp: "https://wa.me/66807824423",
  line: "https://line.me/ti/p/~diamondgt",
  messenger: "https://m.me/61592447281948",
};
