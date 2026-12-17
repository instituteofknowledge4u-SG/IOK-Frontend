import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BookOpen, Cpu, LineChart, ShieldCheck } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_PILLARS = [
  {
    code: "01",
    icon: BookOpen,
    title: "Concept-First Pedagogy",
    desc: "Structured curricula pairing deep academic fundamentals with real-world project application.",
  },
  {
    code: "02",
    icon: Cpu,
    title: "Modern Learning Ecosystem",
    desc: "Digital modules, structured study paths, and an intuitive LMS accessible anytime.",
  },
  {
    code: "03",
    icon: LineChart,
    title: "Continuous Growth Tracking",
    desc: "Individual performance diagnostics and timely mentorship so no learner is left behind.",
  },
  {
    code: "04",
    icon: ShieldCheck,
    title: "Trusted Academic Community",
    desc: "A disciplined, supportive environment in Rajarhat built for lasting student confidence.",
  },
];

const TiltPillarCard = ({ item, index }) => {
  const cardRef = useRef(null);
  const shineRef = useRef(null);
  const Icon = item.icon;

  useEffect(() => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rX = gsap.quickTo(el, "rotateX", { duration: 0.45, ease: "power3.out" });
    const rY = gsap.quickTo(el, "rotateY", { duration: 0.45, ease: "power3.out" });

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const nx = x / rect.width - 0.5;
      const ny = y / rect.height - 0.5;
      rY(nx * 18);
      rX(-ny * 18);
      if (shineRef.current) {
        shineRef.current.style.background = `radial-gradient(260px circle at ${x}px ${y}px, hsl(var(--primary) / 0.18), transparent 72%)`;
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
    <div className="pillar-card scene-3d">
      <article
        ref={cardRef}
        itemScope
        itemType="https://schema.org/Service"
        className="preserve-3d group relative h-full rounded-[2rem] bg-card/85 backdrop-blur-sm border border-border/80 p-8 flex flex-col justify-between transition-colors duration-300 hover:border-primary/50 shadow-lg shadow-black/5 will-change-transform"
      >
        <div
          ref={shineRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />

        <div style={{ transform: "translateZ(32px)" }} className="relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
              <Icon size={26} strokeWidth={1.75} aria-hidden="true" />
            </div>
          </div>

          <h3
            itemProp="name"
            className="font-display text-xl font-bold text-foreground tracking-tight mb-3"
          >
            {item.title}
          </h3>
          <p
            itemProp="description"
            className="text-sm text-muted-foreground leading-relaxed"
          >
            {item.desc}
          </p>
        </div>
      </article>
    </div>
  );
};

export const AcademicPillars = ({ pillars = DEFAULT_PILLARS }) => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".pillar-card",
          { opacity: 0, y: 55, rotateX: 14 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 78%",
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
      aria-labelledby="pillars-heading"
      className="py-24 md:py-32 px-6 max-w-7xl mx-auto"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <div className="max-w-2xl">
          <h2
            id="pillars-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mt-3"
          >
            Education Built for{" "}
            <span className="font-serif-accent italic font-semibold text-primary">
              Real Outcomes.
            </span>
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {pillars.map((item, idx) => (
          <TiltPillarCard key={idx} item={item} index={idx} />
        ))}
      </div>
    </section>
  );
};