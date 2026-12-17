import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { SEOHead } from "../components/landing/SEOHead";
import { LandingNavbar } from "../components/landing/LandingNavbar";
import { GrandFooter } from "../components/landing/GrandFooter";

import { CoursesHero } from "../components/courses/CoursesHero";
import { FeaturedPrograms } from "../components/courses/FeaturedPrograms";
import { CourseExplorer } from "../components/courses/CourseExplorer";
import {
  AdmissionGuide,
  CourseQuickModal,
} from "../components/courses/AdmissionGuide";
import { ALL_COURSES } from "../data/coursesData";

gsap.registerPlugin(ScrollTrigger);

const COURSES_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Courses at Institute of Knowledge, Rajarhat",
  itemListElement: ALL_COURSES.map((course, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    item: {
      "@type": "Course",
      name: course.title,
      description: course.shortDesc,
      provider: {
        "@type": "EducationalOrganization",
        name: "Institute of Knowledge",
        sameAs: "https://instituteofknowledge.in",
      },
    },
  })),
};

export const CoursesBrief = () => {
  const progressBarRef = useRef(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lenis;
    let rafCallback;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on("scroll", ScrollTrigger.update);
      rafCallback = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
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
    });

    return () => {
      ctx.revert();
      if (lenis) {
        gsap.ticker.remove(rafCallback);
        lenis.destroy();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <SEOHead
        title="Courses | Computer, Spoken English, Tailoring & Baking — Institute of Knowledge"
        description="Explore ISO 9001:2015 & IAF certified courses at Institute of Knowledge, Rajarhat: DCA, DIT, Tally, Advance Excel, Graphic & Web Design, Digital Marketing, COM (₹1,200), 50-Day Spoken English, Ladies Tailoring (₹300/mo), and Cake Baking."
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(COURSES_SCHEMA) }}
      />

      {/* Scroll Progress Indicator */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary via-primary/80 to-primary origin-left scale-x-0 z-[60] pointer-events-none"
      />

      <LandingNavbar />

      <main>
        <CoursesHero />
        <FeaturedPrograms onSelectCourse={setSelectedCourse} />
        <CourseExplorer onSelectCourse={setSelectedCourse} />
        <AdmissionGuide />
      </main>

      <GrandFooter />

      <CourseQuickModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
      />
    </div>
  );
};

export default CoursesBrief;