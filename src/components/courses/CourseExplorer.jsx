import React, { useState, useEffect, useRef, useMemo } from "react";
import gsap from "gsap";
import {
  Search,
  Laptop,
  Palette,
  Scissors,
  MessageSquare,
  GraduationCap,
  ArrowUpRight,
  CheckCircle,
} from "lucide-react";
import { ALL_COURSES, COURSE_CATEGORIES } from "../../data/coursesData";

const CATEGORY_ICON = {
  computer: Laptop,
  creative: Palette,
  vocational: Scissors,
  language: MessageSquare,
  flagship: GraduationCap,
};

export const CourseExplorer = ({ onSelectCourse }) => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const gridRef = useRef(null);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_COURSES.filter((c) => {
      const matchesCat = activeCategory === "all" || c.category === activeCategory;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.shortDesc.toLowerCase().includes(q) ||
        c.outcome.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, query]);

  useEffect(() => {
    if (!gridRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".course-tile",
        { opacity: 0, y: 24, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          stagger: 0.04,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [activeCategory, query]);

  return (
    <section
      aria-labelledby="catalog-heading"
      className="py-20 md:py-28 px-6 bg-muted/35 border-y border-border/70"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
              02 · Complete Course Directory
            </span>
            <h2
              id="catalog-heading"
              className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mt-2"
            >
              Every Track at a{" "}
              <span className="font-serif-accent italic font-semibold text-primary">
                Glance.
              </span>
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              Available across{" "}
              <strong className="text-foreground">Certificate</strong>,{" "}
              <strong className="text-foreground">Diploma</strong>, and{" "}
              <strong className="text-foreground">Advance Diploma</strong> levels.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-80">
            <Search
              size={17}
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Tally, Web Design, DCA..."
              aria-label="Search courses"
              className="w-full pl-11 pr-4 py-3 rounded-full bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter courses by category"
          className="flex flex-wrap gap-2 mb-10"
        >
          {COURSE_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider transition-all duration-200 ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                    : "bg-card border border-border/80 text-foreground/75 hover:border-primary/50 hover:text-foreground"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Course Cards Grid */}
        {filteredCourses.length > 0 ? (
          <div
            ref={gridRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredCourses.map((course) => {
              const Icon = CATEGORY_ICON[course.category] || Laptop;
              return (
                <article
                  key={course.id}
                  itemScope
                  itemType="https://schema.org/Course"
                  className="course-tile group rounded-3xl bg-card border border-border/80 p-7 flex flex-col justify-between hover:border-primary/50 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className="w-11 h-11 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Icon size={20} aria-hidden="true" />
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {course.levels.map((lvl) => (
                          <span
                            key={lvl}
                            className="px-2.5 py-1 rounded-full bg-muted text-[11px] font-mono-meta font-medium text-foreground/80"
                          >
                            {lvl}
                          </span>
                        ))}
                      </div>
                    </div>

                    <h3
                      itemProp="name"
                      className="font-display text-lg font-bold text-foreground tracking-tight mb-2.5"
                    >
                      {course.title}
                    </h3>
                    <p
                      itemProp="description"
                      className="text-sm text-muted-foreground leading-relaxed mb-6"
                    >
                      {course.shortDesc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border/60 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/75">
                      <CheckCircle
                        size={14}
                        className="text-primary shrink-0"
                        aria-hidden="true"
                      />
                      {course.outcome}
                    </span>

                    <button
                      type="button"
                      onClick={() => onSelectCourse(course)}
                      aria-label={`Get admission details for ${course.title}`}
                      className="w-9 h-9 rounded-full bg-muted group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-colors shrink-0"
                    >
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 rounded-3xl bg-card border border-border">
            <p className="font-display font-bold text-lg text-foreground">
              No courses matched “{query}”
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("all");
              }}
              className="mt-4 px-5 py-2 rounded-full bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};