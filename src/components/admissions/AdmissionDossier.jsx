import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  X,
  Building2,
  ShieldCheck,
  Phone,
  Mail,
  Clock,
  BookOpen,
} from "lucide-react";
import { OWNER_EMAIL, OWNER_PHONE } from "../../services/admissionMailer";

export const AdmissionDossier = ({ selectedCourses, onRemoveCourse }) => {
  const cardRef = useRef(null);

  // Subtle 3D spatial tilt matching the landing page aesthetic
  useEffect(() => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rX = gsap.quickTo(el, "rotateX", { duration: 0.5, ease: "power3.out" });
    const rY = gsap.quickTo(el, "rotateY", { duration: 0.5, ease: "power3.out" });

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      rY(((e.clientX - rect.left) / rect.width - 0.5) * 8);
      rX(-((e.clientY - rect.top) / rect.height - 0.5) * 8);
    };
    const onLeave = () => {
      rX(0);
      rY(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const hasVocational = selectedCourses.some((c) => c.category === "vocational");
  const hasComputerOrLang = selectedCourses.some((c) => c.category !== "vocational");

  return (
    <aside className="lg:sticky lg:top-28 space-y-6">
      <div className="scene-3d">
        <div
          ref={cardRef}
          className="preserve-3d rounded-[2rem] border border-border/80 bg-card/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-primary/5 will-change-transform"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-5 border-b border-border/70">
            <div>
              <span className="font-mono-meta text-[10px] uppercase tracking-widest text-primary">
                Live Request Summary
              </span>
              <h2 className="font-display text-lg font-extrabold text-foreground mt-0.5">
                Your Selected Program(s)
              </h2>
            </div>
            <span className="w-9 h-9 rounded-full bg-primary/10 text-primary font-mono-meta text-sm font-bold flex items-center justify-center">
              {selectedCourses.length}
            </span>
          </div>

          {/* Selected Courses List with Brief Descriptions */}
          <div className="py-5 space-y-3.5 max-h-[300px] overflow-y-auto">
            {selectedCourses.length === 0 ? (
              <div className="py-8 text-center rounded-2xl border border-dashed border-border bg-muted/30 px-4">
                <BookOpen
                  size={24}
                  className="mx-auto text-muted-foreground/60 mb-2"
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold text-foreground/80">
                  No courses selected yet
                </p>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Pick one or more courses on the left to preview their details
                  here before emailing your request.
                </p>
              </div>
            ) : (
              selectedCourses.map((course) => (
                <div
                  key={course.id}
                  className="p-4 rounded-2xl bg-muted/50 border border-border/70 relative group"
                >
                  <button
                    type="button"
                    onClick={() => onRemoveCourse(course)}
                    aria-label={`Remove ${course.title}`}
                    className="absolute top-3 right-3 w-6 h-6 rounded-full bg-background border border-border text-muted-foreground hover:text-destructive hover:border-destructive flex items-center justify-center transition-colors"
                  >
                    <X size={12} />
                  </button>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-primary/15 text-primary font-mono-meta text-[10px] font-semibold mb-1.5">
                    {course.chosenLevel || course.levels[0]}
                  </span>
                  <h3 className="font-display font-bold text-sm text-foreground pr-6">
                    {course.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                    {course.shortDesc}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Auto-Detected Campus Desk Hint */}
          {selectedCourses.length > 0 && (
            <div className="p-4 rounded-2xl bg-primary/[0.06] border border-primary/20 space-y-1.5 mb-5">
              <p className="flex items-center gap-2 text-xs font-display font-bold text-foreground">
                <Building2 size={15} className="text-primary shrink-0" />
                Assigned Counseling Desk
              </p>
              {hasComputerOrLang && (
                <p className="text-[11px] text-muted-foreground">
                  • 2nd Floor — I.K. Computer Centre (IT, COM & Spoken English)
                </p>
              )}
              {hasVocational && (
                <p className="text-[11px] text-muted-foreground">
                  • Ground Floor — Creative Ladies Tailors (Tailoring & Baking)
                </p>
              )}
            </div>
          )}

          {/* Direct Owner Recipient Info */}
          <div className="pt-5 border-t border-border/70 space-y-2.5 text-xs text-muted-foreground">
            <p className="flex items-center gap-2 text-foreground font-semibold">
              <ShieldCheck size={15} className="text-primary shrink-0" />
              Direct to Institute Owner Inbox
            </p>
            <p className="flex items-center gap-2 break-all">
              <Mail size={14} className="text-primary shrink-0" />
              <span>{OWNER_EMAIL}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone size={14} className="text-primary shrink-0" />
              <a
                href={`tel:${OWNER_PHONE.replace(/\s+/g, "")}`}
                className="hover:text-primary transition-colors"
              >
                {OWNER_PHONE}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Clock size={14} className="text-primary shrink-0" />
              <span>Sat – Thu: 10:00 AM – 10:00 PM (Fri Closed)</span>
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};