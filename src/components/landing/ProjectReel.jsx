import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Expand, X, Trophy } from "lucide-react";
import { Image } from "../../assets/Image";

gsap.registerPlugin(ScrollTrigger);

export const ProjectReel = ({
  items = Image.studentProjects || [],
  heading = "Projects Built Beyond Textbooks.",
}) => {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [lightbox, setLightbox] = useState(null);

  const slides = items.map((item, i) =>
    typeof item === "string"
      ? { src: item, title: `Student Project #${String(i + 1).padStart(2, "0")}` }
      : item
  );

  useEffect(() => {
    if (!slides.length) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      // Desktop pinned horizontal scroll with 3D velocity tilt
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const track = trackRef.current;
          const totalShift = () =>
            Math.max(0, track.scrollWidth - window.innerWidth + 120);

          const skewSetter = gsap.quickTo(".reel-card", "skewX", {
            duration: 0.4,
            ease: "power3.out",
          });
          const rotYSetter = gsap.quickTo(".reel-card", "rotateY", {
            duration: 0.4,
            ease: "power3.out",
          });

          gsap.to(track, {
            x: () => -totalShift(),
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
              end: () => `+=${totalShift()}`,
              onUpdate: (self) => {
                const velocity = gsap.utils.clamp(-10, 10, self.getVelocity() / -350);
                skewSetter(velocity * 0.65);
                rotYSetter(velocity * 1.1);
              },
              onScrubComplete: () => {
                skewSetter(0);
                rotYSetter(0);
              },
            },
          });
        }
      );
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [slides.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!slides.length) return null;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="project-reel-heading"
      className="relative py-24 lg:py-0 lg:min-h-screen flex flex-col justify-center overflow-hidden bg-background"
    >
      {/* Header */}
      <div className="max-w-7xl mx-auto w-full px-6 mb-10 lg:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2
            id="project-reel-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mt-2"
          >
            {heading}
          </h2>
        </div>
        <p className="font-mono-meta text-xs uppercase tracking-widest text-muted-foreground hidden lg:block">
          Scroll to glide horizontally →
        </p>
      </div>

      {/* Horizontal Track (scroll-pinned on desktop, touch-snap on mobile) */}
      <div className="scene-3d w-full overflow-x-auto lg:overflow-visible px-6 lg:px-16 pb-6 lg:pb-0">
        <div
          ref={trackRef}
          className="flex gap-6 lg:gap-10 w-max items-center will-change-transform"
        >
          {slides.map((slide, idx) => (
            <figure
              key={idx}
              onClick={() => setLightbox(slide)}
              className="reel-card preserve-3d group relative w-[82vw] sm:w-[60vw] lg:w-[44vw] max-w-[640px] aspect-[16/11] shrink-0 rounded-[2rem] overflow-hidden border border-border/80 bg-card shadow-2xl cursor-pointer will-change-transform"
            >
              <img
                src={slide.src}
                alt={`${slide.title} — Institute of Knowledge student showcase`}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
              />
              <figcaption className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                <div>
                  <span className="font-mono-meta text-[11px] uppercase tracking-widest text-white/70">
                    Showcase {String(idx + 1).padStart(2, "0")} /{" "}
                    {String(slides.length).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold mt-1">
                    {slide.title}
                  </h3>
                </div>
                <span className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                  <Expand size={17} />
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Close project preview"
            className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          >
            <X size={22} />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[92vw] rounded-2xl shadow-2xl object-contain"
          />
        </div>
      )}
    </section>
  );
};