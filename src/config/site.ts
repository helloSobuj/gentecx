export const siteConfig = {
  name: "Gentecx",
  tagline: "Growing | Innovation | Solution",
  description:
    "Gentecx is a digital marketing agency helping businesses grow through strategy, creative branding, technology and performance marketing.",
  founded: 2023,
  stats: {
    happyClients: "113+",
    projectsCompleted: "470+",
  },
  contact: {
    phone: "+880 1400-939991",
    email: "contact.gentecx@gmail.com",
    address: "Salimullah Road, Mohammadpur, Dhaka - 1207, Bangladesh",
  },
  social: {
    facebook: "https://facebook.com/gentecx",
    instagram: "https://instagram.com/gentecx",
    linkedin: "https://linkedin.com/company/gentecx",
  },
} as const;

export const mainNav = [
  { title: "About", href: "/about" },
  { title: "Services", href: "/services" },
  { title: "Case Studies", href: "/case-studies" },
  { title: "Team", href: "/team" },
  { title: "Blog", href: "/blog" },
  { title: "Careers", href: "/careers" },
  { title: "Contact", href: "/contact" },
] as const;

export const footerNav = {
  company: [
    { title: "About Us", href: "/about" },
    { title: "Team", href: "/team" },
    { title: "Careers", href: "/careers" },
    { title: "Contact", href: "/contact" },
  ],
  resources: [
    { title: "Case Studies", href: "/case-studies" },
    { title: "Blog", href: "/blog" },
    { title: "Packages", href: "/packages" },
    { title: "Testimonials", href: "/testimonials" },
  ],
  legal: [
    { title: "Privacy Policy", href: "/privacy" },
    { title: "Terms & Conditions", href: "/terms" },
    { title: "Cookie Policy", href: "/cookies" },
  ],
} as const;
