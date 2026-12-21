import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Image } from "../assets/Image";

const Loading = ({
  isLoading = true,
  text = "Preparing your workspace...",
  logoSrc = Image.Logo,
  instituteName = "Institute of Knowledge",
  subtitle = "Learning Management Portal",
  minDuration = 650,
  onExitComplete,
}) => {
  const [shouldRender, setShouldRender] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  const rootRef = useRef(null);
  const primaryCurtainRef = useRef(null);
  const accentCurtainRef = useRef(null);
  const contentRef = useRef(null);
  const logoWrapRef = useRef(null);
  const glowRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const progressTrackRef = useRef(null);
  const progressBarRef = useRef(null);
  const percentRef = useRef(null);
  const statusRef = useRef(null);

  const mountTimeRef = useRef(Date.now());
  const progressObjRef = useRef({ value: 0 });
  const progressTweenRef = useRef(null);
  const exitStartedRef = useRef(false);

  // Re-open cleanly if isLoading switches back to true
  useEffect(() => {
    if (isLoading) {
      exitStartedRef.current = false;
      mountTimeRef.current = Date.now();
      setIsExiting(false);
      setShouldRender(true);
    }
  }, [isLoading]);

  // 1. GSAP Entrance & Ambient Progress Animation
  useLayoutEffect(() => {
    if (!shouldRender || !rootRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      progressObjRef.current.value = 0;
      if (percentRef.current) percentRef.current.textContent = "0%";

      // Reset curtain positions
      gsap.set([primaryCurtainRef.current, accentCurtainRef.current], {
        yPercent: 0,
      });

      if (prefersReducedMotion) {
        gsap.set(
          [
            logoWrapRef.current,
            titleRef.current,
            subtitleRef.current,
            progressTrackRef.current,
            statusRef.current,
          ],
          { opacity: 1, y: 0, scale: 1 }
        );
        gsap.set(progressBarRef.current, { scaleX: 0.85 });
        if (percentRef.current) percentRef.current.textContent = "85%";
        return;
      }

      // Staggered entrance timeline
      const introTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      introTl
        .fromTo(
          logoWrapRef.current,
          { opacity: 0, scale: 0.86, y: 16 },
          { opacity: 1, scale: 1, y: 0, duration: 0.65 }
        )
        .fromTo(
          titleRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5 },
          "-=0.38"
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.45 },
          "-=0.32"
        )
        .fromTo(
          [progressTrackRef.current, statusRef.current],
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.08 },
          "-=0.28"
        );

      // Subtle breathing glow behind logo
      gsap.to(glowRef.current, {
        scale: 1.18,
        opacity: 0.45,
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Smoothly advance progress toward 88% while awaiting data
      progressTweenRef.current = gsap.to(progressObjRef.current, {
        value: 88,
        duration: 2.2,
        ease: "power2.out",
        onUpdate: () => {
          const val = Math.round(progressObjRef.current.value);
          gsap.set(progressBarRef.current, { scaleX: val / 100 });
          if (percentRef.current) percentRef.current.textContent = `${val}%`;
        },
      });
    }, rootRef);

    return () => {
      progressTweenRef.current?.kill();
      ctx.revert();
    };
  }, [shouldRender]);

  // 2. GSAP Smooth Exit Sequence when `isLoading` becomes false
  useEffect(() => {
    if (isLoading || !shouldRender || exitStartedRef.current) return;

    const elapsed = Date.now() - mountTimeRef.current;
    const waitMs = Math.max(0, minDuration - elapsed);

    const timer = setTimeout(() => {
      if (exitStartedRef.current || !rootRef.current) return;
      exitStartedRef.current = true;
      setIsExiting(true);

      progressTweenRef.current?.kill();

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: 0.25,
          ease: "power2.out",
          onComplete: () => {
            setShouldRender(false);
            onExitComplete?.();
          },
        });
        return;
      }

      const exitTl = gsap.timeline({
        onComplete: () => {
          setShouldRender(false);
          onExitComplete?.();
        },
      });

      // Step A: Smoothly finish progress bar to 100%
      exitTl
        .to(progressObjRef.current, {
          value: 100,
          duration: 0.32,
          ease: "power2.out",
          onUpdate: () => {
            const val = Math.round(progressObjRef.current.value);
            if (progressBarRef.current) {
              gsap.set(progressBarRef.current, { scaleX: val / 100 });
            }
            if (percentRef.current) percentRef.current.textContent = `${val}%`;
          },
        })
        // Step B: Lift and fade center brand content cleanly
        .to(
          contentRef.current,
          {
            y: -26,
            opacity: 0,
            scale: 0.97,
            duration: 0.36,
            ease: "power3.in",
          },
          "+=0.06"
        )
        // Step C: Main background curtain glides up to reveal the live app
        .to(
          primaryCurtainRef.current,
          {
            yPercent: -102,
            duration: 0.72,
            ease: "expo.inOut",
          },
          "-=0.14"
        )
        // Step D: Subtle accent trailing layer finishes right behind it
        .to(
          accentCurtainRef.current,
          {
            yPercent: -102,
            duration: 0.72,
            ease: "expo.inOut",
          },
          "-=0.62"
        );
    }, waitMs);

    return () => clearTimeout(timer);
  }, [isLoading, shouldRender, minDuration, onExitComplete]);

  if (!shouldRender) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-busy={isLoading}
      className={`fixed inset-0 z-[99999] overflow-hidden select-none ${
        isExiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Trailing Accent Curtain Layer (visible briefly as main curtain lifts) */}
      <div
        ref={accentCurtainRef}
        aria-hidden="true"
        className="absolute inset-0 bg-primary/15 backdrop-blur-xs will-change-transform"
      />

      {/* Primary Surface Curtain */}
      <div
        ref={primaryCurtainRef}
        className="absolute inset-0 flex flex-col items-center justify-center bg-background bg-architectural-grid border-b border-border/80 will-change-transform"
      >
        {/* Subtle Ambient Top Radial Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,color-mix(in_srgb,var(--primary)_9%,transparent),transparent_60%)]"
        />

        {/* Center Brand & Progress Stack */}
        <div
          ref={contentRef}
          className="relative z-10 flex flex-col items-center max-w-sm w-full px-6"
        >
          {/* Logo Badge */}
          <div ref={logoWrapRef} className="relative mb-6 opacity-0">
            <div
              ref={glowRef}
              aria-hidden="true"
              className="absolute -inset-3 rounded-full bg-primary/20 blur-2xl opacity-25"
            />
            <div className="relative w-24 h-24 md:w-28 md:h-28 rounded-3xl bg-card/90 border border-border shadow-surface p-4 flex items-center justify-center backdrop-blur-md">
              <img
                src={logoSrc}
                alt={`${instituteName} Logo`}
                className="w-full h-full object-contain drop-shadow-xs"
              />
            </div>
          </div>

          {/* Institute Title & Subtitle */}
          <div className="text-center mb-8 space-y-1.5">
            <h1
              ref={titleRef}
              className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-foreground opacity-0"
            >
              {instituteName}
            </h1>
            <p
              ref={subtitleRef}
              className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-muted-foreground opacity-0"
            >
              {subtitle}
            </p>
          </div>

          {/* Sleek Determinate Progress Bar */}
          <div className="w-full max-w-[260px] space-y-2.5">
            <div
              ref={progressTrackRef}
              className="w-full h-1.5 bg-muted border border-border/60 rounded-full overflow-hidden opacity-0"
            >
              <div
                ref={progressBarRef}
                style={{ transform: "scaleX(0)" }}
                className="h-full w-full origin-left bg-primary rounded-full will-change-transform"
              />
            </div>

            {/* Live Status Text + Percentage */}
            <div
              ref={statusRef}
              className="flex items-center justify-between text-xs text-muted-foreground opacity-0"
            >
              <span className="truncate pr-3">{text}</span>
              <span
                ref={percentRef}
                className="font-mono-meta text-[11px] font-medium text-foreground tabular-nums shrink-0"
              >
                0%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Loading;