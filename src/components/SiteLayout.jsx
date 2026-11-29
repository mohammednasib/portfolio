import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { navigation, person } from "../data/content.js";
import { isFinePointer, prefersReducedMotion, useDohaTime, useReveal } from "../hooks/motion.js";
import { Cursor, MagneticLayer, ParallaxLayer } from "./Effects.jsx";
import Preloader from "./Preloader.jsx";

const themeStorageKey = "mohammed-nasib-theme";
const themeColors = { light: "#f6f8fb", dark: "#0a101c" };

function getInitialTheme() {
  try {
    const savedTheme = window.localStorage.getItem(themeStorageKey);
    return savedTheme === "dark" || savedTheme === "light" ? savedTheme : "light";
  } catch {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }
}

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef(null);
  const overlayRef = useRef(null);
  const progressRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColors[theme]);
    try {
      window.localStorage.setItem(themeStorageKey, theme);
    } catch {
      // Theme changes still apply for this page when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    setMenuOpen(false);
    setHidden(false);
  }, [location.pathname]);

  /* Lock scroll and move focus into the overlay while it is open. */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("menu-is-open", menuOpen);
    if (!menuOpen) return undefined;
    window.__lenis?.stop();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const firstLink = overlayRef.current?.querySelector("a");
    const timer = window.setTimeout(() => firstLink?.focus(), 120);
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      window.__lenis?.start();
      root.classList.remove("menu-is-open");
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  /* Hide on scroll down, show on scroll up, plus a scroll-progress hairline. */
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      setScrolled(y > 24);
      if (y > lastY + 6 && y > 160) setHidden(true);
      else if (y < lastY - 6 || y < 160) setHidden(false);
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [location.pathname]);

  const close = () => setMenuOpen(false);

  return (
    <header className={`lx-header${hidden && !menuOpen ? " is-hidden" : ""}${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-open" : ""}`}>
      <div className="lx-header-bar">
        <Link className="lx-logo" to="/" aria-label="Mohammed Nasib K N, home" onClick={close}>
          <span className="lx-logo-mark" aria-hidden="true">MN</span>
          <span className="lx-logo-text">Mohammed Nasib</span>
        </Link>
        <div className="lx-header-tools">
          <NavLink className="lx-pill lx-pill-dark lx-talk" to="/contact" data-magnetic="0.3" onClick={close}>
            <span className="lx-pill-dot" aria-hidden="true" />Let’s talk
          </NavLink>
          <button
            ref={menuButton}
            className="lx-pill lx-menu-button"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="lx-roll" data-text={menuOpen ? "Close" : "Menu"}><span>{menuOpen ? "Close" : "Menu"}</span></span>
            <span className="lx-menu-dots" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>

      <div className="lx-overlay" id="site-menu" ref={overlayRef} data-lenis-prevent inert={menuOpen ? undefined : ""} aria-hidden={!menuOpen}>
        <nav className="lx-overlay-inner" aria-label="Primary navigation">
          <ol className="lx-menu-list">
            {navigation.map(([label, path], index) => (
              <li key={path} style={{ "--i": index }}>
                <NavLink
                  to={path}
                  end={path === "/"}
                  className={({ isActive }) => `lx-menu-link${isActive ? " is-active" : ""}`}
                  onClick={close}
                >
                  <span className="lx-menu-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <span className="lx-roll" data-text={label}><span>{label}</span></span>
                </NavLink>
              </li>
            ))}
          </ol>
          <div className="lx-overlay-side">
            <div>
              <span className="lx-label">[ Say hello ]</span>
              <a href={`mailto:${person.email}`}>{person.email}</a>
              <a href={person.phoneHref}>{person.phone}</a>
            </div>
            <div>
              <span className="lx-label">[ Elsewhere ]</span>
              <a href={person.github} target="_blank" rel="noreferrer">GitHub ↗</a>
              <a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </div>
            <button
              className="lx-pill lx-theme"
              type="button"
              aria-pressed={theme === "dark"}
              onClick={() => setTheme((currentTheme) => (currentTheme === "light" ? "dark" : "light"))}
            >
              <span className="lx-pill-dot" aria-hidden="true" />
              {theme === "light" ? "Dark" : "Light"} mode
            </button>
          </div>
        </nav>
      </div>
      <span className="scroll-progress" ref={progressRef} aria-hidden="true" />
    </header>
  );
}

/* Inertia scrolling (Lenis). Skipped for reduced motion and touch-only devices. */
function useSmoothScroll() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (prefersReducedMotion() || !isFinePointer()) return undefined;
    let lenis;
    let frame = 0;
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -80 } });
      window.__lenis = lenis;
      const raf = (time) => {
        lenis.raf(time);
        frame = requestAnimationFrame(raf);
      };
      frame = requestAnimationFrame(raf);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      lenis?.destroy();
      delete window.__lenis;
    };
  }, []);

  useEffect(() => {
    window.__lenis?.resize();
  }, [pathname]);
}

function SiteFooter() {
  const time = useDohaTime();
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <p className="footer-lede">Software developer in Doha, building careful systems from API to interface.</p>
          <button className="back-to-top" type="button" data-cursor="Top" onClick={() => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }))}>
            Back to top <span aria-hidden="true">↑</span>
          </button>
        </div>
        <div className="footer-columns">
          <nav className="footer-links" aria-label="Footer navigation">
            <span className="footer-heading">Pages</span>
            <Link to="/about">About</Link>
            <Link to="/experience">Experience</Link>
            <Link to="/skills">Skills</Link>
            <Link to="/insurance">Insurance work</Link>
            <Link to="/erpnext">ERPNext direction</Link>
            <Link to="/resume">Résumé / print</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <div className="footer-links" role="group" aria-label="Profiles">
            <span className="footer-heading">Elsewhere</span>
            <a href={person.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
            <a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
            <a href={`mailto:${person.email}`}>{person.email}</a>
          </div>
          <div className="footer-links footer-place">
            <span className="footer-heading">Doha, Qatar</span>
            <span className="footer-time"><i aria-hidden="true" /> {time || "--:--"} <small>local · UTC+3</small></span>
            <span className="footer-coords">25.2854° N, 51.5310° E</span>
          </div>
        </div>
        <Link className="footer-wordmark" to="/" aria-label="Mohammed Nasib K N, home" tabIndex={-1}>
          <span aria-hidden="true">Mohammed Nasib</span>
        </Link>
        <div className="footer-bottom">
          <span className="copyright">© {new Date().getFullYear()} Mohammed Nasib K N</span>
          <span>Built with React &amp; Vite</span>
        </div>
      </div>
    </footer>
  );
}

export default function SiteLayout() {
  const { pathname } = useLocation();
  useReveal(pathname);
  useSmoothScroll();

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Preloader />
      <SiteHeader />
      <main id="main" tabIndex="-1">
        <div className="page" key={pathname}>
          <Outlet />
        </div>
      </main>
      <SiteFooter />
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <MagneticLayer />
      <ParallaxLayer />
    </>
  );
}
