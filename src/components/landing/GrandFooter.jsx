import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import {
  Facebook,
  Instagram,
  Twitter,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  ArrowUpRight,
  ArrowUp,
} from "lucide-react";
import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";
import { Image } from "../../assets/Image";

gsap.registerPlugin(ScrollTrigger);

const INSTITUTE = {
  name: "Institute of Knowledge",
  description:
    "Empowering students with quality education and practical skills for a brighter future.",
  street: "F.P. School, near Lauhati, Baidyapara",
  city: "Rajarhat, New Town, WB 700135",
  coordinates: { lat: 22.610940155735868, lng: 88.51870979069498 },
  mapLink: "https://maps.app.goo.gl/pkjCRdahsueU2tT68?g_st=aw",
  phone: "+91 7278957733",
  email: "instituteofknowledge4u@gmail.com",
  website: "instituteofknowledge.in",
  weekdays: "Saturday – Thursday: 10:00 AM – 10:00 PM",
  weekend: "Friday: Closed",
  quickLinks: [
    { name: "About Us", url: "/about" },
    { name: "Our Courses", url: "/courses-brief" },
    { name: "Admissions", url: "/admissions" },
    // { name: "Student Dashboard", url: "/student-profile" },
    // { name: "Notice Board", url: "/notices" },
  ],
  socials: [
    { name: "Facebook", icon: Facebook, url: "https://www.facebook.com" },
    { name: "Instagram", icon: Instagram, url: "https://www.instagram.com" },
    { name: "X", icon: Twitter, url: "https://www.x.com" },
  ],
};

export const GrandFooter = () => {
  const footerRef = useRef(null);
  const { isLoaded } = useJsApiLoader({
    id: "institute-map-loader",
    googleMapsApiKey: import.meta.env.VITE_GOOGLEMAP_API_KEY || "",
  });

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".gf-reveal",
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: footerRef.current,
              start: "top 82%",
              once: true,
            },
          }
        );
      });
    }, footerRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative bg-card border-t border-border/80 pt-20 pb-10 px-6 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Editorial Pre-Footer CTA */}
        <div className="gf-reveal rounded-[2.25rem] bg-gradient-to-br from-primary/15 via-primary/5 to-transparent border border-primary/25 p-8 sm:p-12 md:p-16 mb-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <span className="font-mono-meta text-xs uppercase tracking-widest text-primary">
              Begin Your Journey
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground mt-3 leading-tight">
              Ready to Build Skills That{" "}
              <span className="font-serif-accent italic font-semibold text-primary">
                Last a Lifetime?
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/admissions"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-7 py-4 rounded-full font-display font-bold text-sm uppercase tracking-wider shadow-xl shadow-primary/30 hover:-translate-y-0.5 transition-all"
            >
              Apply for Admission <ArrowUpRight size={17} />
            </Link>
            <a
              href={`tel:${INSTITUTE.phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-background border border-border hover:border-primary/50 text-foreground font-display font-bold text-sm uppercase tracking-wider transition-all"
            >
              <Phone size={15} className="text-primary" /> Call Campus
            </a>
          </div>
        </div>

        {/* 4-Column Architectural Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16">
          {/* Brand + Map */}
          <div className="gf-reveal lg:col-span-4 space-y-5">
            <Link to="/" className="flex items-center gap-3 w-fit">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 p-2">
                <img
                  src={Image.Logo}
                  alt="Institute of Knowledge Logo"
                  loading="lazy"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-display font-extrabold text-lg text-foreground">
                {INSTITUTE.name}
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {INSTITUTE.description}
            </p>

            <div className="rounded-2xl overflow-hidden border border-border/80 bg-muted h-44">
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={{ width: "100%", height: "100%" }}
                  center={INSTITUTE.coordinates}
                  zoom={16}
                  options={{
                    zoomControl: true,
                    streetViewControl: false,
                    mapTypeControl: false,
                    gestureHandling: "cooperative",
                  }}
                >
                  <Marker
                    position={INSTITUTE.coordinates}
                    onClick={() =>
                      window.open(INSTITUTE.mapLink, "_blank", "noopener,noreferrer")
                    }
                    title="Open Institute of Knowledge on Google Maps"
                  />
                </GoogleMap>
              ) : (
                <a
                  href={INSTITUTE.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-full flex flex-col items-center justify-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary"
                >
                  <MapPin size={22} className="text-primary" />
                  <span>Open Campus in Google Maps ↗</span>
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav
            aria-label="Footer navigation"
            className="gf-reveal lg:col-span-2 space-y-5"
          >
            <h3 className="font-mono-meta text-xs uppercase tracking-widest text-foreground font-semibold">
              Explore
            </h3>
            <ul className="space-y-3">
              {INSTITUTE.quickLinks.map((item) => (
                <li key={item.url}>
                  <Link
                    to={item.url}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1 group"
                  >
                    <span>{item.name}</span>
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="gf-reveal lg:col-span-3 space-y-5">
            <h3 className="font-mono-meta text-xs uppercase tracking-widest text-foreground font-semibold">
              Campus Contact
            </h3>
            <address className="not-italic space-y-3.5 text-sm text-muted-foreground">
              <a
                href={INSTITUTE.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 hover:text-primary transition-colors"
              >
                <MapPin size={17} className="text-primary shrink-0 mt-0.5" />
                <span>
                  {INSTITUTE.street}
                  <br />
                  {INSTITUTE.city}
                </span>
              </a>
              <a
                href={`tel:${INSTITUTE.phone.replace(/\s+/g, "")}`}
                className="flex items-center gap-3 hover:text-primary transition-colors"
              >
                <Phone size={17} className="text-primary shrink-0" />
                <span>{INSTITUTE.phone}</span>
              </a>
              <a
                href={`mailto:${INSTITUTE.email}`}
                className="flex items-center gap-3 hover:text-primary transition-colors break-all"
              >
                <Mail size={17} className="text-primary shrink-0" />
                <span>{INSTITUTE.email}</span>
              </a>
              <a
                href={`https://${INSTITUTE.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-primary transition-colors"
              >
                <Globe size={17} className="text-primary shrink-0" />
                <span>{INSTITUTE.website}</span>
              </a>
            </address>
          </div>

          {/* Hours & Socials */}
          <div className="gf-reveal lg:col-span-3 space-y-5">
            <h3 className="font-mono-meta text-xs uppercase tracking-widest text-foreground font-semibold">
              Hours & Socials
            </h3>
            <div className="text-sm text-muted-foreground space-y-2.5">
              <p className="flex items-start gap-2.5">
                <Clock size={16} className="text-primary shrink-0 mt-0.5" />
                <span>{INSTITUTE.weekdays}</span>
              </p>
              <p className="flex items-center gap-2.5 opacity-75">
                <Clock size={16} className="shrink-0" />
                <span>{INSTITUTE.weekend}</span>
              </p>
            </div>

            <div className="flex gap-2.5 pt-3">
              {INSTITUTE.socials.map(({ name, icon: Icon, url }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow Institute of Knowledge on ${name}`}
                  className="w-10 h-10 rounded-full bg-muted border border-border/70 flex items-center justify-center text-foreground/75 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200 hover:-translate-y-0.5"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 border-t border-border/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {INSTITUTE.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" className="hover:text-primary transition-colors">
              Terms of Service
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll back to top"
              className="w-8 h-8 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors"
            >
              <ArrowUp size={15} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};