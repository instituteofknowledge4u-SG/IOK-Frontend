import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Camera, Expand, X } from "lucide-react";
import { Image } from "../../assets/Image";

gsap.registerPlugin(ScrollTrigger);

export const CampusParallaxWall = ({
  images = Image.memories || [],
  title = "Campus Life & Memories",
}) => {
  const sectionRef = useRef(null);
  const col1Ref = useRef(null);
  const col2Ref = useRef(null);
  const col3Ref = useRef(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!images.length) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const trigger = {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.9,
          };

          gsap.fromTo(col1Ref.current, { y: 80 }, { y: -90, ease: "none", scrollTrigger: trigger });
          gsap.fromTo(col2Ref.current, { y: -70 }, { y: 95, ease: "none", scrollTrigger: trigger });
          gsap.fromTo(col3Ref.current, { y: 95 }, { y: -75, ease: "none", scrollTrigger: trigger });
        }
      );
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [images.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!images.length) return null;

  // Split images evenly across 3 parallax columns
  const cols = [[], [], []];
  images.forEach((src, i) => cols[i % 3].push({ src, idx: i }));

  return (
    <section
      ref={sectionRef}
      aria-labelledby="campus-wall-heading"
      className="relative py-28 md:py-36 px-6 overflow-hidden bg-muted/30 border-y border-border/70"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16 md:mb-24">
          <h2
            id="campus-wall-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mt-3"
          >
            {title}
          </h2>
          <p className="text-muted-foreground mt-3 text-sm sm:text-base">
            Snapshots of workshops, celebrations, peer mentorship, and everyday
            breakthroughs at Institute of Knowledge.
          </p>
        </div>

        {/* 3-Column Opposing Parallax Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-start">
          {[col1Ref, col2Ref, col3Ref].map((colRef, colIdx) => (
            <div
              key={colIdx}
              ref={colRef}
              className="flex flex-col gap-6 md:gap-8 will-change-transform"
            >
              {cols[colIdx].map(({ src, idx }) => (
                <figure
                  key={idx}
                  onClick={() => setSelected({ src, idx })}
                  className="group relative overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xl cursor-pointer"
                >
                  <div
                    className={`overflow-hidden ${
                      idx % 2 === 0 ? "aspect-[4/4.6]" : "aspect-[4/3.4]"
                    }`}
                  >
                    <img
                      src={src}
                      alt={`Institute of Knowledge campus memory ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors duration-300 flex items-center justify-center"
                  >
                    <span className="w-11 h-11 rounded-full bg-white/90 text-slate-900 flex items-center justify-center scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300 shadow-lg">
                      <Expand size={17} />
                    </span>
                  </div>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Campus photo preview"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Close photo"
            className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <X size={22} />
          </button>
          <img
            src={selected.src}
            alt={`Campus memory ${selected.idx + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[92vw] rounded-2xl shadow-2xl object-contain"
          />
        </div>
      )}
    </section>
  );
};