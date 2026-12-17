export const COURSE_CATEGORIES = [
  { id: "all", label: "All Courses" },
  { id: "flagship", label: "Special Offers" },
  { id: "computer", label: "Computer & IT" },
  { id: "creative", label: "Design & Digital" },
  { id: "vocational", label: "Tailoring & Baking" },
  { id: "language", label: "Spoken English" },
];

export const FEATURED_PROGRAMS = [
  {
    id: "com-special",
    category: "flagship",
    badge: "Madhyamik & HS Exclusive",
    title: "Job & Office Oriented Course (COM)",
    price: "₹1,200",
    priceUnit: "One-Time Fee",
    duration: "Job-Ready Track",
    trainerNote: "100% Office & Career Focused",
    summary:
      "Tailored specifically for Madhyamik and Higher Secondary students to build complete office automation, documentation, and workplace computer fluency.",
    highlights: [
      "MS Office Suite & Spreadsheet Mastery",
      "Official Documentation & Data Handling",
      "Govt. & Private Job-Accepted Certificate",
    ],
    accent: "from-primary/20 via-primary/5 to-transparent",
  },
  {
    id: "spoken-english-50",
    category: "language",
    badge: "50-Day Intensive",
    title: "Speak English Fluently & Confidently",
    price: "50 Days",
    priceUnit: "Fast-Track Batch",
    duration: "50 Days",
    trainerNote: "Interactive Spoken Practice",
    summary:
      "Eliminate hesitation and build natural spoken fluency, pronunciation clarity, and interview confidence in just 50 structured days.",
    highlights: [
      "Daily Conversation & Public Speaking Drills",
      "Grammar for Real-World Communication",
      "Interview & Workplace Confidence Coaching",
    ],
    accent: "from-amber-500/20 via-amber-500/5 to-transparent",
  },
  {
    id: "ladies-tailoring",
    category: "vocational",
    badge: "Skill India Certified Experts",
    title: "Ladies Tailoring Training",
    price: "₹300",
    priceUnit: "Per Month",
    duration: "Hands-On Practical",
    trainerNote: "Trained by Skill India Experts",
    summary:
      "Step-by-step hands-on cutting and stitching training so you can design, tailor, and stitch your own outfits or launch an independent boutique.",
    highlights: [
      "Guided Pattern Drafting & Precision Cutting",
      "Blouse, Kurti, Salwar & Modern Dress Stitching",
      "Mentored by Skill India-Trained Experts",
    ],
    accent: "from-rose-500/20 via-rose-500/5 to-transparent",
  },
  {
    id: "cake-baking",
    category: "vocational",
    badge: "Advance Diploma Course",
    title: "Professional Cake Baking",
    price: "Advance",
    priceUnit: "Diploma Track",
    duration: "Practical Kitchen Lab",
    trainerNote: "Mio Amore-Trained Baking Experts",
    summary:
      "Master commercial sponge chemistry, frosting, glazing, and designer cake decoration under experts trained at Mio Amore.",
    highlights: [
      "Trained by Mio Amore-Experienced Experts",
      "Fondant, Cream Piping & Theme Cake Design",
      "Home Bakery & Commercial Startup Guidance",
    ],
    accent: "from-violet-500/20 via-violet-500/5 to-transparent",
  },
];

export const ALL_COURSES = [
  // Computer & IT
  {
    id: "basic-computer",
    title: "Basic Computer",
    category: "computer",
    levels: ["Certificate"],
    shortDesc:
      "Complete beginner foundation covering Windows OS, typing, MS Word, Excel, PowerPoint, and internet essentials.",
    outcome: "Office & Personal Computing Readiness",
  },
  {
    id: "dit",
    title: "DIT (Diploma in Information Technology)",
    category: "computer",
    levels: ["Diploma"],
    shortDesc:
      "Comprehensive IT curriculum covering operating systems, office productivity, database basics, networking, and web fundamentals.",
    outcome: "IT Support & Technical Administration",
  },
  {
    id: "dca",
    title: "DCA (Diploma in Computer Applications)",
    category: "computer",
    levels: ["Diploma"],
    shortDesc:
      "Industry-recognized computer application diploma covering office suites, internet utilities, and foundational database management.",
    outcome: "Govt. & Private Clerical Eligibility",
  },
  {
    id: "tally",
    title: "Tally (Accounting & GST)",
    category: "computer",
    levels: ["Certificate", "Diploma"],
    shortDesc:
      "Practical computerized accounting including voucher entry, inventory control, payroll, and GST billing & return preparation.",
    outcome: "Accounts Executive & Billing Roles",
  },
  {
    id: "advance-excel",
    title: "Advance Excel",
    category: "computer",
    levels: ["Certificate"],
    shortDesc:
      "Master complex formulas, VLOOKUP/XLOOKUP, Pivot Tables, data visualization dashboards, and reporting automation.",
    outcome: "MIS Executive & Data Reporting",
  },
  {
    id: "data-entry",
    title: "Data Entry Operator",
    category: "computer",
    levels: ["Certificate"],
    shortDesc:
      "High-speed accurate typing, spreadsheet formatting, online form processing, and digital record management.",
    outcome: "Back-Office & Govt. DEO Roles",
  },
  {
    id: "software",
    title: "Software Training",
    category: "computer",
    levels: ["Diploma", "Advance Diploma"],
    shortDesc:
      "Structured software fundamentals, logic building, application workflows, and practical programming foundations.",
    outcome: "Junior Software & Tech Tracks",
  },
  {
    id: "hardware",
    title: "Computer Hardware",
    category: "computer",
    levels: ["Certificate", "Diploma"],
    shortDesc:
      "Hands-on PC assembly, motherboard & component diagnostics, OS installation, troubleshooting, and basic networking.",
    outcome: "Hardware Technician & IT Maintenance",
  },

  // Design & Digital
  {
    id: "dtp",
    title: "DTP (Desktop Publishing)",
    category: "creative",
    levels: ["Certificate", "Diploma"],
    shortDesc:
      "Print-ready page layout, book formatting, banner design, and multilingual publishing workflows for press and agencies.",
    outcome: "Publishing & Print Media Design",
  },
  {
    id: "photoshop",
    title: "Adobe Photoshop",
    category: "creative",
    levels: ["Certificate"],
    shortDesc:
      "Photo retouching, color grading, compositing, studio restoration, and social media visual creation.",
    outcome: "Photo Editor & Visual Retoucher",
  },
  {
    id: "graphic-design",
    title: "Graphic Design",
    category: "creative",
    levels: ["Diploma", "Advance Diploma"],
    shortDesc:
      "Brand identity, logo creation, typography, marketing collateral, and portfolio-ready digital & print artwork.",
    outcome: "Graphic Designer & Brand Creator",
  },
  {
    id: "web-design",
    title: "Web Design",
    category: "creative",
    levels: ["Diploma", "Advance Diploma"],
    shortDesc:
      "Modern responsive website design using HTML, CSS, UI layout principles, and interactive front-end building blocks.",
    outcome: "Front-End & Freelance Web Designer",
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    category: "creative",
    levels: ["Certificate", "Diploma"],
    shortDesc:
      "SEO, social media marketing, paid ad campaigns, content strategy, and audience analytics for business growth.",
    outcome: "Digital Marketer & Social Strategist",
  },
  {
    id: "interior-design",
    title: "Interior Design",
    category: "creative",
    levels: ["Diploma", "Advance Diploma"],
    shortDesc:
      "Space planning, aesthetic visualization, 2D/3D interior concepts, lighting, and material layout fundamentals.",
    outcome: "Junior Interior & Space Planner",
  },

  // Special & Vocational included in filterable catalog
  {
    id: "com-catalog",
    title: "COM — 100% Job & Office Course",
    category: "flagship",
    levels: ["₹1,200 Total"],
    shortDesc:
      "Exclusive career starter course for Madhyamik & HS students covering practical office computing and workplace software.",
    outcome: "Madhyamik & HS Job Readiness",
  },
  {
    id: "spoken-english-catalog",
    title: "Spoken English (50-Day Program)",
    category: "language",
    levels: ["50 Days"],
    shortDesc:
      "Fluency, accent clarity, everyday conversation, and interview communication built systematically in 50 days.",
    outcome: "Fluent & Confident Communication",
  },
  {
    id: "ladies-tailoring-catalog",
    title: "Ladies Tailoring (Cutting & Stitching)",
    category: "vocational",
    levels: ["₹300 / Month"],
    shortDesc:
      "Hands-on garment cutting and stitching taught by Skill India-trained experts to craft custom outfits or start a boutique.",
    outcome: "Self-Employment & Boutique Skill",
  },
  {
    id: "cake-baking-catalog",
    title: "Cake Baking & Decoration",
    category: "vocational",
    levels: ["Advance Diploma"],
    shortDesc:
      "Professional baking, icing, and theme cake craftsmanship mentored by experts trained at Mio Amore.",
    outcome: "Commercial & Home Bakery Career",
  },
];