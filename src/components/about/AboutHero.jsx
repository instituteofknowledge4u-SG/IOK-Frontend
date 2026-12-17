import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin, Sparkles, ArrowDown } from "lucide-react";
import { Image } from "../../assets/Image";

gsap.registerPlugin(ScrollTrigger);

export const AboutHero = () => {
  const heroRef = useRef(null);
  const frameRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

        tl.fromTo(
          ".ab-eyebrow",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7 }
        )
          .fromTo(
            ".ab-title-word",
            { yPercent: 115, rotateX: -25, opacity: 0 },
            {
              yPercent: 0,
              rotateX: 0,
              opacity: 1,
              duration: 1,
              stagger: 0.08,
            },
            "-=0.4"
          )
          .fromTo(
            ".ab-lead",
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 },
            "-=0.55"
          )
          .fromTo(
            frameRef.current,
            { opacity: 0, y: 48, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 1.05 },
            "-=0.65"
          );

        // Parallax scrub on the wide campus banner
        gsap.fromTo(
          imgRef.current,
          { yPercent: -8, scale: 1.14 },
          {
            yPercent: 8,
            scale: 1.02,
            ease: "none",
            scrollTrigger: {
              trigger: frameRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      });
    }, heroRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const bannerImage = Image.serviceHighlight || Image.memories?.[0];

  return (
    <section
      ref={heroRef}
      aria-labelledby="about-hero-heading"
      className="relative pt-32 pb-20 md:pt-40 md:pb-28 px-6 overflow-hidden bg-architectural-grid"
    >
      {/* Ambient Depth Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[42rem] h-[22rem] rounded-full bg-primary/15 blur-[120px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="ab-eyebrow inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card/85 backdrop-blur-md border border-border/80 shadow-sm">
            <Sparkles size={14} className="text-primary" aria-hidden="true" />
            <span className="font-mono-meta text-[11px] uppercase tracking-widest text-foreground/80">
              About Institute of Knowledge
            </span>
          </div>

          <h1
            id="about-hero-heading"
            className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] text-foreground scene-3d"
          >
            <span className="block overflow-hidden pb-1">
              <span className="ab-title-word inline-block">Built</span>{" "}
              <span className="ab-title-word inline-block">to</span>{" "}
              <span className="ab-title-word inline-block">Empower</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="ab-title-word inline-block font-serif-accent italic font-semibold text-primary">
                Purposeful
              </span>{" "}
              <span className="ab-title-word inline-block">Learners.</span>
            </span>
          </h1>

          <p className="ab-lead max-w-2xl mx-auto text-base sm:text-lg text-muted-foreground leading-relaxed">
            Rooted in Rajarhat, New Town,{" "}
            <strong className="text-foreground">Institute of Knowledge</strong>{" "}
            exists for one clear purpose: delivering quality education paired with
            practical, real-world skills that prepare every student for a brighter,
            self-reliant future.
          </p>

          <div className="ab-lead flex flex-wrap items-center justify-center gap-4 pt-2 text-xs font-mono-meta text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-muted/60 border border-border/60">
              <MapPin size={13} className="text-primary" aria-hidden="true" />
              Rajarhat, New Town, WB 700135
            </span>
            <a
              href="#goal-and-aim"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <span>Read Our Goal & Aim</span>
              <ArrowDown size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Wide Parallax Architectural Banner */}
        <figure
          ref={frameRef}
          className="relative mt-14 md:mt-20 rounded-[2.25rem] overflow-hidden border border-border/80 shadow-2xl aspect-[16/9] md:aspect-[21/9] bg-muted"
        >
          <img
            ref={imgRef}
            src={bannerImage}
            alt="Students and learning environment at Institute of Knowledge, Rajarhat"
            fetchPriority="high"
            className="w-full h-full object-cover will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
          />
          <figcaption className="absolute bottom-6 left-6 right-6 md:bottom-10 md:left-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div>
              <p className="font-mono-meta text-[11px] uppercase tracking-widest text-white/75">
                Our Institutional Mandate
              </p>
              <p className="font-display text-xl sm:text-2xl md:text-3xl font-bold mt-1 max-w-xl">
                Bridging classroom fundamentals with modern practical mastery.
              </p>
            </div>
            <span className="font-mono-meta text-xs px-4 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 w-fit">
              Sat – Thu · 10 AM – 10 PM
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
};