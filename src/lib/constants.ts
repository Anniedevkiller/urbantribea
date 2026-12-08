export const BRAND_COLORS = {
  electricBlue: "#0053FA",
  black: "#000000",
  warmOffWhite: "#F3EADF",
  softCharcoal: "#15151A",
  mutedGrey: "#9AA0B5",
} as const;

export const COMPANY_INFO = {
  name: "Urban Tribe",
  tagline: "Events. Entertainment. Experiences.",
  shortIntro:
    "Urban Tribe is an events, entertainment, and experiences company based in Nigeria. We create, organise, promote, and manage unforgettable live moments—from cultural festivals and concerts to fashion showcases, galas, and corporate gatherings.",
  vision:
    "To grow into a recognised events and entertainment company in Nigeria, across Africa, and eventually internationally—building original event properties and delivering world-class experiences that celebrate culture, creativity, and community.",
  simpleTerms:
    "Urban Tribe is the company, and each event is one of the experiences it creates.",
} as const;

export const WHAT_WE_DO = [
  {
    title: "Festivals",
    description:
      "Large-scale cultural, music, and lifestyle festivals crafted to unite thousands through live art, food, and heritage.",
  },
  {
    title: "Concerts",
    description:
      "High-energy live music showcases engineered with crisp stage production, sound design, and crowd flow.",
  },
  {
    title: "Fashion Shows & Beauty Events",
    description:
      "Runway productions, designer parades, and style competitions celebrating African craft and contemporary aesthetics.",
  },
  {
    title: "Galas & Award Nights",
    description:
      "Black-tie ceremonies, red-carpet arrivals, and curated hospitality built for prestige and recognition.",
  },
  {
    title: "Corporate Events",
    description:
      "Executive summits, brand launches, and experiential activations designed to command attention and deliver clarity.",
  },
  {
    title: "Cultural & Lifestyle Experiences",
    description:
      "Community-driven gatherings rooted in storytelling, culinary craft, theatre, and contemporary Nigerian culture.",
  },
] as const;

export const AFRIFEST_ACTIVITIES = [
  "African cultural singing",
  "Drama and theatre",
  "Traditional and contemporary dance",
  "African fashion parade",
  "Crowning of King and Queen of AFRIFEST",
  "Best dressed competition",
  "Live performances",
  "African storytelling",
  "DJ and hype man",
  "Cultural games",
] as const;

export const VENDOR_CATEGORIES = [
  "Food",
  "Drinks",
  "African Fashion",
  "Arts and Crafts",
  "Beauty and Accessories",
  "Lifestyle Products",
] as const;

export const VENDOR_SPACES = [
  {
    tier: "STANDARD",
    label: "Standard Space",
    priceNgn: 10000,
    description:
      "Dedicated vendor booth footprint in the general marketplace zone for food, fashion, crafts, or lifestyle brands.",
  },
  {
    tier: "PREMIUM",
    label: "Premium Space",
    priceNgn: 15000,
    description:
      "Prime high-footfall placement with expanded frontage and priority brand visibility.",
  },
] as const;

export const PARTICIPANT_CATEGORIES = [
  "Singers & Musicians",
  "Dance Groups",
  "Drama Groups",
  "Fashion Parade Participants",
  "King & Queen Contestants",
  "Best Dressed Competition",
] as const;

export const PARTNERSHIP_TYPES = [
  "Title / Headline Sponsor",
  "Brand Activation",
  "Media Partner",
  "Community / Cultural Partner",
  "General Partnership",
] as const;

export const PLACEHOLDER_CONTACT = {
  email: "hello@urbantribe.example (Placeholder)",
  phone: "+234 000 000 0000 (Placeholder)",
  whatsapp: "+234 000 000 0000 (Placeholder)",
  location: "Lagos, Nigeria",
  socials: [
    { label: "Instagram", handle: "@urbantribe.placeholder (Placeholder)", href: "#contact" },
    { label: "X / Twitter", handle: "@urbantribe_placeholder (Placeholder)", href: "#contact" },
    { label: "TikTok", handle: "@urbantribe.placeholder (Placeholder)", href: "#contact" },
    { label: "YouTube", handle: "Urban Tribe Official (Placeholder)", href: "#contact" },
  ],
} as const;
