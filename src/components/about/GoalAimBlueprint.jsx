import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Target,
  Compass,
  BookOpen,
  Cpu,
  LineChart,
  Users,
  CheckCircle2,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const STRATEGIC_OBJECTIVES = [
  {
    num: "01",
    icon: BookOpen,
    title: "Deep Conceptual Clarity",
    desc: "Move beyond rote memorization by teaching every subject from first principles so students can solve unfamiliar problems with confidence.",
  },
  {
    num: "02",
    icon: Cpu,
    title: "Practical Skill Fluency",
    desc: "Pair academic theory with hands-on projects, modern tools, and real-world workflows that translate directly into career and higher-study readiness.",
  },
  {
    num: "03",
    icon: LineChart,
    title: "Measurable Progress Tracking",
    desc: "Leverage our Learning Management System and real-time analytics to identify gaps early and personalize guidance for every learner.",
  },
  {
    num: "04",
    icon: Users,
    title: "Inclusive Community Growth",
    desc: "Maintain an encouraging, disciplined campus in Rajarhat where students of diverse backgrounds receive equal mentorship and attention.",
  },
];

const SpatialCard = ({ children, className = "" }) => {
  const cardRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rX = gsap.quickTo(el, "rotateX", { duration: 0.45, ease: "power3.out" });
    const rY = gsap.quickTo(el, "rotateY", { duration: 0.45, ease: "power3.out" });

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      rY((x / rect.width - 0.5) * 14);
      rX(-(y / rect.height - 0.5) * 14);
      if (glowRef.current) {
        glowRef.current.style.background = `radial-gradient(340px circle at ${x}px ${y}px, hsl(var(--primary) / 0.16), transparent 72%)`;
      }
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
    <div className="scene-3d h-full">
      <article
        ref={cardRef}
        className={`preserve-3d group relative h-full overflow-hidden rounded-[2.25rem] border border-border/80 bg-card/90 backdrop-blur-md shadow-xl transition-colors duration-300 hover:border-primary/50 will-change-transform ${className}`}
      >
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
        {children}
      </article>
    </div>
  );
};

export const GoalAimBlueprint = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".ga-slab",
          { opacity: 0, y: 50, rotateX: 10 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.9,
            stagger: 0.16,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 78%",
              once: true,
            },
          }
        );

        gsap.fromTo(
          ".ga-obj",
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".ga-obj-grid",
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
      id="goal-and-aim"
      ref={sectionRef}
      aria-labelledby="goal-aim-heading"
      className="py-24 md:py-32 px-6 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="max-w-3xl mb-16">
        <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
          01 · Purpose & Direction
        </span>
        <h2
          id="goal-aim-heading"
          className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mt-3"
        >
          Our Goal &{" "}
          <span className="font-serif-accent italic font-semibold text-primary">
            Guiding Aim.
          </span>
        </h2>
        <p className="text-muted-foreground mt-4 text-base sm:text-lg leading-relaxed">
          Every class, curriculum update, and digital tool we build is measured
          against how effectively it helps students grow in knowledge, skill, and
          character.
        </p>
      </div>

      {/* Primary Two-Pillar 3D Slabs: Aim & Goal */}
      <div className="grid lg:grid-cols-2 gap-8 mb-14">
        {/* OUR AIM */}
        <div className="ga-slab">
          <SpatialCard className="p-8 sm:p-11 flex flex-col justify-between">
            <div style={{ transform: "translateZ(30px)" }} className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary font-mono-meta text-xs font-semibold uppercase tracking-widest">
                  <Target size={14} aria-hidden="true" />
                  Our Aim
                </span>
                <span className="font-mono-meta text-xs text-muted-foreground">
                  DAILY MISSION
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight mb-4">
                Deliver Quality Education Grounded in Practical Mastery
              </h3>

              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base mb-8">
                Our aim is to make rigorous, accessible, and mentorship-driven
                education an everyday reality—removing the gap between textbook
                theory and applied competence through structured classes,
                project-based learning, and transparent progress tracking.
              </p>

              <ul className="space-y-3 text-sm text-foreground/85">
                {[
                  "Individualized attention with active doubt resolution",
                  "Hands-on application integrated into every syllabus unit",
                  "Continuous parent & student visibility via digital reports",
                ].map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2
                      size={17}
                      className="text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </SpatialCard>
        </div>

        {/* OUR GOAL */}
        <div className="ga-slab">
          <SpatialCard className="p-8 sm:p-11 flex flex-col justify-between bg-gradient-to-br from-primary/[0.08] via-card to-card">
            <div style={{ transform: "translateZ(30px)" }} className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary text-primary-foreground font-mono-meta text-xs font-semibold uppercase tracking-widest">
                  <Compass size={14} aria-hidden="true" />
                  Our Goal
                </span>
                <span className="font-mono-meta text-xs text-muted-foreground">
                  LONG-TERM VISION
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight mb-4">
                Shape Confident, Future-Ready Thinkers & Achievers
              </h3>

              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base mb-8">
                Our long-term goal is to build a benchmark learning institution in
                West Bengal that equips students not only to excel in examinations,
                but to think independently, adapt to evolving technology, and
                contribute meaningfully to society.
              </p>

              <ul className="space-y-3 text-sm text-foreground/85">
                {[
                  "Cultivate critical thinking and lifelong curiosity",
                  "Empower students with digital & modern workplace readiness",
                  "Build an enduring alumni network of skilled professionals",
                ].map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2
                      size={17}
                      className="text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </SpatialCard>
        </div>
      </div>

      {/* Four Strategic Objectives */}
      <div className="ga-obj-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {STRATEGIC_OBJECTIVES.map((obj) => {
          const Icon = obj.icon;
          return (
            <article
              key={obj.num}
              className="ga-obj group p-7 rounded-3xl bg-card/70 border border-border/75 hover:border-primary/45 transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Icon size={22} aria-hidden="true" />
                </div>
                <span className="font-mono-meta text-xs text-muted-foreground">
                  {obj.num} /
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-foreground mb-2.5">
                {obj.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {obj.desc}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
};