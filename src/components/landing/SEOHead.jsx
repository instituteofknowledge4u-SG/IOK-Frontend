import React, { useEffect } from "react";

const ORG_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "Institute of Knowledge",
  description:
    "Empowering students with quality education and practical skills for a brighter future.",
  url: "https://instituteofknowledge.in",
  telephone: "+91 7278957733",
  email: "instituteofknowledge4u@gmail.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "F.P. School, near Lauhati, Baidyapara",
    addressLocality: "Rajarhat, New Town",
    addressRegion: "WB",
    postalCode: "700135",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 22.610940155735868,
    longitude: 88.51870979069498,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Saturday",
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
      ],
      opens: "10:00",
      closes: "22:00",
    },
  ],
  sameAs: [
    "https://www.facebook.com",
    "https://www.instagram.com",
    "https://www.x.com",
  ],
};

export const SEOHead = ({
  title = "Institute of Knowledge | Quality Education & Practical Skills",
  description = "Empowering students in Rajarhat, New Town with quality education, modern LMS tools, and practical skills for a brighter future.",
}) => {
  useEffect(() => {
    document.title = title;
    const setMeta = (selector, attr, key, content) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[property="og:type"]', "property", "og:type", "website");
    setMeta('meta[property="og:url"]', "property", "og:url", "https://instituteofknowledge.in");
    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
  }, [title, description]);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_SCHEMA) }}
    />
  );
};