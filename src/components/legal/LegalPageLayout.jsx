import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Shield,
  FileText,
  Printer,
  Calendar,
  MapPin,
  Mail,
  Phone,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

import { SEOHead } from "../landing/SEOHead";
import { LandingNavbar } from "../landing/LandingNavbar";
import { GrandFooter } from "../landing/GrandFooter";

gsap.registerPlugin(ScrollTrigger);

export const LegalPageLayout = ({
  pageType, // "privacy" | "terms"
  seoTitle,
  seoDescription,
  canonicalUrl,
  badge,
  title,
  accentWord,
  subtitle,
  lastUpdated,
  highlights = [],
  sections = [],
}) => {
  const progressBarRef = useRef(null);
  const pageRef = useRef(null);
  const lenisRef = useRef(null);
  const [activeId, setActiveId] = useState(sections[0]?.id || "");

  const schemaData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: seoTitle,
    url: canonicalUrl,
    description: seoDescription,
    dateModified: lastUpdated,
    publisher: {
      "@type": "EducationalOrganization",
      name: "Institute of Knowledge",
      url: "https://instituteofknowledge.in",
    },
  };

  useEffect(() => {
    window.scrollTo(0, 0);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafCallback;

    if (!prefersReduced) {
      const lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      rafCallback = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        gsap.fromTo(
          ".legal-hero-item",
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.08,
            ease: "power3.out",
          }
        );

        gsap.utils.toArray(".legal-section").forEach((sec) => {
          gsap.fromTo(
            sec,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: "power3.out",
              scrollTrigger: {
                trigger: sec,
                start: "top 86%",
                once: true,
              },
            }
          );
        });
      }

      // ScrollSpy for active Table of Contents item
      sections.forEach((sec) => {
        const el = document.getElementById(sec.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 30%",
          end: "bottom 30%",
          onEnter: () => setActiveId(sec.id),
          onEnterBack: () => setActiveId(sec.id),
        });
      });

      // Top scroll progress bar
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.2,
          },
        });
      }
    }, pageRef);

    return () => {
      ctx.revert();
      if (lenisRef.current) {
        gsap.ticker.remove(rafCallback);
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, [sections]);

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -110 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setActiveId(id);
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary"
    >
      <SEOHead title={seoTitle} description={seoDescription} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      {/* Continuous Scroll Progress Bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary via-primary/80 to-primary origin-left scale-x-0 z-[60] pointer-events-none print:hidden"
      />

      <div className="print:hidden">
        <LandingNavbar />
      </div>

      <main className="relative pt-32 pb-24 px-6 bg-architectural-grid overflow-hidden">
        {/* Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[42rem] h-[18rem] rounded-full bg-primary/15 blur-[120px] print:hidden"
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Top Document Switcher & Print Button */}
          <div className="legal-hero-item flex flex-wrap items-center justify-between gap-4 mb-10 print:hidden">
            <div
              role="navigation"
              aria-label="Legal documents"
              className="inline-flex items-center p-1 rounded-full bg-card/90 border border-border/80 shadow-sm"
            >
              <Link
                to="/privacy-policy"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-display font-bold uppercase tracking-wider transition-all ${
                  pageType === "privacy"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Shield size={14} aria-hidden="true" />
                Privacy Policy
              </Link>
              <Link
                to="/terms-of-service"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-display font-bold uppercase tracking-wider transition-all ${
                  pageType === "terms"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileText size={14} aria-hidden="true" />
                Terms of Service
              </Link>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border hover:border-primary/50 text-xs font-semibold text-foreground transition-colors"
            >
              <Printer size={14} className="text-primary" aria-hidden="true" />
              Print / Save PDF
            </button>
          </div>

          {/* Editorial Hero Header */}
          <header className="max-w-3xl mb-14 space-y-5">
            <div className="legal-hero-item inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 font-mono-meta text-[11px] uppercase tracking-widest text-primary">
              <span>{badge}</span>
            </div>

            <h1 className="legal-hero-item font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.06]">
              {title}{" "}
              <span className="font-serif-accent italic font-semibold text-primary">
                {accentWord}
              </span>
            </h1>

            <p className="legal-hero-item text-sm sm:text-base text-muted-foreground leading-relaxed">
              {subtitle}
            </p>

            <div className="legal-hero-item flex flex-wrap items-center gap-4 pt-1 text-xs font-mono-meta text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border/80">
                <Calendar size={13} className="text-primary" aria-hidden="true" />
                Last Updated: {lastUpdated}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border/80">
                <MapPin size={13} className="text-primary" aria-hidden="true" />
                Jurisdiction: Kolkata, West Bengal, India
              </span>
            </div>
          </header>

          {/* At-a-Glance Summary Cards */}
          {highlights.length > 0 && (
            <section
              aria-label="Key highlights"
              className="legal-hero-item grid grid-cols-1 sm:grid-cols-3 gap-5 mb-14"
            >
              {highlights.map((item, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-card/85 backdrop-blur-md border border-border/80 shadow-sm"
                >
                  <div className="flex items-center gap-2 text-primary font-mono-meta text-[11px] uppercase tracking-widest mb-2">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>Key Point 0{idx + 1}</span>
                  </div>
                  <h2 className="font-display font-bold text-base text-foreground mb-1.5">
                    {item.title}
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* 2-Column Content Grid: Sticky TOC + Legal Sections */}
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            {/* Sticky Left Table of Contents */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28 print:hidden">
              <nav
                aria-label="Table of contents"
                className="rounded-[2rem] bg-card/90 backdrop-blur-xl border border-border/80 p-6 shadow-lg"
              >
                <p className="font-mono-meta text-[11px] uppercase tracking-widest text-primary mb-4">
                  On This Page
                </p>
                <ol className="space-y-1.5">
                  {sections.map((sec, idx) => {
                    const isActive = activeId === sec.id;
                    return (
                      <li key={sec.id}>
                        <button
                          type="button"
                          onClick={() => scrollToSection(sec.id)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm transition-all flex items-center justify-between gap-2 ${
                            isActive
                              ? "bg-primary/12 text-primary font-semibold"
                              : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                          }`}
                        >
                          <span className="truncate">
                            <span className="font-mono-meta text-[11px] opacity-65 mr-2">
                              {String(idx + 1).padStart(2, "0")}.
                            </span>
                            {sec.title}
                          </span>
                          <ChevronRight
                            size={14}
                            aria-hidden="true"
                            className={`shrink-0 transition-transform ${
                              isActive ? "translate-x-0.5 opacity-100" : "opacity-0"
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ol>

                {/* Direct Legal / Grievance Contact Box */}
                <div className="mt-6 pt-5 border-t border-border/70 space-y-2.5 text-xs text-muted-foreground">
                  <p className="font-display font-bold text-foreground">
                    Questions or Data Requests?
                  </p>
                  <a
                    href="mailto:instituteofknowledge4u@gmail.com"
                    className="flex items-center gap-2 hover:text-primary transition-colors break-all"
                  >
                    <Mail size={14} className="text-primary shrink-0" />
                    instituteofknowledge4u@gmail.com
                  </a>
                  <a
                    href="tel:+917278957733"
                    className="flex items-center gap-2 hover:text-primary transition-colors"
                  >
                    <Phone size={14} className="text-primary shrink-0" />
                    +91 7278957733
                  </a>
                </div>
              </nav>
            </aside>

            {/* Right Main Legal Document */}
            <article className="lg:col-span-8 space-y-6">
              {sections.map((sec, idx) => (
                <section
                  key={sec.id}
                  id={sec.id}
                  className="legal-section scroll-mt-28 rounded-[2rem] bg-card/90 backdrop-blur-sm border border-border/80 p-7 sm:p-10 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary font-mono-meta text-xs font-semibold">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                      {sec.title}
                    </h2>
                  </div>

                  <div className="space-y-4 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
                    {sec.paragraphs?.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}

                    {sec.bullets && (
                      <ul className="space-y-2.5 pt-1">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2"
                            />
                            <span>
                              {b.label && (
                                <strong className="text-foreground">
                                  {b.label}:{" "}
                                </strong>
                              )}
                              {b.text}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {sec.note && (
                      <div className="mt-4 p-4 rounded-2xl bg-primary/[0.06] border border-primary/20 text-xs sm:text-sm text-foreground/85">
                        {sec.note}
                      </div>
                    )}
                  </div>
                </section>
              ))}
            </article>
          </div>
        </div>
      </main>

      <div className="print:hidden">
        <GrandFooter />
      </div>
    </div>
  );
};