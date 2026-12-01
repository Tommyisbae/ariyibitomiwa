import { ArrowUpRight, Check, Copy } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLinkInterception, usePath, useScrollOnRouteChange } from "./router";
import Picture from "./Picture";

const CaseStudyRoute = lazy(() => import("./CaseStudyPage"));
import Tabs, { panelId, tabId } from "./Tabs";
import Lightbox from "./Lightbox";
const Controls = lazy(() => import("./Controls"));
import CoverVideo from "./CoverVideo";
import {
  ABOUT_LINKS,
  BOOKING_URL,
  EMAIL,
  PROJECTS,
  SOCIALS,
  TABS,
  TESTIMONIALS,
  type Tab,
} from "./content";

const L =
  "font-medium text-fg underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current";
const B = "font-medium text-fg";


const DEFAULT_TITLE = document.title;
const DEFAULT_DESCRIPTION =
  document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
// Kept between visits so Back from a case study returns to the same tab.
let rememberedTab: Tab = "Work";

export default function App() {
  const path = usePath();
  useLinkInterception();
  useScrollOnRouteChange(path);

  // Fetch the case study code in the background so opening one is instant.
  useEffect(() => {
    const load = () => void import("./CaseStudyPage");
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(load);
    else window.setTimeout(load, 1500);
  }, []);

  const match = path.match(/^\/work\/([^/]+)\/?$/);
  if (match) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-bg" />}>
        <CaseStudyRoute key={match[1]} slug={match[1]} />
      </Suspense>
    );
  }
  return <Home />;
}

function Home() {
  const [activeTab, setActiveTab] = useState<Tab>(rememberedTab);
  useEffect(() => {
    rememberedTab = activeTab;
  }, [activeTab]);
  useEffect(() => {
    document.title = DEFAULT_TITLE;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", DEFAULT_DESCRIPTION);
  }, []);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const closeLightbox = useCallback(() => setIsLightboxOpen(false), []);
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

  const handleTabChange = (tab: Tab) => setActiveTab(tab);

  return (
    <div className="min-h-screen bg-bg relative">
      <Suspense fallback={null}><Controls /></Suspense>
      {/* Fixed Webflow Partner Badge */}
      <a
        href="https://experts.webflow.com/profile/ariyibi-tomiwa"
        target="_blank"
        rel="noreferrer"
        className="hidden md:block fixed right-5 bottom-5 z-50 group opacity-90 hover:opacity-100 transition-opacity"
      >
        <img
          src="/certified_partner_badge_white.avif"
          alt="Certified Webflow Partner Badge"
          width={480}
          height={97}
          className="h-[26px] md:h-[28px] w-auto drop-shadow-sm group-hover:-translate-y-1 transition-transform duration-300 transform-gpu"
        />
      </a>

      <main className="max-w-[620px] mx-auto px-6 py-16 md:py-24">
        {/* Profile Header */}
        <section className="flex flex-col items-center text-center mb-12 relative z-10">
          <button
            type="button"
            aria-label="Enlarge photo of Ariyibi Tomiwa"
            className="w-[88px] h-[88px] rounded-[20px] sm:rounded-[26px] overflow-hidden mb-4 border-[4px] border-transparent hover:border-[#AAB9FF] focus-visible:border-[#AAB9FF] outline-none cursor-pointer transition-colors duration-200 active:scale-[0.97] transition-transform"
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
          </button>
          <h1 className="text-[22px] font-medium tracking-[-0.02em] mb-1.5">Ariyibi Tomiwa</h1>
          <div className="flex items-center text-[14px] text-muted">
            <span className="text-balance">Design Engineer • AI Interfaces, Web Apps & Launch Sites</span>
          </div>
        </section>

        {/* Navigation Wrapper */}
        <section className="flex justify-center mb-16">
          <Tabs
            tabs={TABS}
            value={activeTab}
            onChange={handleTabChange}
            idPrefix="home"
            label="Portfolio sections"
          />
        </section>

        {/* Main Content Area */}
        <div className="space-y-16">
          <section
            hidden={activeTab !== "Work"}
            role="tabpanel"
            id={panelId("home", "Work")}
            aria-labelledby={tabId("home", "Work")}
            tabIndex={0}
            className="ui-tabpanel space-y-16">
              {PROJECTS.map((project, index) => (
                <a
                  href={`/work/${project.caseStudy}`}
                  key={project.id}
                  className="group cursor-pointer block"
                >
                  <div className="relative mb-4 overflow-hidden rounded-none sm:rounded-[24px] bg-surface -mx-6 sm:mx-0">
                    <div className="relative">
                    <Picture
                      src={project.coverUrl}
                      alt={project.title}
                      width={1600}
                      height={1000}
                      loading={index < 2 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      className="w-full h-auto aspect-[16/10] block object-cover rounded-none sm:rounded-[24px] transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                      {"coverVideo" in project && project.coverVideo && (
                        <CoverVideo
                          src={project.coverVideo}
                          label={`${project.title} product walkthrough`}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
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
            role="tabpanel"
            id={panelId("home", "About")}
            aria-labelledby={tabId("home", "About")}
            tabIndex={0}
            className="ui-tabpanel space-y-12 text-[15px] text-body leading-relaxed">
              <div className="space-y-5 leading-[1.75]">
                <p>I’m a design engineer based in Lagos, Nigeria.</p>
                <p>
                  I design in Figma and build in code, so the small decisions I
                  make in a design file are still there when the product ships.
                </p>
                <p>
                  Recently, I designed and built{" "}
                  <a href="/work/bragbook" className={L}>BragBook</a>, an AI career
                  tracker, from its marketing site through to the web app. Before
                  that, I built{" "}
                  <a href="/work/unmind" className={L}>Unmind</a>’s enterprise
                  design system and their 50+ page web platform.
                </p>
                <p>
                  Previously, I worked at <b className={B}>AssetIntel</b>,{" "}
                  <b className={B}>Murals.ng</b> and <b className={B}>Brandsmits</b>,
                  and partnered with 15+ startups through{" "}
                  <a href="https://contra.com/ariyibi_tomiwa/work" target="_blank" rel="noreferrer" className={L}>Contra</a>, including
                  YC-backed <a href="/work/intryc" className={L}>Intryc</a> and AI consultancy{" "}
                  <a href="/work/climb" className={L}>Climb</a>. These days I build
                  mostly in React and Next.js, and in Webflow or Framer when a
                  marketing team needs to run the site themselves.
                </p>
                <p>
                  I’m open to full-time design engineering roles and the
                  occasional freelance project, especially with AI and SaaS teams
                  that care how their product feels.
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
                    {
                      area: "Frontend & UI",
                      items: "Next.js, React, TypeScript, Tailwind CSS",
                    },
                    {
                      area: "Motion & Craft",
                      items: "Motion (Framer Motion), GSAP, interactive UI",
                    },
                    {
                      area: "Backend & AI",
                      items: "Go, Python, PostgreSQL, Claude / OpenAI APIs, AWS",
                    },
                    {
                      area: "Design & Web",
                      items: "Figma, Design Systems, Framer, Webflow",
                    },
                  ].map((skill) => (
                    <div
                      key={skill.area}
                      className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3"
                    >
                      <p className="text-[15px] text-fg whitespace-nowrap">{skill.area}</p>
                      <span className="text-[13px] text-subtle sm:text-right">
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
                      role: "Design Engineer",
                      org: "Independent",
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
            role="tabpanel"
            id={panelId("home", "Contact")}
            aria-labelledby={tabId("home", "Contact")}
            tabIndex={0}
            className="ui-tabpanel">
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
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <p>Ariyibi Tomiwa &copy; 2026</p>
            <a
              href="https://experts.webflow.com/profile/ariyibi-tomiwa"
              target="_blank"
              rel="noreferrer"
              className="md:hidden"
            >
              <img
                src="/certified_partner_badge_white.avif"
                alt="Certified Webflow Partner Badge"
                width={480}
                height={97}
                loading="lazy"
                className="h-[24px] w-auto"
              />
            </a>
          </div>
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

      <Lightbox
        open={isLightboxOpen}
        onClose={closeLightbox}
        label="Photo of Ariyibi Tomiwa"
      >
        <div className="w-full aspect-square rounded-full overflow-hidden">
          <img
            src="/img/avatar-344.webp"
            alt="Ariyibi Tomiwa"
            loading="lazy"
            className="w-full h-full object-cover object-top"
          />
        </div>
      </Lightbox>
    </div>
  );
}
