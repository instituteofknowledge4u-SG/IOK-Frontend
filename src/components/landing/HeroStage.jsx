import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Compass,
  GraduationCap,
  Sparkles,
  Clock,
} from "lucide-react";
import { Image } from "../../assets/Image";
import { useLoginStore } from "../../stores/useLoginStore";

gsap.registerPlugin(ScrollTrigger);

export const HeroStage = () => {
  const openModal = useLoginStore((s) => s.openModal);
  const heroRef = useRef(null);
  const stage3DRef = useRef(null);
  const orbPrimaryRef = useRef(null);
  const orbSecondaryRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Choreographed entrance timeline
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

        tl.fromTo(
          ".hero-meta",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.08 },
        )
          .fromTo(
            ".hero-word",
            { yPercent: 115, rotateX: -28, opacity: 0 },
            {
              yPercent: 0,
              rotateX: 0,
              opacity: 1,
              duration: 1.05,
              stagger: 0.08,
            },
            "-=0.45",
          )
          .fromTo(
            ".hero-fade",
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 },
            "-=0.6",
          )
          .fromTo(
            stage3DRef.current,
            { opacity: 0, z: -120, rotateY: -18, rotateX: 12, scale: 0.9 },
            {
              opacity: 1,
              z: 0,
              rotateY: -8,
              rotateX: 6,
              scale: 1,
              duration: 1.2,
            },
            "-=0.95",
          );

        // Scroll-driven 3D parallax exit
        gsap.to(stage3DRef.current, {
          yPercent: -14,
          rotateX: 14,
          rotateY: 8,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        });

        gsap.to(orbPrimaryRef.current, {
          yPercent: 35,
          xPercent: -10,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.to(orbSecondaryRef.current, {
          yPercent: -30,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      });
    }, heroRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  // Real-time 3D spatial tilt on cursor movement
  useEffect(() => {
    const container = heroRef.current;
    const stage = stage3DRef.current;
    if (!container || !stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rotY = gsap.quickTo(stage, "rotateY", {
      duration: 0.7,
      ease: "power3.out",
    });
    const rotX = gsap.quickTo(stage, "rotateX", {
      duration: 0.7,
      ease: "power3.out",
    });

    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rotY(nx * 24);
      rotX(-ny * 18);
    };

    const onLeave = () => {
      rotY(-8);
      rotX(6);
    };

    container.addEventListener("mousemove", onMove);
    container.addEventListener("mouseleave", onLeave);
    return () => {
      container.removeEventListener("mousemove", onMove);
      container.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  // const heroImage = Image.serviceHighlight || Image.memories?.[0];
  const heroImage = Image.HeroPic;

  return (
    <section
      ref={heroRef}
      aria-labelledby="hero-heading"
      className="relative min-h-[100svh] flex items-center pt-28 pb-20 px-6 overflow-hidden bg-architectural-grid"
    >
      {/* Ambient Depth Orbs */}
      <div
        ref={orbPrimaryRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-24 w-[30rem] h-[30rem] rounded-full bg-primary/20 blur-[110px]"
      />
      <div
        ref={orbSecondaryRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-[26rem] h-[26rem] rounded-full bg-primary/15 blur-[120px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-7 space-y-7">
          <div className="hero-meta inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-card/80 backdrop-blur-md border border-border/80 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono-meta text-[11px] uppercase tracking-widest text-foreground/80">
              Admissions Open · Rajarhat, New Town
            </span>
          </div>

          <h1
            id="hero-heading"
            className="font-display text-4xl sm:text-6xl xl:text-[4.5rem] font-extrabold tracking-tight leading-[1.04] text-foreground scene-3d"
          >
            <span className="block overflow-hidden pb-1">
              <span className="hero-word inline-block">Where</span>{" "}
              <span className="hero-word inline-block">Curiosity</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="hero-word inline-block">Becomes</span>{" "}
              <span className="hero-word inline-block font-serif-accent italic font-semibold text-primary">
                Mastery.
              </span>
            </span>
          </h1>

          <p className="hero-fade max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            At{" "}
            <strong className="text-foreground">Institute of Knowledge</strong>,
            we empower students with quality education, hands-on practical
            skills, and intelligent academic tracking built for a brighter
            future.
          </p>

          {/* Action Row */}
          <div className="hero-fade flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/admissions"
              className="group inline-flex items-center gap-2.5 bg-primary text-primary-foreground px-7 py-4 rounded-full font-display font-bold text-sm uppercase tracking-wider shadow-xl shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-primary/45"
            >
              <span>Start Admissions</span>
              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <Link
              to="/courses-brief"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-card/80 backdrop-blur-md border border-border hover:border-primary/50 text-foreground font-display font-bold text-sm uppercase tracking-wider transition-all duration-300 hover:-translate-y-0.5"
            >
              <Compass size={16} className="text-primary" />
              <span>Explore Courses</span>
            </Link>
          </div>

          {/* Micro Telemetry Bar */}
          <div className="hero-fade pt-6 border-t border-border/60 grid grid-cols-3 gap-4 max-w-lg">
            <div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                100%
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Practical Focus
              </p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                6 Days
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Sat–Thu Mentorship
              </p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                Live
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Smart LMS Tracking
              </p>
            </div>
          </div>
        </div>

        {/* Right 3D Spatial Showcase Stage */}
        <div className="lg:col-span-5 scene-3d flex items-center justify-center">
          <div
            ref={stage3DRef}
            className="preserve-3d relative w-full max-w-md aspect-[4/5] rounded-[2.25rem] border border-border/80 bg-card/70 backdrop-blur-xl shadow-2xl shadow-primary/15 p-3 will-change-transform"
          >
            {/* Main Image Plane */}
            <div className="relative w-full h-full rounded-[1.75rem] overflow-hidden bg-muted">
              <img
                src={heroImage}
                alt="Students learning at Institute of Knowledge campus"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
              />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="font-display text-xl font-bold mt-1">
                  Future-Ready Campus
                </p>
              </div>
            </div>

            {/* Floating 3D Layer 1 — Top Left Glass Badge */}
            <div
              style={{ transform: "translateZ(55px)" }}
              className="hidden sm:flex items-center gap-3 absolute -top-5 -left-8 px-4 py-3 rounded-2xl bg-card/95 backdrop-blur-xl border border-border shadow-2xl"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                <GraduationCap size={20} />
              </div>
              <div>
                <p className="font-display font-bold text-xs text-foreground">
                  Guided Excellence
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Dedicated Mentors
                </p>
              </div>
            </div>

            {/* Floating 3D Layer 3 — Bottom Right Hours Chip */}
            <div
              style={{ transform: "translateZ(42px)" }}
              className="hidden sm:flex items-center gap-2 absolute -bottom-4 right-6 px-4 py-2 rounded-full bg-card/95 backdrop-blur-xl border border-border shadow-xl text-xs font-medium text-foreground"
            >
              <Clock size={14} className="text-primary" />
              <span>10 AM – 10 PM (Sat–Thu)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
