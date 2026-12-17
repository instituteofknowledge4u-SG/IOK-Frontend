import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShieldCheck, Clock, Sparkles, BookOpenCheck } from "lucide-react";
import { Image } from "../../assets/Image";

gsap.registerPlugin(ScrollTrigger);

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Academic Integrity",
    desc: "Honest assessment, disciplined habits, and transparent communication with students and families.",
  },
  {
    icon: BookOpenCheck,
    title: "Practical Relevance",
    desc: "Every lesson connects classroom principles to skills students can immediately apply.",
  },
  {
    icon: Sparkles,
    title: "Continuous Innovation",
    desc: "Modern cloud infrastructure and real-time analytics keep our teaching methods ahead of the curve.",
  },
  {
    icon: Clock,
    title: "Consistent Mentorship",
    desc: "Accessible six days a week (Saturday–Thursday, 10 AM–10 PM) to support learners when it matters.",
  },
];

export const ValuesBento = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".vb-tile",
          { opacity: 0, y: 36, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 80%",
              once: true,
            },
          }
        );

        // Animate numeric KPI counters
        gsap.utils.toArray(".vb-counter").forEach((el) => {
          const target = Number(el.dataset.target || 0);
          const suffix = el.dataset.suffix || "";
          const obj = { val: 0 };

          gsap.to(obj, {
            val: target,
            duration: 1.8,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
            onUpdate: () => {
              el.textContent = `${Math.round(obj.val)}${suffix}`;
            },
          });
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const photoOne = Image.memories?.[0] || Image.serviceHighlight;
  const photoTwo = Image.studentProjects?.[0] || Image.memories?.[1] || Image.serviceHighlight;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="values-heading"
      className="py-24 md:py-32 px-6 max-w-7xl mx-auto"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <div className="max-w-2xl">
          <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
            03 · Culture & Standards
          </span>
          <h2
            id="values-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mt-3"
          >
            The Values Behind{" "}
            <span className="font-serif-accent italic font-semibold text-primary">
              Every Classroom.
            </span>
          </h2>
        </div>
        <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
          We measure success not only by top marks, but by the discipline,
          curiosity, and confidence our students carry forward.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Highlight Metric Tile */}
        <div className="vb-tile md:col-span-5 rounded-[2rem] bg-primary text-primary-foreground p-8 sm:p-10 flex flex-col justify-between shadow-xl shadow-primary/20">
          <span className="font-mono-meta text-xs uppercase tracking-widest text-primary-foreground/75">
            Commitment in Numbers
          </span>
          <div className="grid grid-cols-2 gap-6 my-8">
            <div>
              <p
                className="vb-counter font-display text-4xl sm:text-5xl font-extrabold"
                data-target="12"
                data-suffix="h"
              >
                12h
              </p>
              <p className="text-xs text-primary-foreground/80 mt-1">
                Daily Campus Access
              </p>
            </div>
            <div>
              <p
                className="vb-counter font-display text-4xl sm:text-5xl font-extrabold"
                data-target="100"
                data-suffix="%"
              >
                100%
              </p>
              <p className="text-xs text-primary-foreground/80 mt-1">
                Skill-Oriented Focus
              </p>
            </div>
          </div>
          <p className="text-sm text-primary-foreground/90 leading-relaxed">
            Open Saturday through Thursday from 10:00 AM to 10:00 PM at F.P.
            School, near Lauhati, Baidyapara, Rajarhat.
          </p>
        </div>

        {/* Campus Image Tile 1 */}
        <figure className="vb-tile md:col-span-7 rounded-[2rem] overflow-hidden border border-border/80 bg-card min-h-[260px] relative group">
          <img
            src={photoOne}
            alt="Collaborative learning moments at Institute of Knowledge"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
          />
          <figcaption className="absolute bottom-5 left-6 text-white">
            <p className="font-mono-meta text-[11px] uppercase tracking-widest text-white/75">
              Campus Atmosphere
            </p>
            <p className="font-display font-bold text-lg">
              Where Mentors & Learners Grow Together
            </p>
          </figcaption>
        </figure>

        {/* Four Value Cards */}
        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <article
                key={val.title}
                className="vb-tile p-7 rounded-3xl bg-card border border-border/80 hover:border-primary/45 transition-colors shadow-sm"
              >
                <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-foreground mb-2">
                  {val.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {val.desc}
                </p>
              </article>
            );
          })}
        </div>

        {/* Campus Image Tile 2 */}
        <figure className="vb-tile md:col-span-4 rounded-[2rem] overflow-hidden border border-border/80 bg-card min-h-[260px] relative group">
          <img
            src={photoTwo}
            alt="Student project achievements at Institute of Knowledge"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
          />
          <figcaption className="absolute bottom-5 left-5 right-5 text-white">
            <p className="font-mono-meta text-[11px] uppercase tracking-widest text-white/75">
              Practical Outcomes
            </p>
            <p className="font-display font-bold text-base">
              Real Projects. Real Confidence.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
};