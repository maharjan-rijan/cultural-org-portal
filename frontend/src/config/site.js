// REPLACES existing file. Replace values with real ones (later: load from the /settings API).
export const siteConfig = {
  name: "National Newa Language, Script and Cultural Preservation Organization",
  nameNative: "राष्ट्रिय नेवाः भाषा, लिपि तथा सांस्कृतिक संरक्षण संस्था",
  tagline: "Heritage · Language · Community",
  motto: "हाम्रो पहिचान, हाम्रो भाषा, हाम्रो कला र संस्कृतिको संरक्षण",
  subtitle: "Central Committee, Kathmandu",
  logoUrl: "/frontend/src/assets/icons/logo.png",
  description:
    "Promoting identity, language, art and festivals of our community, from the center to the ward level.",
  contact: {
    address: "[Street address], Kathmandu, Nepal",
    phone: "[+977-1-0000000]",
    email: "[info@example.org]",
  },
  socials: [
    { label: "Facebook", href: "#" },
    { label: "YouTube", href: "#" },
    { label: "Viber", href: "#" },
  ],
};

// `key` = i18n key under "nav.*". An item with `children` renders as a dropdown.
// Child `key` = i18n key under "nav.sub.*".
export const navItems = [
  { key: "home", to: "/", end: true },
  { key: "about", to: "/about-us" },
  {
    key: "committee",
    to: "/committee",
    children: [
      { key: "central", to: "/committee/central" },
      { key: "provincial", to: "/committee/provincial" },
      { key: "district", to: "/committee/district" },
      { key: "local", to: "/committee/local" },
    ],
  },
  {
    key: "members",
    to: "/members",
    children: [
      { key: "organizer", to: "/members/organizer" },
      { key: "officeManager", to: "/members/office-manager" },
      { key: "advisor", to: "/members/advisor" },
      { key: "executive", to: "/members/executive" },
      { key: "membershipForm", to: "/membership/apply" },
    ],
  },
  { key: "culture", to: "/culture" },
  { key: "events", to: "/events" },
  { key: "donate", to: "/donate" },
  { key: "news", to: "/news" },
  { key: "gallery", to: "/gallery" },
  { key: "branches", to: "/branches" },
  { key: "download", to: "/downloads" },
  { key: "contact", to: "/contact" },
];
