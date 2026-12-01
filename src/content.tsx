import { CalendarDays, Linkedin, Mail } from "lucide-react";
import { ContraIcon, XIcon } from "./icons";

// Everything you'd edit to update the portfolio's text, links and projects
// lives here. Layout and behaviour live in App.tsx.

export const EMAIL = "tomiwa@ariyibitomiwa.com";
export const TESTIMONIALS = [
  {
    quote: "Ariyibi is an absolute standout professional.",
    name: "Sean Majumder, client",
  },
  {
    quote:
      "Clean, professional build, handled a complex CMS restructure well and took feedback on board.",
    name: "Ed Perez, Max Performance",
  },
  {
    quote:
      "Professional, ethical Webflow designer that can deliver. Fast and pragmatic.",
    name: "Paulo C. Graça Moura, Quinta do Rapozinho",
  },
  {
    quote:
      "His attention to detail and deep understanding of Webflow made the entire process seamless.",
    name: "Octavian, design collaborator",
  },
];
export const BOOKING_URL = "https://cal.com/ariyibi-tomiwa/15min";
export const SOCIALS = [
  {
    label: "LinkedIn",
    handle: "ariyibi-tomiwa",
    href: "https://www.linkedin.com/in/ariyibi-tomiwa/",
  },
  {
    label: "Contra",
    handle: "ariyibi_tomiwa",
    href: "https://contra.com/ariyibi_tomiwa/work",
  },
  { label: "X", handle: "@tommy_is_bae", href: "https://x.com/tommy_is_bae" },
];



export const ABOUT_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ariyibi-tomiwa/", icon: Linkedin },
  { label: "Contra", href: "https://contra.com/ariyibi_tomiwa/work", icon: ContraIcon },
  { label: "X", href: "https://x.com/tommy_is_bae", icon: XIcon },
  { label: "Mail", href: `mailto:${EMAIL}`, icon: Mail },
  { label: "Book a call", href: BOOKING_URL, icon: CalendarDays },
];

export const TABS = ["Work", "About", "Contact"] as const;
export type Tab = (typeof TABS)[number];

export const PROJECTS = [
  {
    id: 9,
    title: "BragBook",
    caseStudy: "bragbook",
    description: "Marketing Site & Web App for an AI Career Tracker",
    coverUrl: "/projects/bragbook.jpg",
    coverVideo: "/projects/bragbook-cover.mp4",
    liveUrl: "https://bragbook.io/",
  },
  {
    id: 0,
    title: "Riverlight",
    caseStudy: "riverlight",
    description: "Brand System & Website for an Operator-Led Investment Firm",
    coverUrl: "/projects/riverlight.jpg",
    liveUrl: "https://www.riverlight.co/",
  },
  {
    id: 1,
    title: "Climb",
    caseStudy: "climb",
    description: "Design System & Web Platform for an AI Consultancy",
    coverUrl: "/projects/climb.jpg",
    liveUrl: "https://climb.ai/",
  },
  {
    id: 8,
    title: "Unmind",
    caseStudy: "unmind",
    description: "Enterprise Design System & 50+ Page Web Platform",
    coverUrl: "/projects/unmind.avif",
    liveUrl: "https://unmind.com/",
  },
  {
    id: 2,
    title: "Intryc AI",
    caseStudy: "intryc",
    description: "Brand & Product Launch Site for an AI QA Platform",
    coverUrl: "/projects/intryc.jpg",
    liveUrl: "https://www.intryc.com/",
  },
  {
    id: 3,
    title: "Tandem",
    caseStudy: "tandem",
    description: "CMS-Driven Property Platform for a Multifamily Real-Estate Firm",
    coverUrl: "/projects/tandem.jpg",
    liveUrl: "https://www.thetandemco.com/",
  },
  {
    id: 4,
    title: "TRACKSIDE",
    caseStudy: "trackside",
    description: "Live Events Platform & Booking Flow for Motorsport Hospitality",
    coverUrl: "/projects/trackside.jpg",
    liveUrl: "https://trackside.vip/",
  },
  {
    id: 5,
    title: "Mono AI",
    caseStudy: "mono-ai",
    description: "Product Launch Concept for an AI Productivity Tool",
    coverUrl: "/projects/mono-ai.jpg",
    liveUrl: "https://mono-ai-e3cdb7.webflow.io/",
  },
  {
    id: 6,
    title: "Cameron Gawley",
    caseStudy: "cameron-gawley",
    description: "Content Hub & Lead-Gen System for a DTC Growth Operator",
    coverUrl: "/projects/cameron-gawley.jpg",
    liveUrl: "https://www.camerongawley.com/",
  },
  {
    id: 7,
    title: "Haven Oaks",
    caseStudy: "haven-oaks",
    description: "Accessible Care Services Site, Designed & Shipped in One Week",
    coverUrl: "/projects/haven-oaks.jpg",
    liveUrl: "https://www.havenoakscareservices.com/",
  },
];
