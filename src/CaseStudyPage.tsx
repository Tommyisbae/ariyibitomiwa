import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { lazy, Suspense, useEffect } from "react";

const Controls = lazy(() => import("./Controls"));
import { CASE_STUDIES, getCaseStudy, type CaseStudy } from "./caseStudies";
import LazyVideo from "./LazyVideo";
import Picture from "./Picture";

function CaseStudyPage({ study }: { study: CaseStudy }) {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${study.title} case study | Ariyibi Tomiwa`;
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute("content", study.summary);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `https://www.ariyibitomiwa.com/work/${study.slug}`);
  }, [study]);

  const index = CASE_STUDIES.findIndex((item) => item.slug === study.slug);
  const next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];

  return (
    <div className="min-h-screen bg-bg">
      <main className="mx-auto max-w-[1080px] px-6 pb-12 pt-8 md:px-10 md:pt-12">
        <nav aria-label="Case study navigation" className="mb-16 flex items-center justify-between gap-4 text-sm md:mb-24">
          <a href="/" className="inline-flex items-center gap-2 text-body hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden="true" /> All work
          </a>
          <div className="flex items-center gap-3"><Suspense fallback={<div className="h-8 w-[96px]" />}><Controls inline /></Suspense><a href="mailto:tomiwa@ariyibitomiwa.com" className="hidden rounded-lg border border-line-2 px-4 py-2 hover:bg-surface sm:inline-block">Let’s talk</a></div>
        </nav>

        <header className="mb-10 max-w-[780px] md:mb-14">
          <h1 className="text-[clamp(1.5rem,2.6vw,2rem)] font-medium leading-[1.15] tracking-[-0.03em]">{study.title}</h1>
          <p className="mt-4 max-w-[62ch] text-[16px] leading-relaxed text-body">{study.summary}</p>
          <a href={study.liveUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-surface px-4 py-2.5 text-sm font-medium text-fg transition-colors hover:bg-surface-2">Visit live site <ArrowUpRight className="size-4" aria-hidden="true" /></a>
        </header>

        <figure className="mb-12 overflow-hidden rounded-2xl bg-surface md:rounded-3xl">
          <Picture src={study.hero} alt={`${study.title} project overview`} fetchPriority="high" sizes="(min-width: 1080px) 1000px, 100vw" className="block h-auto w-full" />
        </figure>

        <dl className="mb-16 grid grid-cols-2 gap-6 border-b border-line-2 pb-10 md:grid-cols-4">
          {study.meta.map((item) => (
            <div key={item.label}>
              <dt className="mb-2 text-[13px] text-muted">{item.label}</dt>
              <dd className="text-[15px] leading-relaxed">{item.value}</dd>
            </div>
          ))}
        </dl>

        <div className="space-y-12 md:space-y-16">
          {study.sections.map((section, sectionIndex) => (
            <div key={section.heading}>
              <section className="grid gap-4 md:grid-cols-[1fr_2fr] md:gap-12">
                <h2 className="text-[16px] font-medium tracking-tight">{section.heading}</h2>
                <div className="max-w-[65ch] space-y-4 text-[15px] leading-[1.75] text-body">
                  {section.body && <p>{section.body}</p>}
                  {section.bullets && <ul className="list-disc space-y-3 pl-5">{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
                </div>
              </section>
              {sectionIndex === study.sections.length - 1 && study.currentCapture && (
                <figure className="mt-12 md:mt-16">
                  <a href={study.currentCapture} target="_blank" rel="noreferrer" aria-label={`Open full-size ${study.title} website screenshot`} className="block overflow-hidden rounded-2xl border border-line-2">
                    <Picture src={study.currentCapture} alt={`${study.title} live website captured in November 2026`} loading="lazy" width={1265} height={712} sizes="(min-width: 1080px) 1000px, 100vw" className="block h-auto w-full" />
                  </a>
                </figure>
              )}
            </div>
          ))}
        </div>

        {study.gallery.length > 0 && (
          <section aria-label="Project imagery" className="mt-16 space-y-8 md:mt-24">
            {study.gallery.map((item, imageIndex) => (
              <figure key={item.src}>
                <div className="overflow-hidden rounded-2xl bg-surface md:rounded-3xl">
                  {item.src.endsWith(".mp4") ? (
                    <LazyVideo src={item.src} label={`${study.title} project walkthrough`} />
                  ) : (
                    <a href={item.src} target="_blank" rel="noreferrer" aria-label={`Open ${study.title} design detail ${imageIndex + 1}`}>
                      <Picture src={item.src} alt={item.caption} loading="lazy" sizes="(min-width: 1080px) 1000px, 100vw" className="block h-auto w-full" />
                    </a>
                  )}
                </div>
              </figure>
            ))}
          </section>
        )}


        <section aria-label="Continue exploring" className="mt-20 grid gap-6 sm:grid-cols-2">
          <a href="mailto:tomiwa@ariyibitomiwa.com" className="group relative flex min-h-[200px] flex-col rounded-[16px] bg-surface p-6 pb-16 transition-colors hover:bg-surface-2 sm:rounded-[24px] sm:p-8 sm:pb-16">
            <span className="mb-2 text-[14px] font-normal text-muted">Get in touch</span>
            <h2 className="text-[18px] font-medium tracking-tight">Let’s work together</h2>
            <ArrowUpRight className="absolute bottom-6 right-6 size-8 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
          </a>
          {next && (
            <a href={`/work/${next.slug}`} className="group relative flex min-h-[200px] flex-col rounded-[16px] bg-surface p-6 pb-16 transition-colors hover:bg-surface-2 sm:rounded-[24px] sm:p-8 sm:pb-16">
              <span className="mb-2 text-[14px] font-normal text-muted">Next case study</span>
              <h2 className="text-[18px] font-medium tracking-tight">{next.title}</h2>
              <ArrowUpRight className="absolute bottom-6 right-6 size-8 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
            </a>
          )}
        </section>

        <footer className="mt-8 flex flex-wrap justify-between gap-3 border-t border-line pt-6 text-xs text-muted">
          <p>Ariyibi Tomiwa &copy; {new Date().getFullYear()}</p>
          <a href="/" className="hover:text-fg">Back to all work</a>
        </footer>
      </main>
    </div>
  );
}

export default function CaseStudyRoute({ slug }: { slug: string }) {
  const study = getCaseStudy(slug);
  if (!study) {
    window.location.replace("/");
    return null;
  }
  return <CaseStudyPage study={study} />;
}
