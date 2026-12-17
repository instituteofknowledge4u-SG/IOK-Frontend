import React, { useEffect } from "react";
import { Phone, Mail, MapPin, Building2, X, MessageCircle } from "lucide-react";

export const AdmissionGuide = () => (
  <section
    aria-labelledby="admission-guide-heading"
    className="py-20 md:py-24 px-6 max-w-7xl mx-auto"
  >
    <div className="rounded-[2.25rem] border border-border/80 bg-card p-8 sm:p-12 shadow-xl grid lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7 space-y-4">
        <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
          03 · Admission Notice
        </span>
        <h2
          id="admission-guide-heading"
          className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground"
        >
          Visit Our Campus Desks for Instant Enrollment
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          For admissions, batch timings, and syllabus counseling, visit either of
          our dedicated campus desks at{" "}
          <strong className="text-foreground">
            Lauhati Baidyapara More, Rajarhat, Kolkata – 700135
          </strong>
          :
        </p>

        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-muted/60 border border-border/70 flex items-start gap-3">
            <Building2 size={18} className="text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-bold text-sm text-foreground">
                2nd Floor — Computer & IT Desk
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                I.K. Computer Centre (All IT, COM & Spoken English Courses)
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-muted/60 border border-border/70 flex items-start gap-3">
            <Building2 size={18} className="text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-bold text-sm text-foreground">
                Ground Floor — Tailoring Desk
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Creative Ladies Tailors (Tailoring & Cake Baking Courses)
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col gap-3 lg:pl-6 lg:border-l border-border/70">
        <a
          href="tel:+917278957733"
          className="w-full inline-flex items-center justify-center gap-2.5 bg-primary text-primary-foreground py-4 px-6 rounded-2xl font-display font-bold text-sm uppercase tracking-wider shadow-lg shadow-primary/25 hover:brightness-110 transition-all"
        >
          <Phone size={17} /> Call +91 7278957733
        </a>
        <a
          href="https://wa.me/917278957733?text=Hello%20Institute%20of%20Knowledge%2C%20I%20want%20to%20know%20more%20about%20your%20courses."
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white py-4 px-6 rounded-2xl font-display font-bold text-sm uppercase tracking-wider transition-all"
        >
          <MessageCircle size={17} /> WhatsApp Counseling
        </a>
        <a
          href="mailto:instituteofknowledge4u@gmail.com"
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-muted/70 hover:bg-muted text-xs font-medium text-foreground/80 transition-colors"
        >
          <Mail size={15} className="text-primary" />
          instituteofknowledge4u@gmail.com
        </a>
      </div>
    </div>
  </section>
);

export const CourseQuickModal = ({ course, onClose }) => {
  useEffect(() => {
    if (!course) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [course, onClose]);

  if (!course) return null;

  const waText = encodeURIComponent(
    `Hello Institute of Knowledge, I would like admission & fee details for the "${course.title}" course.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-course-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-[2rem] bg-card border border-border shadow-2xl p-7 sm:p-9 space-y-5"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close course modal"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-foreground"
        >
          <X size={18} />
        </button>

        <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
          Course Overview & Admission
        </span>

        <h3
          id="modal-course-title"
          className="font-display text-2xl font-extrabold text-foreground pr-8"
        >
          {course.title}
        </h3>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {course.summary || course.shortDesc}
        </p>

        <div className="p-4 rounded-2xl bg-muted/60 border border-border/70 text-xs text-muted-foreground space-y-1.5">
          <p className="flex items-center gap-2 text-foreground font-semibold">
            <MapPin size={14} className="text-primary shrink-0" />
            Lauhati Baidyapara More, Rajarhat, Kolkata – 700135
          </p>
          <p>
            • Computer / Spoken English Desk: 2nd Floor (I.K. Computer Centre)
          </p>
          <p>• Tailoring / Baking Desk: Ground Floor (Creative Ladies Tailors)</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={`https://wa.me/917278957733?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-5 rounded-full font-display font-bold text-xs uppercase tracking-wider transition-colors"
          >
            <MessageCircle size={16} /> Enquire on WhatsApp
          </a>
          <a
            href="tel:+917278957733"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3.5 px-5 rounded-full font-display font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all"
          >
            <Phone size={15} /> Call Now
          </a>
        </div>
      </div>
    </div>
  );
};