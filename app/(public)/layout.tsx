import { LangProvider } from "@/lib/i18n/LangContext";
import { WishlistProvider } from "@/lib/wishlist";
import { SiteDataProvider } from "@/lib/siteData";
import { BookingModalProvider } from "@/lib/bookingModal";
import { ChatWidgetProvider } from "@/lib/chatWidget";
import { Nav } from "@/components/public/Nav";
import { Footer } from "@/components/public/Footer";
import { FloatingContacts } from "@/components/public/FloatingContacts";
import { ChatWidget } from "@/components/public/ChatWidget";
import { BookingModal } from "@/components/public/BookingModal";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider>
      <WishlistProvider>
        <SiteDataProvider>
          <BookingModalProvider>
            <ChatWidgetProvider>
              <Nav />
              {children}
              <Footer />
              <FloatingContacts />
              <ChatWidget />
              <BookingModal />
            </ChatWidgetProvider>
          </BookingModalProvider>
        </SiteDataProvider>
      </WishlistProvider>
    </LangProvider>
  );
}
