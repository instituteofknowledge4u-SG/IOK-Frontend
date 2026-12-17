import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { SEOHead } from "../components/landing/SEOHead";
import { LandingNavbar } from "../components/landing/LandingNavbar";
import { GrandFooter } from "../components/landing/GrandFooter";

import { AboutHero } from "../components/about/AboutHero";
import { GoalAimBlueprint } from "../components/about/GoalAimBlueprint";
import { PedagogyTimeline } from "../components/about/PedagogyTimeline";
import { ValuesBento } from "../components/about/ValuesBento";
import { InstitutionalPledge } from "../components/about/InstitutionalPledge";

gsap.registerPlugin(ScrollTrigger);

const ABOUT_PAGE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About Institute of Knowledge — Our Goal & Aim",
  url: "https://instituteofknowledge.in/about",
  description:
    "Discover the goal, aim, educational philosophy, and modern learning infrastructure of Institute of Knowledge in Rajarhat, New Town, WB.",
  mainEntity: {
    "@type": "EducationalOrganization",
    name: "Institute of Knowledge",
    url: "https://instituteofknowledge.in",
  },
};

export const AboutPage = () => {
  const progressBarRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lenis;
    let rafCallback;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on("scroll", ScrollTrigger.update);
      rafCallback = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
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
    });

    return () => {
      ctx.revert();
      if (lenis) {
        gsap.ticker.remove(rafCallback);
        lenis.destroy();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <SEOHead
        title="About Us | Goal & Aim — Institute of Knowledge, Rajarhat"
        description="Learn about the goal, guiding aim, teaching methodology, and student-first culture at Institute of Knowledge in Rajarhat, New Town, WB."
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_PAGE_SCHEMA) }}
      />

      {/* Top Scroll Progress Bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary via-primary/80 to-primary origin-left scale-x-0 z-[60] pointer-events-none"
      />

      <LandingNavbar />

      <main>
        <AboutHero />
        <GoalAimBlueprint />
        <PedagogyTimeline />
        <ValuesBento />
        <InstitutionalPledge />
      </main>

      <GrandFooter />
    </div>
  );
};

export default AboutPage;