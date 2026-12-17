import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Moon, Sun, Monitor, Menu, X, ArrowUpRight } from "lucide-react";
import { Image } from "../../assets/Image";
import { useLoginStore } from "../../stores/useLoginStore";
import useAuthStore from "../../stores/useAuthStore";
import useUiStateStore from "../../stores/useUiStateStore";

const NAV_ITEMS = [
  { label: "Courses", to: "/courses-brief" },
  // { label: "Admissions", to: "/admissions" },
  // { label: "Notices", to: "/notices" },
  { label: "About", to: "/about" },
];

export const LandingNavbar = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openModal = useLoginStore((s) => s.openModal);
  const theme = useUiStateStore((s) => s.theme);
  const setTheme = useUiStateStore((s) => s.setTheme);
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const headerRef = useRef(null);
  const dropdownRef = useRef(null);
  const ctaRef = useRef(null);

  // Entrance + scroll state
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: -32, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power4.out", delay: 0.1 },
      );
    }, headerRef);

    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ctx.revert();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Magnetic CTA hover effect
  useEffect(() => {
    const btn = ctaRef.current;
    if (!btn) return;
    const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3.out" });
    const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3.out" });

    const onMove = (e) => {
      const rect = btn.getBoundingClientRect();
      xTo((e.clientX - (rect.left + rect.width / 2)) * 0.25);
      yTo((e.clientY - (rect.top + rect.height / 2)) * 0.25);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    btn.addEventListener("mousemove", onMove);
    btn.addEventListener("mouseleave", onLeave);
    return () => {
      btn.removeEventListener("mousemove", onMove);
      btn.removeEventListener("mouseleave", onLeave);
    };
  }, [isAuthenticated]);

  // Theme sync
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  // Close menus on Escape / outside click
  useEffect(() => {
    const onOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setThemeOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setThemeOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 px-4 sm:px-6 ${
        scrolled ? "pt-3" : "pt-5"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className={`mx-auto flex items-center justify-between rounded-full border transition-all duration-500 px-3 sm:px-5 ${
          scrolled
            ? "max-w-4xl py-2 bg-background/80 backdrop-blur-2xl border-border/90 shadow-2xl shadow-black/10"
            : "max-w-7xl py-2.5 bg-background/55 backdrop-blur-xl border-border/50"
        }`}
      >
        {/* Brand */}
        <Link
          to={`/home`}
          aria-label="Institute of Knowledge Home"
          className="flex items-center gap-3 group"
        >
          <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/25 p-1.5 flex items-center justify-center overflow-hidden transition-transform duration-300 group-hover:rotate-6">
            <img
              src={Image.Logo}
              alt="Institute of Knowledge Logo"
              width="40"
              height="40"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="hidden sm:flex flex-col leading-none">
            <span className="font-display font-extrabold text-sm tracking-tight text-foreground">
              Institute of Knowledge
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                    isActive
                      ? "bg-primary/15 text-primary"
                      : "text-foreground/70 hover:text-foreground hover:bg-muted/70"
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Theme Switcher */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setThemeOpen((o) => !o)}
              aria-label="Switch color theme"
              aria-expanded={themeOpen}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-muted/60 hover:bg-muted border border-border/60 text-foreground transition-colors"
            >
              {theme === "light" ? (
                <Sun size={16} />
              ) : theme === "dark" ? (
                <Moon size={16} />
              ) : (
                <Monitor size={16} />
              )}
            </button>

            {themeOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-3 w-36 rounded-2xl bg-card/95 backdrop-blur-xl border border-border shadow-2xl p-1.5 flex flex-col gap-0.5"
              >
                {[
                  { id: "light", label: "Light", Icon: Sun },
                  { id: "dark", label: "Dark", Icon: Moon },
                  { id: "system", label: "System", Icon: Monitor },
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setTheme(id);
                      setThemeOpen(false);
                    }}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      theme === id
                        ? "bg-primary/15 text-primary"
                        : "text-foreground/80 hover:bg-muted"
                    }`}
                  >
                    <Icon size={14} /> {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Magnetic Auth CTA */}
          <button
            ref={ctaRef}
            type="button"
            onClick={() => (isAuthenticated ? navigate("/") : openModal())}
            className="hidden sm:inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-5 py-2 rounded-full font-display font-bold text-xs uppercase tracking-wider shadow-lg shadow-primary/25 hover:brightness-110 transition-all"
          >
            <span>{isAuthenticated ? "Portal" : "Login"}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="md:hidden w-9 h-9 rounded-full bg-muted/60 border border-border/60 flex items-center justify-center text-foreground"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Floating Sheet */}
      {mobileOpen && (
        <div className="md:hidden max-w-md mx-auto mt-3 rounded-3xl bg-card/95 backdrop-blur-2xl border border-border shadow-2xl p-5 flex flex-col gap-2">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="px-4 py-3 rounded-2xl text-sm font-semibold text-foreground/85 hover:bg-muted transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              isAuthenticated ? navigate("/") : openModal();
            }}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3.5 rounded-2xl font-display font-bold text-sm uppercase tracking-wider"
          >
            {isAuthenticated ? "Open Portal" : "Login"}
            <ArrowUpRight size={16} />
          </button>
        </div>
      )}
    </header>
  );
};
