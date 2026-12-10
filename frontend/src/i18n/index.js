import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// The site text is written in English; Google Translate converts the page to Nepali or Nepal Bhasa.
// Keep i18next pinned to English so the two systems never fight over the same text.
const resources = {
  en: {
    translation: {
      nav: {
        home: "Home",
        about: "About",
        culture: "Culture",
        committee: "Committee",
        members: "Members",
        branches: "Branches",
        news: "News",
        gallery: "Gallery",
        download: "Downloads",
        contact: "Contact",
        join: "Join us",
        menu: "Menu",
        login: "Member login",
        sub: {
          central: "Central Committee",
          provincial: "Provincial Committee",
          district: "District Committee",
          local: "Local Committee",
          organizer: "Organizers",
          officeManager: "Office Managers",
          advisor: "Advisors",
          executive: "Executive Members",
          general: "General Members",
          membershipForm: "Membership Form",
        },
      },
      today: "Today",
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
