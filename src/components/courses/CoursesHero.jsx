import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { Award, ShieldCheck, Briefcase, Sparkles } from "lucide-react";

const CREDENTIALS = [
  { icon: ShieldCheck, text: "Govt. Regd. · ISO 9001:2015 Certified" },
  { icon: Award, text: "IAF Accredited Certification" },
  { icon: Briefcase, text: "Valid for Govt. & Private Sector Jobs" },
];

export const CoursesHero = () => {
  const heroRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
        tl.fromTo(
          ".ch-badge",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.65 }
        )
          .fromTo(
            ".ch-word",
            { yPercent: 115, rotateX: -24, opacity: 0 },
            { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.95, stagger: 0.07 },
            "-=0.35"
          )
          .fromTo(
            ".ch-sub",
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.75, stagger: 0.08 },
            "-=0.5"
          );
      });
    }, heroRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={heroRef}
      aria-labelledby="courses-hero-heading"
      className="relative pt-32 pb-16 md:pt-40 md:pb-20 px-6 overflow-hidden bg-architectural-grid"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[44rem] h-[20rem] rounded-full bg-primary/15 blur-[120px]"
      />

      <div className="relative z-10 max-w-6xl mx-auto text-center space-y-6">
        <div className="ch-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card/90 backdrop-blur-md border border-border/80 shadow-sm">
          <Sparkles size={14} className="text-primary" aria-hidden="true" />
          <span className="font-mono-meta text-[11px] uppercase tracking-widest text-foreground/80">
            Admissions Open · 100% Job-Ready Career Courses
          </span>
        </div>

        <h1
          id="courses-hero-heading"
          className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.06] text-foreground scene-3d"
        >
          <span className="block overflow-hidden pb-1">
            <span className="ch-word inline-block">Build</span>{" "}
            <span className="ch-word inline-block">Your</span>{" "}
            <span className="ch-word inline-block">Future</span>{" "}
            <span className="ch-word inline-block">With</span>
          </span>
          <span className="block overflow-hidden pb-1">
            <span className="ch-word inline-block font-serif-accent italic font-semibold text-primary">
              Skills,
            </span>{" "}
            <span className="ch-word inline-block">Not</span>{" "}
            <span className="ch-word inline-block">Just</span>{" "}
            <span className="ch-word inline-block">Degrees.</span>
          </span>
        </h1>

        <p className="ch-sub max-w-2xl mx-auto text-base sm:text-lg text-muted-foreground leading-relaxed">
          Explore Certificate, Diploma, and Advance Diploma programs in Computer
          IT, Creative Design, Spoken English, Ladies Tailoring, and Professional
          Cake Baking—designed for real careers and self-reliance.
        </p>

        {/* Accreditation Strip */}
        <div className="ch-sub pt-4 flex flex-wrap items-center justify-center gap-3">
          {CREDENTIALS.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/85 backdrop-blur-md border border-border/80 text-xs font-semibold text-foreground/85 shadow-sm"
            >
              <Icon size={15} className="text-primary shrink-0" aria-hidden="true" />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};