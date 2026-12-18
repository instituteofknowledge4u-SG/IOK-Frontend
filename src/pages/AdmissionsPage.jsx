import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  MessageCircle,
  Mail,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

import { SEOHead } from "../components/landing/SEOHead";
import { LandingNavbar } from "../components/landing/LandingNavbar";
import { GrandFooter } from "../components/landing/GrandFooter";
import { CoursePicker } from "../components/admissions/CoursePicker";
import { AdmissionDossier } from "../components/admissions/AdmissionDossier";
import { ALL_COURSES } from "../data/coursesData";
import {
  OWNER_EMAIL,
  generateReferenceId,
  sendAdmissionEmail,
} from "../services/admissionMailer";

gsap.registerPlugin(ScrollTrigger);

const EDUCATION_OPTIONS = [
  "Madhyamik (Class 10 / Appearing)",
  "Higher Secondary (Class 12 / Appearing)",
  "Undergraduate / Graduate",
  "Working Professional / Homemaker",
  "Other",
];

const BATCH_SLOTS = [
  "Morning (10:00 AM – 1:00 PM)",
  "Afternoon (2:00 PM – 5:00 PM)",
  "Evening (5:30 PM – 9:30 PM)",
  "Flexible / Any Slot",
];

const ADMISSIONS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Admissions — Institute of Knowledge, Rajarhat",
  url: "https://instituteofknowledge.in/admissions",
  description:
    "Submit your online admission request for ISO 9001:2015 & IAF certified Computer, Spoken English, Ladies Tailoring, and Cake Baking courses at Institute of Knowledge.",
};

export const AdmissionsPage = () => {
  const [searchParams] = useSearchParams();
  const progressBarRef = useRef(null);
  const heroRef = useRef(null);

  // Map of { [courseId]: { ...course, chosenLevel } }
  const [selectedMap, setSelectedMap] = useState(() => {
    const preId = searchParams.get("course");
    const found = ALL_COURSES.find((c) => c.id === preId);
    return found ? { [found.id]: { ...found, chosenLevel: found.levels[0] } } : {};
  });

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    education: EDUCATION_OPTIONS[0],
    batchTime: BATCH_SLOTS[0],
    message: "",
    botcheck: "", // Hidden anti-spam honeypot
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [submitResult, setSubmitResult] = useState(null);
  const [serverError, setServerError] = useState("");

  const selectedCourses = useMemo(() => Object.values(selectedMap), [selectedMap]);

  // Show smart hint for ₹1,200 COM offer when Madhyamik/HS is selected
  const eligibleForCom =
    (formData.education.includes("Madhyamik") ||
      formData.education.includes("Higher Secondary")) &&
    !selectedMap["com-catalog"];

  // Lenis + GSAP entrance
  useEffect(() => {
    window.scrollTo(0, 0);
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lenis;
    let rafCallback;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      rafCallback = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        gsap.fromTo(
          ".adm-reveal",
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.08,
            ease: "power3.out",
          }
        );
      }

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
    }, heroRef);

    return () => {
      ctx.revert();
      if (lenis) {
        gsap.ticker.remove(rafCallback);
        lenis.destroy();
      }
    };
  }, []);

  const handleToggleCourse = (course, forcedLevel) => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      if (next[course.id] && !forcedLevel) {
        delete next[course.id];
      } else {
        next[course.id] = {
          ...course,
          chosenLevel: forcedLevel || course.levels[0],
        };
      }
      return next;
    });
    setErrors((e) => ({ ...e, courses: undefined }));
  };

  const handleChangeLevel = (courseId, level) => {
    setSelectedMap((prev) => ({
      ...prev,
      [courseId]: { ...prev[courseId], chosenLevel: level },
    }));
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (selectedCourses.length === 0) {
      nextErrors.courses = "Please select at least one course to apply for.";
    }
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = "Enter your full name.";
    }
    const cleanPhone = formData.phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      nextErrors.phone = "Enter a valid 10-digit phone or WhatsApp number.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = "Enter a valid email address so we can reply to you.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setStatus("submitting");
    const referenceId = generateReferenceId();

    try {
      const result = await sendAdmissionEmail({
        referenceId,
        formData,
        selectedCourses,
      });

      // If running in mailto fallback mode, trigger user's email client automatically
      if (result.mode === "mailto" && result.mailtoUrl) {
        window.location.href = result.mailtoUrl;
      }

      setSubmitResult(result);
      setStatus("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setServerError(
        err.message ||
          "Could not send email right now. Please try again or contact us directly."
      );
      setStatus("error");
    }
  };

  const resetForm = () => {
    setSelectedMap({});
    setFormData({
      fullName: "",
      phone: "",
      email: "",
      education: EDUCATION_OPTIONS[0],
      batchTime: BATCH_SLOTS[0],
      message: "",
      botcheck: "",
    });
    setErrors({});
    setServerError("");
    setSubmitResult(null);
    setStatus("idle");
  };

  const whatsappSummaryUrl = useMemo(() => {
    if (!submitResult) return "#";
    const list = selectedCourses
      .map((c) => `${c.title} (${c.chosenLevel})`)
      .join(", ");
    const msg = encodeURIComponent(
      `Hello Institute of Knowledge! I just submitted an admission request.\nRef ID: ${submitResult.referenceId}\nName: ${formData.fullName}\nPhone: ${formData.phone}\nCourses: ${list}`
    );
    return `https://wa.me/917278957733?text=${msg}`;
  }, [submitResult, formData, selectedCourses]);

  return (
    <div
      ref={heroRef}
      className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary"
    >
      <SEOHead
        title="Online Admissions | Institute of Knowledge — Rajarhat, New Town"
        description="Apply online for ISO 9001:2015 & IAF certified Computer, Spoken English, Ladies Tailoring, and Cake Baking courses at Institute of Knowledge."
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ADMISSIONS_SCHEMA) }}
      />

      {/* Scroll Progress Bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary via-primary/80 to-primary origin-left scale-x-0 z-[60] pointer-events-none"
      />

      <LandingNavbar />

      <main className="relative pt-32 pb-24 px-6 bg-architectural-grid overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[44rem] h-[20rem] rounded-full bg-primary/15 blur-[120px]"
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header */}
          <div className="adm-reveal max-w-3xl mb-12 md:mb-16 space-y-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card/90 border border-border/80 font-mono-meta text-[11px] uppercase tracking-widest text-primary">
              <Sparkles size={13} aria-hidden="true" />
              Admissions Open · Direct Owner Review
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.06]">
              Start Your{" "}
              <span className="font-serif-accent italic font-semibold text-primary">
                Admission
              </span>{" "}
              Request.
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl">
              Choose your preferred courses below, review their brief
              descriptions, and send your admission request directly to our
              institute director at{" "}
              <strong className="text-foreground">{OWNER_EMAIL}</strong>.
            </p>
          </div>

          {/* SUCCESS STATE */}
          {status === "success" && submitResult ? (
            <section
              aria-live="polite"
              className="max-w-2xl mx-auto rounded-[2.25rem] border border-primary/30 bg-card/95 backdrop-blur-xl p-8 sm:p-12 shadow-2xl text-center space-y-6"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle2 size={34} />
              </div>

              <div>
                <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
                  Reference ID · {submitResult.referenceId}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground mt-2">
                  {submitResult.mode === "mailto"
                    ? "Your Email Draft Is Ready!"
                    : "Admission Request Sent!"}
                </h2>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  {submitResult.mode === "mailto"
                    ? `Please click Send in your email app to deliver your request to ${OWNER_EMAIL}, or share it immediately via WhatsApp below.`
                    : `Thank you, ${formData.fullName}. Your selected courses and contact details have been emailed directly to ${OWNER_EMAIL}. Our counseling desk will reach out shortly.`}
                </p>
              </div>

              <div className="text-left p-5 rounded-2xl bg-muted/60 border border-border/70 space-y-2 text-xs">
                <p className="font-display font-bold text-foreground text-sm">
                  Requested Courses ({selectedCourses.length}):
                </p>
                <ul className="space-y-1 text-muted-foreground">
                  {selectedCourses.map((c) => (
                    <li key={c.id}>
                      • <strong className="text-foreground">{c.title}</strong> —{" "}
                      {c.chosenLevel}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                {submitResult.mode === "mailto" && submitResult.mailtoUrl && (
                  <a
                    href={submitResult.mailtoUrl}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3.5 rounded-full font-display font-bold text-xs uppercase tracking-wider shadow-lg shadow-primary/25"
                  >
                    <Mail size={15} /> Open Email Client
                  </a>
                )}
                <a
                  href={whatsappSummaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3.5 rounded-full font-display font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <MessageCircle size={15} /> Send Copy on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-muted hover:bg-muted/80 text-foreground font-display font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <RotateCcw size={14} /> New Application
                </button>
              </div>
            </section>
          ) : (
            /* MAIN 2-COLUMN APPLICATION WORKSPACE */
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left 7 Columns: Course Picker + Student Details Form */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="adm-reveal lg:col-span-7 rounded-[2.25rem] border border-border/80 bg-card/90 backdrop-blur-xl p-6 sm:p-10 shadow-xl space-y-10"
              >
                {/* Hidden Honeypot Anti-Spam Field */}
                <input
                  type="text"
                  name="botcheck"
                  value={formData.botcheck}
                  onChange={handleFieldChange}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                {/* Step 1: Course Selection with Brief Descriptions */}
                <CoursePicker
                  selectedMap={selectedMap}
                  onToggleCourse={handleToggleCourse}
                  onChangeLevel={handleChangeLevel}
                  error={errors.courses}
                />

                <hr className="border-border/70" />

                {/* Step 2: Student Details */}
                <div className="space-y-6">
                  <div>
                    <span className="font-mono-meta text-[11px] uppercase tracking-widest text-primary">
                      Step 02 · Student Information
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-foreground mt-1">
                      Your Contact & Academic Details
                    </h2>
                  </div>

                  {/* Smart Madhyamik/HS COM Offer Banner */}
                  {eligibleForCom && (
                    <div className="p-4 rounded-2xl bg-primary/10 border border-primary/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs">
                        <p className="font-display font-bold text-foreground">
                          Madhyamik & HS Special Offer Available!
                        </p>
                        <p className="text-muted-foreground mt-0.5">
                          You qualify for our 100% Job & Office Oriented Course
                          (COM) at just ₹1,200 total.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const com = ALL_COURSES.find(
                            (c) => c.id === "com-catalog"
                          );
                          if (com) handleToggleCourse(com);
                        }}
                        className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-[11px] font-display font-bold uppercase tracking-wider shrink-0 hover:brightness-110"
                      >
                        + Add COM (₹1,200)
                      </button>
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="fullName"
                        className="block text-xs font-semibold text-foreground"
                      >
                        Student Full Name *
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={handleFieldChange}
                        placeholder="e.g. Ananya Sen"
                        className={`w-full px-4 py-3 rounded-xl bg-background border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                          errors.fullName ? "border-destructive" : "border-border"
                        }`}
                      />
                      {errors.fullName && (
                        <p className="text-xs text-destructive">{errors.fullName}</p>
                      )}
                    </div>

                    {/* Phone / WhatsApp */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="phone"
                        className="block text-xs font-semibold text-foreground"
                      >
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={handleFieldChange}
                        placeholder="+91 98XXXXXXXX"
                        className={`w-full px-4 py-3 rounded-xl bg-background border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                          errors.phone ? "border-destructive" : "border-border"
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-xs text-destructive">{errors.phone}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="email"
                        className="block text-xs font-semibold text-foreground"
                      >
                        Student Email Address *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleFieldChange}
                        placeholder="you@example.com"
                        className={`w-full px-4 py-3 rounded-xl bg-background border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                          errors.email ? "border-destructive" : "border-border"
                        }`}
                      />
                      {errors.email && (
                        <p className="text-xs text-destructive">{errors.email}</p>
                      )}
                    </div>

                    {/* Education Level */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="education"
                        className="block text-xs font-semibold text-foreground"
                      >
                        Current Education Level
                      </label>
                      <select
                        id="education"
                        name="education"
                        value={formData.education}
                        onChange={handleFieldChange}
                        className="w-full px-4 py-3 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                      >
                        {EDUCATION_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Preferred Batch Timing */}
                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-foreground">
                      Preferred Batch Timing (Sat – Thu)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {BATCH_SLOTS.map((slot) => {
                        const active = formData.batchTime === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() =>
                              setFormData((p) => ({ ...p, batchTime: slot }))
                            }
                            className={`px-4 py-2.5 rounded-xl border text-xs font-medium text-left transition-all ${
                              active
                                ? "bg-primary/10 border-primary text-primary font-semibold"
                                : "bg-background border-border text-muted-foreground hover:border-primary/40"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Additional Notes */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="message"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Additional Questions or Notes (Optional)
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={3}
                      value={formData.message}
                      onChange={handleFieldChange}
                      placeholder="Ask about batch start dates, fee installments, or syllabus details..."
                      className="w-full px-4 py-3 rounded-xl bg-background border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                    />
                  </div>
                </div>

                {/* Error Alert */}
                {status === "error" && serverError && (
                  <div
                    role="alert"
                    className="p-4 rounded-2xl bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2.5"
                  >
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{serverError}</span>
                  </div>
                )}

                {/* Submit Bar */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-primary shrink-0" />
                    Sent securely to {OWNER_EMAIL}
                  </p>

                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="inline-flex items-center justify-center gap-2.5 bg-primary text-primary-foreground px-8 py-4 rounded-full font-display font-bold text-sm uppercase tracking-wider shadow-xl shadow-primary/30 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Sending Request...
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        Submit Admission Request
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Right 5 Columns: Sticky 3D Live Dossier */}
              <div className="adm-reveal lg:col-span-5">
                <AdmissionDossier
                  selectedCourses={selectedCourses}
                  onRemoveCourse={handleToggleCourse}
                />
              </div>
            </div>
          )}

          {/* Cross-link back to full Courses page */}
          <div className="mt-14 text-center">
            <Link
              to="/courses-brief"
              className="font-mono-meta text-xs uppercase tracking-widest text-muted-foreground hover:text-primary underline underline-offset-4 transition-colors"
            >
              ← Compare All 18 Courses & Fee Highlights
            </Link>
          </div>
        </div>
      </main>

      <GrandFooter />
    </div>
  );
};

export default AdmissionsPage;