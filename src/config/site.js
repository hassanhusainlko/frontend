// Business details shown across the site (footer, legal pages, contact page).
// Fill in the social URLs — any left empty are hidden from the footer.
export const SITE = {
  name: "TexScript",
  supportEmail: "support@texscript.com",
  // Shown on the Contact page; leave empty to hide.
  phone: "",
  address: "",
  social: [
    { label: "Facebook", icon: "fa-facebook", url: "" },
    { label: "X", icon: "fa-x-twitter", url: "" },
    { label: "LinkedIn", icon: "fa-linkedin", url: "" },
    { label: "Instagram", icon: "fa-instagram", url: "" },
  ],
  // Update whenever the policy text changes.
  policiesLastUpdated: "November 2026",
};

// Headline numbers on the home page hero. Only publish figures you can back up —
// set to [] to hide the row entirely.
export const HERO_STATS = [
  { value: "500+", label: "Projects Done" },
  { value: "98%", label: "On-Time Delivery" },
  { value: "12+", label: "Years Experience" },
];
