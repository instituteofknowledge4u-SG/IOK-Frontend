import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle2, ArrowUpRight, Sparkles } from "lucide-react";
import { FEATURED_PROGRAMS } from "../../data/coursesData";

gsap.registerPlugin(ScrollTrigger);

const FeaturedTiltCard = ({ program, onSelect }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rX = gsap.quickTo(el, "rotateX", { duration: 0.45, ease: "power3.out" });
    const rY = gsap.quickTo(el, "rotateY", { duration: 0.45, ease: "power3.out" });

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      rY(((e.clientX - rect.left) / rect.width - 0.5) * 12);
      rX(-((e.clientY - rect.top) / rect.height - 0.5) * 12);
    };
    const onLeave = () => {
      rX(0);
      rY(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div className="fp-card scene-3d h-full">
      <article
        ref={cardRef}
        className={`preserve-3d group relative h-full rounded-[2rem] border border-border/80 bg-card bg-gradient-to-br ${program.accent} p-7 sm:p-8 flex flex-col justify-between shadow-lg hover:border-primary/50 transition-colors will-change-transform`}
      >
        <div style={{ transform: "translateZ(26px)" }}>
          {/* Top Badge + Price Tag */}
          <div className="flex items-start justify-between gap-4 mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-background/80 backdrop-blur-md border border-border/80 font-mono-meta text-[11px] font-semibold uppercase tracking-wider text-primary">
              <Sparkles size={12} aria-hidden="true" />
              {program.badge}
            </span>

            <div className="text-right shrink-0">
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-foreground leading-none">
                {program.price}
              </p>
              <p className="font-mono-meta text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
                {program.priceUnit}
              </p>
            </div>
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-extrabold text-foreground tracking-tight mb-3">
            {program.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6">
            {program.summary}
          </p>

          <ul className="space-y-2.5 mb-8">
            {program.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-foreground/85"
              >
                <CheckCircle2
                  size={16}
                  className="text-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          style={{ transform: "translateZ(20px)" }}
          className="pt-5 border-t border-border/60 flex items-center justify-between gap-4"
        >
          <span className="font-mono-meta text-[11px] text-muted-foreground">
            {program.trainerNote}
          </span>
          <button
            type="button"
            onClick={() => onSelect(program)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground font-display font-bold text-xs uppercase tracking-wider shadow-md shadow-primary/25 hover:brightness-110 transition-all shrink-0"
          >
            Enroll Info <ArrowUpRight size={14} />
          </button>
        </div>
      </article>
    </div>
  );
};

export const FeaturedPrograms = ({ onSelectCourse }) => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".fp-card",
          { opacity: 0, y: 42 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-programs-heading"
      className="py-12 md:py-16 px-6 max-w-7xl mx-auto"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
            01 · Signature Programs
          </span>
          <h2
            id="featured-programs-heading"
            className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground mt-2"
          >
            Spotlight Career & Vocational Courses
          </h2>
        </div>
        <p className="text-sm text-muted-foreground max-w-md">
          High-demand programs with transparent fees, dedicated industry trainers,
          and rapid practical outcomes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {FEATURED_PROGRAMS.map((program) => (
          <FeaturedTiltCard
            key={program.id}
            program={program}
            onSelect={onSelectCourse}
          />
        ))}
      </div>
    </section>
  );
};