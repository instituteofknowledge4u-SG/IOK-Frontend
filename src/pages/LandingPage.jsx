import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { SEOHead } from "../components/landing/SEOHead";
import { LandingNavbar } from "../components/landing/LandingNavbar";
import { HeroStage } from "../components/landing/HeroStage";
import { AcademicPillars } from "../components/landing/AcademicPillars";
import { EcosystemShowcase } from "../components/landing/EcosystemShowcase";
import { ProjectReel } from "../components/landing/ProjectReel";
import { CampusParallaxWall } from "../components/landing/CampusParallaxWall";
import { VoicesDeck } from "../components/landing/VoicesDeck";
import { GrandFooter } from "../components/landing/GrandFooter";

gsap.registerPlugin(ScrollTrigger);

export const LandingPage = () => {
  const progressBarRef = useRef(null);

  useEffect(() => {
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

    // Top scroll progress bar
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
      <SEOHead />

      {/* Continuous Scroll Progress Indicator */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary via-primary/80 to-primary origin-left scale-x-0 z-[60] pointer-events-none"
      />

      <LandingNavbar />

      <main>
        <HeroStage />
        <AcademicPillars />
        <EcosystemShowcase />
        <ProjectReel />
        <CampusParallaxWall />
        <VoicesDeck />
      </main>

      <GrandFooter />
    </div>
  );
};

export default LandingPage;