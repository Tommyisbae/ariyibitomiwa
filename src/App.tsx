import { ArrowUpRight, CalendarDays, Check, Copy, Linkedin, Mail, X } from "lucide-react";
import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import Picture from "./Picture";

const CaseStudyRoute = lazy(() => import("./CaseStudyPage"));
const Controls = lazy(() => import("./Controls"));
import CoverVideo from "./CoverVideo";

const EMAIL = "tomiwa@ariyibitomiwa.com";
const TESTIMONIALS = [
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
const BOOKING_URL = "https://cal.com/ariyibi-tomiwa/15min";
const SOCIALS = [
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

const L =
  "font-medium text-fg underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current";
const B = "font-medium text-fg";

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" />
    </svg>
  );
}

function ContraIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0.6 48.6 35.1 35.1" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 13.108906,54.659 C 11.42086,57.233245 9.2111482,59.435236 6.6246707,61.115545 4.798162,62.364352 2.7958233,63.379936 0.66145902,64.114871 v 0.589263 H 16.711083 V 48.646201 h -0.564886 c -0.739314,2.151752 -1.767889,4.172117 -3.037933,6.012799 z m 6.517106,-6.012799 v 16.126828 h 16.051522 v -0.589262 c -2.133722,-0.73479 -4.134761,-1.750505 -5.96327,-2.999311 -2.583879,-1.68031 -4.795547,-3.8823 -6.48349,-6.456546 -1.28362,-1.859993 -2.320558,-3.903552 -3.061916,-6.081709 z M 35.677534,67.534694 H 19.626012 v 16.126987 h 0.542846 c 0.741358,-2.177658 1.777566,-4.221757 3.061916,-6.081794 1.687943,-2.574246 3.900195,-4.77628 6.48349,-6.456487 1.828509,-1.249464 3.829548,-2.264507 5.96327,-2.999297 z M 16.711667,83.661681 V 67.60359 H 0.66210306 v 0.589408 c 2.13372024,0.73479 4.13670114,1.750417 5.96320984,2.999297 2.5858353,1.680208 4.7955471,3.882972 6.4842351,6.456487 1.270059,1.84077 2.297919,3.860493 3.037963,6.012169 h 0.564886 z"
      />
    </svg>
  );
}

const ABOUT_LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ariyibi-tomiwa/", icon: Linkedin },
  { label: "Contra", href: "https://contra.com/ariyibi_tomiwa/work", icon: ContraIcon },
  { label: "X", href: "https://x.com/tommy_is_bae", icon: XIcon },
  { label: "Mail", href: `mailto:${EMAIL}`, icon: Mail },
  { label: "Book a call", href: BOOKING_URL, icon: CalendarDays },
];

const PROJECTS = [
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

export default function App() {
  const match = window.location.pathname.match(/^\/work\/([^/]+)\/?$/);
  if (match) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-bg" />}>
        <CaseStudyRoute slug={match[1]} />
      </Suspense>
    );
  }
  return <Home />;
}

function Home() {
  const [activeTab, setActiveTab] = useState("Work");
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const firstRender = useRef(true);
  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [activeTab]);

  const handleTabChange = (tab: string) => setActiveTab(tab);

  return (
    <div className="min-h-screen bg-bg relative">
      <Suspense fallback={null}><Controls /></Suspense>
      {/* Fixed Webflow Partner Badge */}
      <a
        href="https://experts.webflow.com/profile/ariyibi-tomiwa"
        target="_blank"
        rel="noreferrer"
        className="fixed right-3 bottom-3 md:right-5 md:bottom-5 z-50 group opacity-90 hover:opacity-100 transition-opacity"
      >
        <img
          src="/certified_partner_badge_white.avif"
          alt="Certified Webflow Partner Badge"
          className="h-[26px] md:h-[28px] w-auto drop-shadow-sm group-hover:-translate-y-1 transition-transform duration-300 transform-gpu"
        />
      </a>

      <main className="max-w-[620px] mx-auto px-6 py-16 md:py-24">
        {/* Profile Header */}
        <section className="flex flex-col items-center text-center mb-12 relative z-10">
          <div
            className="w-[88px] h-[88px] rounded-[20px] sm:rounded-[26px] overflow-hidden mb-4 border-[4px] border-transparent hover:border-[#AAB9FF] cursor-pointer transition-colors duration-200"
            onClick={() => setIsLightboxOpen(true)}
          >
            <img
              src="/img/avatar-176.webp"
              alt="Ariyibi Tomiwa"
              width={88}
              height={88}
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-[22px] font-medium tracking-[-0.02em] mb-1.5">Ariyibi Tomiwa</h1>
          <div className="flex items-center text-[14px] text-muted">
            <span className="text-balance">Design Engineer • AI Interfaces, Web Apps & Launch Sites</span>
          </div>
        </section>

        {/* Navigation Wrapper */}
        <section className="flex justify-center mb-16">
          <div className="inline-flex bg-surface p-1 rounded-[12px] sm:rounded-[16px]">
            {["Work", "About", "Contact"].map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`px-6 sm:px-8 py-2.5 rounded-[8px] sm:rounded-[12px] text-[14px] transition-colors ${
                  activeTab === tab
                    ? "bg-bg text-fg font-medium shadow-sm"
                    : "text-muted font-normal hover:text-fg"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </section>

        {/* Main Content Area */}
        <div className="space-y-16">
          <section
            hidden={activeTab !== "Work"}
            className="space-y-16">
              {PROJECTS.map((project, index) => (
                <a
                  href={`/work/${project.caseStudy}`}
                  key={project.id}
                  className="group cursor-pointer block"
                >
                  <div className="relative mb-4 overflow-hidden rounded-none sm:rounded-[24px] bg-surface -mx-6 sm:mx-0">
                    {"coverVideo" in project && project.coverVideo ? (
                      <CoverVideo
                        src={project.coverVideo}
                        poster={project.coverUrl.replace(/^\/projects\/(.+)\.\w+$/, "/img/projects/$1-1240.webp")}
                        label={`${project.title} product walkthrough`}
                        className="w-full h-auto aspect-[16/10] block object-cover rounded-none sm:rounded-[24px] transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <Picture
                        src={project.coverUrl}
                        alt={project.title}
                        width={1600}
                        height={1000}
                        loading={index < 2 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : "auto"}
                        className="w-full h-auto aspect-[16/10] block object-cover rounded-none sm:rounded-[24px] transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                    <h2 className="text-[16px] font-medium tracking-tight text-fg">
                      {project.title}
                    </h2>

                  </div>
                  <p className="text-[14px] text-body">
                    {project.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line-2 px-3 py-2 text-[13px] font-medium group-hover:bg-surface">Read case study <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
                </a>
              ))}
          </section>

          <section
            hidden={activeTab !== "About"}
            className="space-y-12 text-[15px] text-body leading-relaxed">
              <div className="space-y-5 leading-[1.75]">
                <p>I’m a design engineer based in Lagos, Nigeria.</p>
                <p>
                  I love designing and building websites that feel considered
                  from the first scroll to the last line of code. I care about
                  the details most people never notice: clean structure, a CMS a
                  team can actually run, and motion that earns its place.
                </p>
                <p>
                  Recently, I built <a href="/work/riverlight" className={L}>Riverlight</a>, a
                  brand system and website for a firm that backs service
                  businesses, and <a href="/work/unmind" className={L}>Unmind</a>, an
                  enterprise design system and 50+ page web platform.
                </p>
                <p>
                  Previously, I worked at <b className={B}>AssetIntel</b>,{" "}
                  <b className={B}>Murals.ng</b> and <b className={B}>Brandsmits</b>,
                  and partnered with 15+ startups through{" "}
                  <a href="https://contra.com/ariyibi_tomiwa/work" target="_blank" rel="noreferrer" className={L}>Contra</a>, including
                  YC-backed <a href="/work/intryc" className={L}>Intryc</a> and AI consultancy{" "}
                  <a href="/work/climb" className={L}>Climb</a>. My work spans brand systems,
                  launch sites and CMS-driven web platforms.
                </p>
                <p>
                  I’m currently open to full-time design engineering roles and
                  select freelance work, ideally with AI and SaaS teams who hold a
                  high bar for craft and product quality.
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {ABOUT_LINKS.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="inline-flex items-center gap-2 rounded-full bg-surface px-3.5 py-2 text-[13px] font-medium text-fg transition-colors hover:bg-surface-2"
                    >
                      <l.icon className="size-3.5 text-muted" aria-hidden="true" />
                      {l.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-[12px] font-medium text-subtle uppercase tracking-wider mb-2">
                  Skills
                </h3>
                <div className="space-y-2">
                  {[
                    { area: "Webflow", items: "Client-First, CMS, components" },
                    { area: "Framer", items: "Sites, CMS, interactions" },
                    {
                      area: "Design",
                      items: "Figma, brand systems, design systems",
                    },
                    { area: "Motion", items: "Webflow Interactions, GSAP" },
                    {
                      area: "Integrations",
                      items: "Wized, Memberstack, Xano, Shopify",
                    },
                  ].map((skill) => (
                    <div
                      key={skill.area}
                      className="flex items-baseline justify-between gap-3"
                    >
                      <p className="text-[15px] text-fg">{skill.area}</p>
                      <span className="text-[13px] text-subtle text-right">
                        {skill.items}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-[12px] font-medium text-subtle uppercase tracking-wider mb-2">
                  Experience
                </h3>
                <div className="space-y-2">
                  {[
                    {
                      role: "Web Designer & Webflow Developer",
                      org: "Freelance",
                      dates: "2026 – Now",
                    },
                    {
                      role: "Webflow Engineer",
                      org: "AssetIntel",
                      dates: "2026",
                    },
                    { role: "Web Designer", org: "Brandsmits", dates: "2025" },
                    {
                      role: "Design Engineer",
                      org: "Murals.ng",
                      dates: "2023 – 2025",
                    },
                    {
                      role: "Webflow Developer",
                      org: "Unmind",
                      dates: "Before 2023",
                    },
                    {
                      role: "Webflow Intern",
                      org: "Tradespace",
                      dates: "2019",
                    },
                  ].map((job) => (
                    <div
                      key={job.org}
                      className="flex items-baseline justify-between gap-3"
                    >
                      <p className="text-[15px] text-fg">
                        {job.role}{" "}
                        <span className="text-muted">· {job.org}</span>
                      </p>
                      <span className="text-[13px] text-subtle shrink-0">
                        {job.dates}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-[12px] font-medium text-subtle uppercase tracking-wider mb-2">
                  Kind words
                </h3>
                <div className="space-y-6">
                  {TESTIMONIALS.map((t) => (
                    <div key={t.name}>
                      <p className="text-[15px] text-fg">"{t.quote}"</p>
                      <span className="text-[13px] text-subtle">
                        {t.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
          </section>

          <section
            hidden={activeTab !== "Contact"}
            className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <h3 className="text-[12px] font-medium text-subtle uppercase tracking-wider mb-6">
                Contact
              </h3>
              <p className="text-[15px] text-body leading-relaxed mb-8 max-w-[46ch]">
                Have a project in mind? Book a quick intro call, or send a
                short note about what you're building and when you need it
                live.
              </p>

              <ul className="border-t border-line mb-12">
                <li className="border-b border-line">
                  <a
                    href={BOOKING_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-4 py-4 group"
                  >
                    <span className="text-[15px] font-medium">Book a call</span>
                    <span className="flex items-center gap-2 text-[14px] text-muted group-hover:text-fg transition-colors">
                      15 min on Cal.com
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </a>
                </li>
                <li className="border-b border-line flex items-center justify-between gap-4 py-4">
                  <span className="text-[15px] font-medium">Email</span>
                  <span className="flex items-center gap-3 text-[14px] text-muted min-w-0">
                    <a
                      href={`mailto:${EMAIL}`}
                      className="hover:text-fg transition-colors truncate"
                    >
                      {EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      aria-label={copied ? "Email copied" : "Copy email"}
                      title={copied ? "Copied" : "Copy email"}
                      className="shrink-0 hover:text-fg transition-colors"
                    >
                      {copied ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </span>
                </li>
              </ul>

              <h3 className="text-[12px] font-medium text-subtle uppercase tracking-wider mb-2">
                Elsewhere
              </h3>
              <ul className="border-t border-line">
                {SOCIALS.map((s) => (
                  <li key={s.label} className="border-b border-line">
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between py-4 group"
                    >
                      <span className="text-[15px] font-medium">{s.label}</span>
                      <span className="flex items-center gap-2 text-[14px] text-muted group-hover:text-fg transition-colors">
                        {s.handle}
                        <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
          </section>

          {/* Dynamic CTA Section */}
          <section className="grid sm:grid-cols-2 gap-6 pt-16">
            {(activeTab === "Work" || activeTab === "About") && (
              <button
                type="button"
                onClick={() => handleTabChange("Contact")}
                className="bg-surface rounded-[16px] sm:rounded-[24px] p-6 sm:p-8 relative min-h-[200px] flex flex-col group cursor-pointer hover:bg-surface-2 transition-colors text-left w-full"
              >
                <span className="text-[14px] text-muted mb-2 font-normal">
                  Get in touch
                </span>
                <h3 className="text-[18px] font-medium tracking-tight">Book a call or email</h3>
                <div className="absolute bottom-6 right-6">
                  <ArrowUpRight className="w-8 h-8 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </button>
            )}

            {(activeTab === "Work" || activeTab === "Contact") && (
              <button
                type="button"
                onClick={() => handleTabChange("About")}
                className="bg-surface rounded-[16px] sm:rounded-[24px] p-6 sm:p-8 relative min-h-[200px] flex flex-col group cursor-pointer hover:bg-surface-2 transition-colors text-left w-full"
              >
                <span className="text-[14px] text-muted mb-2 font-normal">
                  My Story
                </span>
                <h3 className="text-[18px] font-medium tracking-tight">Read about me</h3>
                <div className="absolute bottom-6 right-6">
                  <ArrowUpRight className="w-8 h-8 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </button>
            )}

            {(activeTab === "About" || activeTab === "Contact") && (
              <button
                type="button"
                onClick={() => handleTabChange("Work")}
                className="bg-surface rounded-[16px] sm:rounded-[24px] p-6 sm:p-8 relative min-h-[200px] flex flex-col group cursor-pointer hover:bg-surface-2 transition-colors text-left w-full"
              >
                <span className="text-[14px] text-muted mb-2 font-normal">
                  Portfolio
                </span>
                <h3 className="text-[18px] font-medium tracking-tight">View my work</h3>
                <div className="absolute bottom-6 right-6">
                  <ArrowUpRight className="w-8 h-8 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </button>
            )}
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-line flex flex-col sm:flex-row justify-between items-center text-sm text-muted relative z-10">
          <p>Ariyibi Tomiwa &copy; 2026</p>
          <div className="flex items-center gap-5 mt-2 sm:mt-0">
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-fg transition-colors"
            >
              Book a call
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="hover:text-fg transition-colors"
            >
              {EMAIL}
            </a>
          </div>
        </footer>
      </main>

      {/* Lightbox Overlay */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#161616] flex items-center justify-center p-6 animate-in fade-in duration-200"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute -top-20 left-1/2 -translate-x-1/2">
              <button
                onClick={() => setIsLightboxOpen(false)}
                className="w-12 h-12 bg-bg rounded-full flex items-center justify-center text-fg hover:scale-105 transition-transform"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="w-full aspect-square rounded-full overflow-hidden">
              <img
                src="/img/avatar-344.webp"
                alt="Ariyibi Tomiwa Enlarge"
                loading="lazy"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
