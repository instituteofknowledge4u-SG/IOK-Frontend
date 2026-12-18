import React, { useMemo, useState } from "react";
import {
  Check,
  Search,
  Sparkles,
  Laptop,
  Palette,
  Scissors,
  MessageSquare,
  GraduationCap,
} from "lucide-react";
import { ALL_COURSES, COURSE_CATEGORIES } from "../../data/coursesData";

const CATEGORY_ICON = {
  computer: Laptop,
  creative: Palette,
  vocational: Scissors,
  language: MessageSquare,
  flagship: GraduationCap,
};

export const CoursePicker = ({
  selectedMap,
  onToggleCourse,
  onChangeLevel,
  error,
}) => {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_COURSES.filter((course) => {
      const catOk = category === "all" || course.category === category;
      const queryOk =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.shortDesc.toLowerCase().includes(q) ||
        course.outcome.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [category, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="font-mono-meta text-[11px] uppercase tracking-widest text-primary">
            Step 01 · Course Selection
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-foreground mt-1">
            Select Your Course(s)
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Click one or more programs to inspect brief details and add them to
            your admission request.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter courses..."
            aria-label="Filter available courses"
            className="w-full pl-9 pr-3.5 py-2.5 rounded-full bg-background border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Course categories"
        className="flex flex-wrap gap-1.5"
      >
        {COURSE_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-display font-bold uppercase tracking-wider transition-all ${
                active
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                  : "bg-muted/70 text-foreground/75 hover:bg-muted hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Selectable Course Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[430px] overflow-y-auto pr-1">
        {filtered.map((course) => {
          const isSelected = Boolean(selectedMap[course.id]);
          const chosenLevel = selectedMap[course.id]?.chosenLevel || course.levels[0];
          const Icon = CATEGORY_ICON[course.category] || Laptop;

          return (
            <div
              key={course.id}
              role="checkbox"
              tabIndex={0}
              aria-checked={isSelected}
              onClick={() => onToggleCourse(course)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggleCourse(course);
                }
              }}
              className={`group relative rounded-2xl border p-4 cursor-pointer transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? "bg-primary/[0.07] border-primary shadow-md shadow-primary/10"
                  : "bg-background/70 border-border/80 hover:border-primary/45 hover:bg-card"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    <Icon size={17} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-foreground leading-snug">
                      {course.title}
                    </h3>
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-primary">
                      {course.outcome}
                    </span>
                  </div>
                </div>

                {/* Selection Checkbox Indicator */}
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                    isSelected
                      ? "bg-primary border-primary text-primary-foreground scale-105"
                      : "border-border bg-card"
                  }`}
                >
                  {isSelected && <Check size={12} strokeWidth={3} />}
                </span>
              </div>

              {/* Brief Course Description */}
              <p className="text-xs text-muted-foreground leading-relaxed mt-3">
                {course.shortDesc}
              </p>

              {/* Track / Level Selector */}
              <div
                className="mt-3 pt-2.5 border-t border-border/60 flex flex-wrap items-center gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                {course.levels.map((lvl) => {
                  const activeLvl = isSelected && chosenLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        if (!isSelected) onToggleCourse(course, lvl);
                        else onChangeLevel(course.id, lvl);
                      }}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-mono-meta font-semibold transition-colors ${
                        activeLvl
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground/75 hover:bg-primary/15 hover:text-primary"
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-6 rounded-2xl border border-dashed border-border">
          No courses match “{search}”. Try clearing your filter.
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-destructive flex items-center gap-1.5">
          <Sparkles size={13} /> {error}
        </p>
      )}
    </div>
  );
};