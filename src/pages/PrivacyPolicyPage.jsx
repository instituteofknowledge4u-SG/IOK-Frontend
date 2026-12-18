import React from "react";
import { LegalPageLayout } from "../components/legal/LegalPageLayout";

const PRIVACY_HIGHLIGHTS = [
  {
    title: "Purpose-Limited Collection",
    desc: "We only collect details needed for course admissions, student portal access, attendance, and academic progress tracking.",
  },
  {
    title: "Zero Data Selling",
    desc: "Institute of Knowledge never sells, rents, or trades student or parent personal information to third-party marketers.",
  },
  {
    title: "Full Access & Correction",
    desc: "Students and guardians can request updates or deletion of personal records anytime via email or at our Rajarhat campus.",
  },
];

const PRIVACY_SECTIONS = [
  {
    id: "overview",
    title: "Introduction & Scope",
    paragraphs: [
      "Institute of Knowledge (Govt. Registered, ISO 9001:2015 & IAF Certified), located at F.P. School, near Lauhati, Baidyapara, Rajarhat, New Town, Kolkata – 700135, West Bengal, respects the privacy of every student, parent, guardian, and visitor using instituteofknowledge.in and our Learning Management System (LMS).",
      "This Privacy Policy explains what information we collect when you browse our website, submit an online admission inquiry, enroll in our courses, or sign in to the Student Dashboard, and how we safeguard that information in alignment with applicable Indian laws, including the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023.",
    ],
  },
  {
    id: "data-collected",
    title: "Information We Collect",
    paragraphs: [
      "We collect personal information strictly when you voluntarily provide it or when required to deliver educational services:",
    ],
    bullets: [
      {
        label: "Admission & Inquiry Details",
        text: "Full name, phone/WhatsApp number, email address, current educational level (such as Madhyamik, Higher Secondary, or Graduate), preferred batch timing, selected courses, and optional questions submitted through our Admissions page.",
      },
      {
        label: "Student Portal & Academic Records",
        text: "Login credentials, enrollment ID, attendance records, module progress, assessment scores, project submissions, and certificate verification data stored inside our Student Dashboard.",
      },
      {
        label: "Device & Preference Data",
        text: "Lightweight browser preferences stored locally on your device (such as your chosen Light, Dark, or System theme setting) and standard server logs required to keep the site fast and secure.",
      },
    ],
  },
  {
    id: "how-we-use",
    title: "How We Use Your Information",
    paragraphs: [
      "Information shared with Institute of Knowledge is used solely for genuine educational and administrative purposes:",
    ],
    bullets: [
      {
        label: "Admissions & Counseling",
        text: "Responding to course inquiries (Computer IT, Creative Design, COM, Spoken English, Ladies Tailoring, and Cake Baking), confirming batch schedules, and guiding students to the appropriate campus desk.",
      },
      {
        label: "Academic Delivery & Analytics",
        text: "Providing access to course materials, tracking learning milestones, generating academic reports, and issuing Govt. and private job-recognized course certificates.",
      },
      {
        label: "Important Notices",
        text: "Sharing class schedule updates, examination dates, holiday notices, and fee receipts via email, phone, WhatsApp, or the online Notice Board.",
      },
    ],
  },
  {
    id: "third-party-services",
    title: "Third-Party Services & Links",
    paragraphs: [
      "To provide a reliable digital experience, our website integrates select trusted third-party tools. Each operates under its own privacy standards:",
    ],
    bullets: [
      {
        label: "Email Delivery Providers",
        text: "Online admission requests are routed securely to our official inbox (instituteofknowledge4u@gmail.com) using encrypted form-mail transmission.",
      },
      {
        label: "Google Maps",
        text: "Our footer embeds an interactive Google Map to help visitors locate our Rajarhat campus. Interacting with the map may be subject to Google's Privacy Policy.",
      },
      {
        label: "WhatsApp & Social Platforms",
        text: "Clicking WhatsApp counseling buttons or social links (Facebook, Instagram, X) redirects you outside our website to those respective platforms.",
      },
    ],
  },
  {
    id: "minors-privacy",
    title: "Student & Minor Privacy",
    paragraphs: [
      "Many of our learners—including Madhyamik and Higher Secondary students enrolling in COM, Spoken English, or Diploma programs—are under 18 years of age.",
      "We encourage parents and legal guardians to oversee online admission submissions for minors. Final campus enrollment and certification for students under 18 require verification and consent from a parent or guardian at our Rajarhat office.",
    ],
  },
  {
    id: "security-retention",
    title: "Data Security & Retention",
    paragraphs: [
      "We employ secure cloud infrastructure, HTTPS encryption in transit, and restricted administrative access so student data is protected against unauthorized disclosure or misuse.",
      "Admission inquiries are retained only as long as needed for enrollment follow-up. Enrolled student academic and certificate records are maintained so we can verify credentials for employers or future academic institutions when requested.",
    ],
  },
  {
    id: "your-rights",
    title: "Your Privacy Rights",
    paragraphs: [
      "As a student, guardian, or website visitor, you have the right to:",
    ],
    bullets: [
      {
        label: "Access & Review",
        text: "Request a summary of the personal data we hold about you.",
      },
      {
        label: "Correction",
        text: "Request immediate correction of spelling errors in your name, phone number, or certificate records.",
      },
      {
        label: "Withdrawal & Erasure",
        text: "Opt out of informational messages or request deletion of non-mandatory inquiry records (excluding records we are legally required to retain for issued certificates and accounting).",
      },
    ],
  },
  {
    id: "contact-grievance",
    title: "Contact & Grievance Officer",
    paragraphs: [
      "If you have any questions about this Privacy Policy, wish to update your records, or want to raise a privacy concern, please reach out directly to our administration:",
    ],
    bullets: [
      { label: "Institute", text: "Institute of Knowledge" },
      {
        label: "Campus Address",
        text: "F.P. School, near Lauhati, Baidyapara, Rajarhat, New Town, WB 700135",
      },
      { label: "Email", text: "instituteofknowledge4u@gmail.com" },
      { label: "Phone / WhatsApp", text: "+91 7278957733 (Sat – Thu, 10:00 AM – 10:00 PM)" },
    ],
    note: "We may update this Privacy Policy periodically as we add new courses or portal features. Any changes take effect upon posting on this page with a revised 'Last Updated' date.",
  },
];

export const PrivacyPolicyPage = () => (
  <LegalPageLayout
    pageType="privacy"
    seoTitle="Privacy Policy | Institute of Knowledge — Rajarhat, New Town"
    seoDescription="Read how Institute of Knowledge collects, uses, and safeguards student, parent, and visitor information across our website, online admissions, and LMS portal."
    canonicalUrl="https://instituteofknowledge.in/privacy-policy"
    badge="Legal · Data Protection"
    title="Privacy"
    accentWord="Policy."
    subtitle="Transparency and student trust come first. Here is a clear breakdown of how Institute of Knowledge handles your personal and academic information."
    lastUpdated="December 2026"
    highlights={PRIVACY_HIGHLIGHTS}
    sections={PRIVACY_SECTIONS}
  />
);

export default PrivacyPolicyPage;