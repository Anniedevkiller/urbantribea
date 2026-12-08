import type { Metadata } from "next";
import { Syne, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: {
    default: "Urban Tribe | Events. Entertainment. Experiences.",
    template: "%s | Urban Tribe",
  },
  description:
    "Urban Tribe is an events, entertainment, and experiences company based in Nigeria. Home of AFRIFEST 2027 in Lagos, Nigeria.",
  openGraph: {
    title: "Urban Tribe | Events. Entertainment. Experiences.",
    description:
      "Urban Tribe creates, organises, promotes, and manages festivals, concerts, fashion shows, galas, and cultural experiences. AFRIFEST 2027 — Saturday, 14 August 2027 in Lagos, Nigeria.",
    type: "website",
    locale: "en_NG",
    siteName: "Urban Tribe",
    images: [
      {
        url: "/images/urban-tribe-logo.jpg",
        width: 1200,
        height: 630,
        alt: "Urban Tribe",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Urban Tribe | Events. Entertainment. Experiences.",
    description:
      "Events, entertainment, and experiences company in Nigeria. AFRIFEST 2027 — Saturday, 14 August 2027 in Lagos, Nigeria.",
    images: ["/images/urban-tribe-logo.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F3EADF] text-[#000000]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
