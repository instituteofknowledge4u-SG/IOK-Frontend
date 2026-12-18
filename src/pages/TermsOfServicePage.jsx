import React from "react";
import { LegalPageLayout } from "../components/legal/LegalPageLayout";

const TERMS_HIGHLIGHTS = [
  {
    title: "Transparent Enrollment",
    desc: "Online admission requests reserve counseling priority; formal enrollment completes upon document verification and fee confirmation at campus.",
  },
  {
    title: "Authentic Certification",
    desc: "ISO 9001:2015 & IAF certified diplomas and certificates are awarded upon completing required attendance, practicals, and assessments.",
  },
  {
    title: "Respectful Learning Space",
    desc: "Students agree to uphold academic honesty, protect LMS login credentials, and care for campus computers, tailoring machines, and baking labs.",
  },
];

const TERMS_SECTIONS = [
  {
    id: "acceptance",
    title: "Acceptance of Terms",
    paragraphs: [
      "By accessing or using the Institute of Knowledge website (instituteofknowledge.in), submitting an admission request, logging into the Student Dashboard, or enrolling in any classroom or vocational program, you agree to be bound by these Terms of Service.",
      "If you are under 18 years of age, you confirm that your parent or legal guardian has reviewed and agreed to these terms on your behalf.",
    ],
  },
  {
    id: "admissions-eligibility",
    title: "Admissions & Program Eligibility",
    paragraphs: [
      "Submitting an online admission form sends a formal inquiry to our administration but does not automatically guarantee seat allotment until verified at our campus desk.",
    ],
    bullets: [
      {
        label: "Verification Desks",
        text: "Computer IT, Creative Design, COM, and Spoken English admissions are finalized at the 2nd Floor (I.K. Computer Centre). Ladies Tailoring and Cake Baking admissions are finalized at the Ground Floor (Creative Ladies Tailors).",
      },
      {
        label: "Special Track Eligibility",
        text: "Promotional programs such as the 100% Job & Office Oriented Course (COM at ₹1,200) are exclusively reserved for eligible Madhyamik (Class 10) and Higher Secondary (Class 12) students upon presenting valid school/board ID.",
      },
      {
        label: "Accurate Information",
        text: "Students must provide accurate legal names and contact details, as these details appear on official attendance registers and final certificates.",
      },
    ],
  },
  {
    id: "fees-and-batches",
    title: "Course Fees, Schedules & Refunds",
    paragraphs: [
      "Institute of Knowledge strives to keep career and vocational education affordable and transparent:",
    ],
    bullets: [
      {
        label: "Published Fee Structure",
        text: "Indicative fees displayed on our website or promotional banners (such as ₹1,200 total for COM or ₹300/month for Ladies Tailoring) are subject to current batch terms confirmed at the time of admission.",
      },
      {
        label: "Timely Payments",
        text: "Monthly or installment-based tuition fees should be paid on schedule to maintain uninterrupted classroom, lab, and LMS portal access.",
      },
      {
        label: "Batch Timings",
        text: "Regular institute hours run Saturday through Thursday from 10:00 AM to 10:00 PM (closed on Fridays). The institute reserves the right to reschedule classes on public holidays or due to unavoidable circumstances with prior notice.",
      },
      {
        label: "Refund & Transfer Policy",
        text: "Admission and registration fees are generally non-refundable once classes commence. Any exceptional fee adjustment or batch transfer request must be submitted in writing to the institute management for review.",
      },
    ],
  },
  {
    id: "certification-attendance",
    title: "Attendance, Assessments & Certification",
    paragraphs: [
      "Institute of Knowledge is a Government Registered, ISO 9001:2015 & IAF Certified training institute whose certificates are designed to support government and private job applications.",
    ],
    bullets: [
      {
        label: "Completion Requirements",
        text: "Certificates, Diplomas, and Advance Diplomas are issued strictly to students who fulfill minimum attendance requirements, complete practical lab assignments, and pass scheduled evaluations.",
      },
      {
        label: "No Job Guarantee Representation",
        text: "While our curricula are 100% job- and skill-oriented with dedicated career guidance, final employment outcomes depend on individual merit, interview performance, and external employer criteria.",
      },
    ],
  },
  {
    id: "student-portal",
    title: "Student Dashboard & Acceptable Use",
    paragraphs: [
      "Enrolled students granted access to our online Student Dashboard and Learning Management System agree to:",
    ],
    bullets: [
      {
        label: "Account Security",
        text: "Keep login credentials private and notify administration immediately if unauthorized access is suspected.",
      },
      {
        label: "Proper Conduct",
        text: "Avoid attempting to disrupt, scrape, reverse-engineer, or submit spam/automated requests through the admissions portal or website.",
      },
      {
        label: "Campus Equipment Care",
        text: "Handle computer workstations, software setups, tailoring machines, and baking kitchen equipment responsibly during practical training sessions.",
      },
    ],
  },
  {
    id: "intellectual-property",
    title: "Intellectual Property & Study Material",
    paragraphs: [
      "All course syllabi, digital notes, practice exercises, website designs, logos, and branding displayed on instituteofknowledge.in belong to Institute of Knowledge or its licensed partners.",
      "Study materials provided to enrolled students are licensed for personal educational use only and may not be commercially resold, redistributed, or republished without written consent.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of Liability",
    paragraphs: [
      "We work continuously to keep our website, notice board, and Student Dashboard accurate and available. However, the website is provided on an 'as-is' basis, and Institute of Knowledge is not liable for temporary technical downtime, third-party internet outages, or external website content linked from our pages.",
    ],
  },
  {
    id: "governing-law",
    title: "Governing Law & Contact",
    paragraphs: [
      "These Terms of Service are governed by the laws of India. Any disputes arising out of website use or institute enrollment shall fall under the exclusive jurisdiction of the competent courts in Kolkata / North 24 Parganas, West Bengal.",
      "For clarification on any clause above, contact us at instituteofknowledge4u@gmail.com, call +91 7278957733, or visit F.P. School, near Lauhati, Baidyapara, Rajarhat, New Town, WB 700135.",
    ],
    note: "Institute of Knowledge reserves the right to revise these Terms of Service to reflect new courses, regulatory updates, or operational policies. Continued use of our services implies acceptance of the updated terms.",
  },
];

export const TermsOfServicePage = () => (
  <LegalPageLayout
    pageType="terms"
    seoTitle="Terms of Service | Institute of Knowledge — Rajarhat, New Town"
    seoDescription="Review the Terms of Service for Institute of Knowledge covering admissions, course fees, certification requirements, LMS portal usage, and campus policies."
    canonicalUrl="https://instituteofknowledge.in/terms-of-service"
    badge="Legal · Terms & Conditions"
    title="Terms of"
    accentWord="Service."
    subtitle="Clear, fair guidelines governing website usage, online admissions, classroom & vocational training, and Student Dashboard access at Institute of Knowledge."
    lastUpdated="December 2026"
    highlights={TERMS_HIGHLIGHTS}
    sections={TERMS_SECTIONS}
  />
);

export default TermsOfServicePage;