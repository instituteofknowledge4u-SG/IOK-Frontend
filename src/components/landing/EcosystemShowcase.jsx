import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import { ArrowRight, Layers, Activity, Cloud, BarChart3 } from "lucide-react";
import { Image } from "../../assets/Image";

gsap.registerPlugin(ScrollTrigger);

const STORY_STEPS = [
  {
    index: "01",
    icon: Layers,
    label: "Learning Architecture",
    title: "Advanced Learning Management System",
    desc: "Structured digital courses, organized notes, and interactive modules built to keep every student ahead of syllabus goals.",
  },
  {
    index: "02",
    icon: Activity,
    label: "Academic Precision",
    title: "Comprehensive Student Tracking",
    desc: "Monitor attendance, module milestones, and test readiness with transparent feedback loops for both learners and mentors.",
  },
  {
    index: "03",
    icon: BarChart3,
    label: "Actionable Insights",
    title: "Real-Time Analytics & Reports",
    desc: "Identify strengths and pinpoint topic gaps early using clear, visual academic performance reports.",
  },
  {
    index: "04",
    icon: Cloud,
    label: "Always Accessible",
    title: "Secure Cloud Infrastructure",
    desc: "Fast, dependable student dashboards and notice boards accessible across desktop and mobile devices.",
  },
];

export const EcosystemShowcase = () => {
  const containerRef = useRef(null);
  const visualCardRef = useRef(null);
  const imgRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Track active chapter on scroll
        gsap.utils.toArray(".eco-step").forEach((step, idx) => {
          ScrollTrigger.create({
            trigger: step,
            start: "top center",
            end: "bottom center",
            onEnter: () => setActiveStep(idx),
            onEnterBack: () => setActiveStep(idx),
          });
        });

        // Subtle 3D scrub motion on the sticky visual frame
        gsap.fromTo(
          visualCardRef.current,
          { rotateY: -10, rotateX: 4 },
          {
            rotateY: 6,
            rotateX: -4,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top center",
              end: "bottom bottom",
              scrub: 1,
            },
          }
        );

        gsap.fromTo(
          imgRef.current,
          { scale: 1.18, yPercent: -6 },
          {
            scale: 1.0,
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      });
    }, containerRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const current = STORY_STEPS[activeStep];

  return (
    <section
      ref={containerRef}
      aria-labelledby="ecosystem-heading"
      className="relative py-24 md:py-32 px-6 bg-muted/35 border-y border-border/70"
    >
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="max-w-3xl mb-16 md:mb-24">
          <h2
            id="ecosystem-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mt-3"
          >
            An Ecosystem Designed Around{" "}
            <span className="font-serif-accent italic font-semibold text-primary">
              Student Excellence.
            </span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Scrolling Narrative Chapters */}
          <div className="lg:col-span-6 space-y-6">
            {STORY_STEPS.map((step, i) => {
              const Icon = step.icon;
              const isActive = activeStep === i;
              return (
                <article
                  key={step.index}
                  onMouseEnter={() => setActiveStep(i)}
                  className={`eco-step p-7 sm:p-8 rounded-3xl border transition-all duration-500 ${
                    isActive
                      ? "bg-card border-primary/60 shadow-2xl shadow-primary/10 scale-[1.01]"
                      : "bg-card/40 border-border/60 opacity-65 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      <Icon size={19} aria-hidden="true" />
                    </div>
                    <span className="font-mono-meta text-xs uppercase tracking-widest text-muted-foreground">
                      · {step.label}
                    </span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground mb-2.5">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {step.desc}
                  </p>
                </article>
              );
            })}

            <div className="pt-4">
              <Link
                to="/about"
                className="group inline-flex items-center gap-2.5 bg-primary text-primary-foreground px-7 py-3.5 rounded-full font-display font-bold text-sm uppercase tracking-wider shadow-lg shadow-primary/25 hover:-translate-y-0.5 transition-all"
              >
                <span>Discover Our Approach</span>
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>

          {/* Right Sticky 3D Viewport */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 scene-3d">
            <div
              ref={visualCardRef}
              className="preserve-3d relative rounded-[2.25rem] overflow-hidden border border-border/80 bg-card shadow-2xl aspect-[4/4.4] will-change-transform"
            >
              <img
                ref={imgRef}
                src={Image.serviceHighlight}
                alt="Institute of Knowledge educational infrastructure and student support"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover will-change-transform"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />

              {/* Live Synchronized Caption HUD */}
              <div className="absolute bottom-6 left-6 right-6 p-6 rounded-2xl bg-black/55 backdrop-blur-xl border border-white/15 text-white">
                <div className="flex items-center justify-between text-xs font-mono-meta text-white/70 mb-2">
                  <span>ACTIVE MODULE </span>
                  <span>{current.label}</span>
                </div>
                <p className="font-display font-bold text-lg sm:text-xl">
                  {current.title}
                </p>
                {/* Progress bar */}
                <div className="mt-4 h-1 w-full bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-500 rounded-full"
                    style={{ width: `${((activeStep + 1) / STORY_STEPS.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};