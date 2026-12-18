// import React, { useEffect } from "react";

// const ORG_SCHEMA = {
//   "@context": "https://schema.org",
//   "@type": "EducationalOrganization",
//   name: "Institute of Knowledge",
//   description:
//     "Empowering students with quality education and practical skills for a brighter future.",
//   url: "https://instituteofknowledge.in",
//   telephone: "+91 7278957733",
//   email: "instituteofknowledge4u@gmail.com",
//   address: {
//     "@type": "PostalAddress",
//     streetAddress: "F.P. School, near Lauhati, Baidyapara",
//     addressLocality: "Rajarhat, New Town",
//     addressRegion: "WB",
//     postalCode: "700135",
//     addressCountry: "IN",
//   },
//   geo: {
//     "@type": "GeoCoordinates",
//     latitude: 22.610940155735868,
//     longitude: 88.51870979069498,
//   },
//   openingHoursSpecification: [
//     {
//       "@type": "OpeningHoursSpecification",
//       dayOfWeek: [
//         "Saturday",
//         "Sunday",
//         "Monday",
//         "Tuesday",
//         "Wednesday",
//         "Thursday",
//       ],
//       opens: "10:00",
//       closes: "22:00",
//     },
//   ],
//   sameAs: [
//     "https://www.facebook.com",
//     "https://www.instagram.com",
//     "https://www.x.com",
//   ],
// };

// export const SEOHead = ({
//   title = "Institute of Knowledge | Quality Education & Practical Skills",
//   description = "Empowering students in Rajarhat, New Town with quality education, modern LMS tools, and practical skills for a brighter future.",
// }) => {
//   useEffect(() => {
//     document.title = title;
//     const setMeta = (selector, attr, key, content) => {
//       let el = document.querySelector(selector);
//       if (!el) {
//         el = document.createElement("meta");
//         el.setAttribute(attr, key);
//         document.head.appendChild(el);
//       }
//       el.setAttribute("content", content);
//     };

//     setMeta('meta[name="description"]', "name", "description", description);
//     setMeta('meta[property="og:title"]', "property", "og:title", title);
//     setMeta('meta[property="og:description"]', "property", "og:description", description);
//     setMeta('meta[property="og:type"]', "property", "og:type", "website");
//     setMeta('meta[property="og:url"]', "property", "og:url", "https://instituteofknowledge.in");
//     setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
//   }, [title, description]);

//   return (
//     <script
//       type="application/ld+json"
//       dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_SCHEMA) }}
//     />
//   );
// };


import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://instituteofknowledge.in";
const DEFAULT_IMAGE = `${SITE_URL}/og-cover.jpg`;

export const SEOHead = ({
  title = "Institute of Knowledge | Quality Education & Practical Skills",
  description = "Empowering students in Rajarhat, New Town with ISO 9001:2015 & IAF certified Computer, Spoken English, Tailoring & Baking courses.",
  image = DEFAULT_IMAGE,
  imageAlt = "Institute of Knowledge — Rajarhat, New Town, Kolkata",
  type = "website",
  noIndex = false,
  breadcrumbs = null, // Optional: [{ name: "Home", path: "/" }, { name: "Courses", path: "/courses" }]
}) => {
  const { pathname } = useLocation();
  const cleanPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const canonicalUrl = `${SITE_URL}${cleanPath}`;

  useEffect(() => {
    document.title = title;

    const upsertMeta = (selector, attr, key, content) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    const upsertLink = (rel, href) => {
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement("link");
        el.setAttribute("rel", rel);
        document.head.appendChild(el);
      }
      el.setAttribute("href", href);
    };

    // Core SEO & Robots
    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta(
      'meta[name="robots"]',
      "name",
      "robots",
      noIndex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );
    upsertLink("canonical", canonicalUrl);

    // Open Graph
    upsertMeta('meta[property="og:type"]', "property", "og:type", type);
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    upsertMeta('meta[property="og:description"]', "property", "og:description", description);
    upsertMeta('meta[property="og:image"]', "property", "og:image", image);
    upsertMeta('meta[property="og:image:alt"]', "property", "og:image:alt", imageAlt);

    // Twitter / X
    upsertMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
    upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", image);
    upsertMeta('meta[name="twitter:image:alt"]', "name", "twitter:image:alt", imageAlt);

    // Optional BreadcrumbList JSON-LD for rich search breadcrumbs
    const breadcrumbScriptId = "dynamic-breadcrumb-ldjson";
    const existingScript = document.getElementById(breadcrumbScriptId);
    if (existingScript) existingScript.remove();

    if (Array.isArray(breadcrumbs) && breadcrumbs.length > 0) {
      const script = document.createElement("script");
      script.id = breadcrumbScriptId;
      script.type = "application/ld+json";
      script.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: `${SITE_URL}${crumb.path}`,
        })),
      });
      document.head.appendChild(script);
    }

    return () => {
      const cleanup = document.getElementById(breadcrumbScriptId);
      if (cleanup) cleanup.remove();
    };
  }, [title, description, image, imageAlt, type, noIndex, canonicalUrl, breadcrumbs]);

  return null;
};