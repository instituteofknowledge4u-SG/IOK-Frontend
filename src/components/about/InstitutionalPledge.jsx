import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import { ArrowRight, Quote } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export const InstitutionalPledge = () => {
  const boxRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          boxRef.current,
          { opacity: 0, y: 40, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: boxRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      });
    }, boxRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      aria-labelledby="pledge-heading"
      className="pb-24 md:pb-32 px-6 max-w-5xl mx-auto"
    >
      <div
        ref={boxRef}
        className="relative overflow-hidden rounded-[2.5rem] border border-border/80 bg-card/90 backdrop-blur-md p-8 sm:p-14 md:p-16 text-center shadow-2xl shadow-black/5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full bg-primary/15 blur-3xl"
        />

        <Quote
          size={40}
          aria-hidden="true"
          className="mx-auto text-primary/30 mb-6"
        />

        <h2 id="pledge-heading" className="sr-only">
          Our Commitment to Students
        </h2>

        <blockquote className="font-serif-accent text-2xl sm:text-3xl md:text-4xl text-foreground leading-snug max-w-3xl mx-auto">
          “True education does not simply prepare a student for the next test—it
          builds the clarity, skill, and resilience to shape their entire future.”
        </blockquote>

        <p className="mt-6 font-mono-meta text-xs uppercase tracking-widest text-primary">
          — The Faculty & Leadership, Institute of Knowledge
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/courses"
            className="group inline-flex items-center gap-2 bg-primary text-primary-foreground px-7 py-3.5 rounded-full font-display font-bold text-sm uppercase tracking-wider shadow-lg shadow-primary/25 hover:-translate-y-0.5 transition-all"
          >
            <span>Explore Our Courses</span>
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
          <Link
            to="/admissions"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-background border border-border hover:border-primary/50 text-foreground font-display font-bold text-sm uppercase tracking-wider transition-all"
          >
            Join Our Next Batch
          </Link>
        </div>
      </div>
    </section>
  );
};