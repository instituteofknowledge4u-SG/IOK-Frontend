import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";

const DEFAULT_VOICES = [
  {
    text: "The practical mentorship and structured learning portal transformed how I prepare for exams and real-world technical challenges.",
    author: "Ananya Sen",
    role: "Senior Batch Student",
    rating: 5,
  },
  {
    text: "Teachers here explain every concept from first principles. The regular progress reports helped me stay consistent all year.",
    author: "Rohan Chatterjee",
    role: "Computer Applications Student",
    rating: 5,
  },
  {
    text: "From hands-on project guidance to a welcoming study environment in Rajarhat, Institute of Knowledge genuinely cares about student growth.",
    author: "Sohini Das",
    role: "Alumni",
    rating: 5,
  },
];

export const VoicesDeck = ({ testimonials = DEFAULT_VOICES }) => {
  const [active, setActive] = useState(0);
  const deckRef = useRef(null);

  const next = () => setActive((prev) => (prev + 1) % testimonials.length);
  const prev = () =>
    setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  // Animate 3D Z-depth stack positions whenever active index changes
  useEffect(() => {
    if (!deckRef.current) return;
    const cards = deckRef.current.querySelectorAll(".voice-card");
    const total = testimonials.length;

    const ctx = gsap.context(() => {
      cards.forEach((card, i) => {
        const offset = (i - active + total) % total;
        const isFront = offset === 0;
        const depth = Math.min(offset, 2);

        gsap.to(card, {
          zIndex: total - offset,
          y: depth * 22,
          x: depth * 18,
          scale: 1 - depth * 0.055,
          rotateZ: isFront ? 0 : depth % 2 === 1 ? 2.5 : -2.5,
          opacity: offset > 2 ? 0 : 1 - depth * 0.22,
          duration: 0.65,
          ease: "power3.out",
        });
      });
    }, deckRef);

    return () => ctx.revert();
  }, [active, testimonials.length]);

  if (!testimonials.length) return null;

  return (
    <section
      aria-labelledby="voices-heading"
      className="py-28 md:py-36 px-6 max-w-7xl mx-auto overflow-hidden"
    >
      <div className="grid lg:grid-cols-12 gap-12 items-center">
        {/* Left Title + Controls */}
        <div className="lg:col-span-5 space-y-6">
          <h2
            id="voices-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground"
          >
            Trusted by Students &{" "}
            <span className="font-serif-accent italic font-semibold text-primary">
              Families.
            </span>
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
            Hear directly from learners who turned classroom curiosity into
            measurable academic achievement.
          </p>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="w-12 h-12 rounded-full border border-border bg-card hover:bg-primary hover:text-primary-foreground hover:border-primary flex items-center justify-center transition-all duration-200 shadow-sm"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="w-12 h-12 rounded-full border border-border bg-card hover:bg-primary hover:text-primary-foreground hover:border-primary flex items-center justify-center transition-all duration-200 shadow-sm"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Right 3D Stacked Deck */}
        <div
          ref={deckRef}
          className="lg:col-span-7 scene-3d relative min-h-[340px] sm:min-h-[320px] flex items-center"
        >
          {testimonials.map((item, idx) => (
            <article
              key={idx}
              onClick={next}
              itemScope
              itemType="https://schema.org/Review"
              className="voice-card preserve-3d absolute inset-x-0 top-0 p-8 sm:p-10 rounded-[2rem] bg-card border border-border/90 shadow-2xl cursor-pointer select-none will-change-transform"
            >
              <Quote
                size={42}
                aria-hidden="true"
                className="absolute top-7 right-7 text-primary/15"
              />

              <div
                className="flex items-center gap-1 mb-5"
                itemProp="reviewRating"
                itemScope
                itemType="https://schema.org/Rating"
              >
                <meta itemProp="ratingValue" content={String(item.rating || 5)} />
                <meta itemProp="bestRating" content="5" />
                {Array.from({ length: item.rating || 5 }).map((_, s) => (
                  <Star
                    key={s}
                    size={16}
                    className="fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                ))}
              </div>

              <blockquote
                itemProp="reviewBody"
                className="font-serif-accent text-lg sm:text-2xl text-foreground leading-relaxed"
              >
                “{item.text}”
              </blockquote>

              <footer className="mt-8 pt-5 border-t border-border/60 flex items-center justify-between">
                <div>
                  <cite
                    itemProp="author"
                    itemScope
                    itemType="https://schema.org/Person"
                    className="not-italic font-display font-bold text-foreground block"
                  >
                    <span itemProp="name">{item.author}</span>
                  </cite>
                  <span className="text-xs text-muted-foreground">
                    {item.role || "Student"}
                  </span>
                </div>
                <span className="font-mono-meta text-[11px] uppercase tracking-widest text-primary">
                  Click for next →
                </span>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};