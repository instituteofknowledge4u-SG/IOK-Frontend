import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Lightbulb, Layers, Activity, Award } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  {
    phase: "Phase 01",
    icon: Lightbulb,
    title: "Diagnostic Foundation & Goal Mapping",
    desc: "Every learner starts with a clear understanding of their baseline strengths and academic targets, enabling mentors to design a focused learning path.",
  },
  {
    phase: "Phase 02",
    icon: Layers,
    title: "Structured Instruction & Practical Labs",
    desc: "Interactive classroom sessions paired with hands-on assignments and organized digital LMS modules cement concepts through direct practice.",
  },
  {
    phase: "Phase 03",
    icon: Activity,
    title: "Real-Time Analytics & Mentorship Loops",
    desc: "Regular assessments feed into transparent student tracking reports, allowing early intervention and targeted revision before exams.",
  },
  {
    phase: "Phase 04",
    icon: Award,
    title: "Capstone Projects & Future Readiness",
    desc: "Students showcase tangible projects, build academic confidence, and graduate with durable analytical and practical skills.",
  },
];

export const PedagogyTimeline = () => {
  const sectionRef = useRef(null);
  const progressLineRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Fill vertical timeline spine with scroll
        gsap.fromTo(
          progressLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".pt-track",
              start: "top 65%",
              end: "bottom 65%",
              scrub: 0.4,
            },
          }
        );

        gsap.utils.toArray(".pt-node").forEach((node) => {
          gsap.fromTo(
            node,
            { opacity: 0, y: 40 },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              ease: "power3.out",
              scrollTrigger: {
                trigger: node,
                start: "top 82%",
                once: true,
              },
            }
          );
        });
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
      aria-labelledby="pedagogy-heading"
      className="py-24 md:py-32 px-6 bg-muted/35 border-y border-border/70"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16 md:mb-24">
          <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
            02 · How We Achieve Our Aim
          </span>
          <h2
            id="pedagogy-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mt-3"
          >
            From First Concept to{" "}
            <span className="font-serif-accent italic font-semibold text-primary">
              Lasting Mastery.
            </span>
          </h2>
        </div>

        {/* Vertical Timeline Track */}
        <div className="pt-track relative">
          {/* Background track line */}
          <div
            aria-hidden="true"
            className="absolute left-5 md:left-1/2 md:-translate-x-1/2 top-0 bottom-0 w-px bg-border"
          />
          {/* Animated GSAP fill line */}
          <div
            ref={progressLineRef}
            aria-hidden="true"
            className="absolute left-5 md:left-1/2 md:-translate-x-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-primary via-primary to-primary/40 origin-top will-change-transform"
          />

          <ol className="space-y-12 md:space-y-16">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isEven = idx % 2 === 1;
              return (
                <li
                  key={stage.phase}
                  className={`pt-node relative flex flex-col md:flex-row items-start md:items-center ${
                    isEven ? "md:flex-row-reverse" : ""
                  }`}
                >
                  {/* Node marker */}
                  <div className="absolute left-5 md:left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-card border-2 border-primary text-primary flex items-center justify-center shadow-lg shadow-primary/20 z-10">
                    <Icon size={17} aria-hidden="true" />
                  </div>

                  {/* Content Card */}
                  <div
                    className={`w-full md:w-[calc(50%-2.75rem)] pl-14 md:pl-0 ${
                      isEven ? "md:pr-2" : "md:pl-2"
                    }`}
                  >
                    <article className="p-7 sm:p-8 rounded-3xl bg-card border border-border/80 shadow-md hover:border-primary/40 transition-colors">
                      <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
                        {stage.phase}
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground mt-2 mb-3">
                        {stage.title}
                      </h3>
                      <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                        {stage.desc}
                      </p>
                    </article>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};