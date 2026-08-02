import type { Category } from "@/lib/constants";
import type {
  AvailabilityStatus,
  BookingSource,
  BookingStatus,
  ChatRole,
  ChatStatus,
} from "@/lib/constants";

export interface Tour {
  id: string;
  slug: string;
  km: number;
  image_url: string;
  color: string;
  categories: Category[];
  rating: number;
  review_count: number;
  price_thb: number;
  duration_en: string;
  duration_th: string;
  name_en: string;
  name_th: string;
  tag_en: string;
  tag_th: string;
  desc_en: string;
  desc_th: string;
  max_adults: number;
  max_with_child: number;
  includes_toll: boolean;
  includes_staff_entrance: boolean;
  customize_fee: number;
  includes_en: string[];
  includes_th: string[];
  excludes_en: string[];
  excludes_th: string[];
  created_at: string;
}

export interface TourPhoto {
  id: string;
  tour_id: string;
  url: string;
  sort_order: number;
}

export interface TourStop {
  id: string;
  tour_id: string;
  sort_order: number;
  time: string;
  name_en: string;
  name_th: string;
  desc_en: string;
  desc_th: string;
  image_url: string;
}

export interface TourWithDetails extends Tour {
  tour_photos: TourPhoto[];
  tour_stops: TourStop[];
}

export interface HeroSlide {
  id: string;
  image_url: string;
  color: string;
  caption_en: string;
  caption_th: string;
  created_at: string;
}

export interface Package {
  id: string;
  price_thb: number;
  unit_en: string;
  unit_th: string;
  featured: boolean;
  name_en: string;
  name_th: string;
  desc_en: string;
  desc_th: string;
  features_en: string[];
  features_th: string[];
  created_at: string;
}

export interface Review {
  id: string;
  name: string;
  country: string;
  rating: number;
  text_en: string;
  text_th: string;
  photos: string[];
  approved: boolean;
  created_at: string;
}

export interface Vehicle {
  id: string;
  slug: string;
  label_en: string;
  label_th: string;
  day_rate: number;
  km_per_liter: number;
  max_adults: number;
  max_with_child: number;
  vehicle_photo_url: string;
  vehicle_color: string;
}

export interface Settings {
  id: true;
  fuel_price_per_liter: number;
  extra_km_per_day: number;
  photographer_day_rate: number;
}

export interface ContentOverride {
  path: string;
  en: string | null;
  th: string | null;
}

export interface SectionVisibilityRow {
  section_id: string;
  visible: boolean;
}

export interface AvailabilityRow {
  day: string;
  status: AvailabilityStatus;
}

export interface Booking {
  id: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  people: number;
  notes: string;
  tour_id: string | null;
  pkg_label: string;
  status: BookingStatus;
  lang: "en" | "th";
  source: BookingSource;
  created_at: string;
  total_price: number;
  deposit_paid: number;
  closed: boolean;
  cost_electricity: number;
  cost_entrance: number;
  cost_water_snacks: number;
  cost_other: number;
}

export interface Chat {
  id: string;
  owner_id: string;
  name: string;
  status: ChatStatus;
  lang: "en" | "th";
  created_at: string;
}

export interface ChatMessage {
  id: string;
  chat_id: string;
  from_role: ChatRole;
  text: string;
  created_at: string;
}

export interface NewsletterSignup {
  email: string;
  lang: "en" | "th";
  created_at: string;
}

// Loose Supabase Database type — table Row shapes match the interfaces above;
// Insert/Update accept partials since every column that matters has a DB default.
// `Relationships: []` is required to satisfy supabase-js's GenericTable constraint —
// without it, select()/insert() return types silently collapse to `never`.
type Tables<T> = { Row: T; Insert: Partial<T>; Update: Partial<T>; Relationships: [] };

export interface Database {
  public: {
    Tables: {
      tours: Tables<Tour>;
      tour_photos: Tables<TourPhoto>;
      tour_stops: Tables<TourStop>;
      hero_slides: Tables<HeroSlide>;
      packages: Tables<Package>;
      reviews: Tables<Review>;
      vehicles: Tables<Vehicle>;
      settings: Tables<Settings>;
      content_overrides: Tables<ContentOverride>;
      section_visibility: Tables<SectionVisibilityRow>;
      availability: Tables<AvailabilityRow>;
      bookings: Tables<Booking>;
      chats: Tables<Chat>;
      chat_messages: Tables<ChatMessage>;
      newsletter_signups: Tables<NewsletterSignup>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
