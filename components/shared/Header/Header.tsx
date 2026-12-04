"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLoader } from "@/context/LoaderContext";
import { useLanguage } from "@/context/LanguageContext";
import translations from "@/translations/translations";
import styles from "./Header.module.scss";

/* ---- icons ---- */
import { FaLinkedinIn, FaEnvelope } from "react-icons/fa";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const { isLoading } = useLoader();
  const [activeSection, setActiveSection] = useState("");
  const { lang, setLang } = useLanguage();
  const t = translations[lang].header;

  /* ========================
     RESIZE — detect mobile / desktop
  ======================== */
  useEffect(() => {
    if (isLoading) return;

    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) setMenuOpen(false);
      else setMenuOpen(true);
    };

    /* window size is browser-only, so measure once after the loader */
    handleResize();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- marks the first client measurement
    setHasMounted(true);

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isLoading]);

  /* ========================
     SCROLL — track active section
  ======================== */
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "about", "projects", "contact"];
      const headerHeight = 89;
      let current = "";

      sections.forEach((id) => {
        const section = document.getElementById(id);
        if (!section) return;
        const top = section.getBoundingClientRect().top;
        const bottom = section.getBoundingClientRect().bottom;

        if (top <= headerHeight && bottom > headerHeight) {
          current = id;
        }
      });

      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`${styles.header} ${hasMounted ? styles.mounted : ""}`}>
      {/* ========================
          TOP ROW
      ======================== */}
      <div className={styles.topRow}>
        {/* left group — lang, linkedin, contact */}
        <div className={styles.topLeft}>
          {/* language toggle */}
          <button
            className={styles.langToggle}
            onClick={() => setLang(lang === "en" ? "he" : "en")}
          >
            <span className={lang === "en" ? styles.langActive : ""}>EN</span>
            <span>/</span>
            <span className={lang === "he" ? styles.langActive : ""}>HE</span>
          </button>

          <a
            href="https://www.linkedin.com/in/ben-kedem/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.iconLink}
            aria-label={t.linkedin}
          >
            <FaLinkedinIn aria-hidden />
          </a>

          <Link
            href="/#contact"
            className={styles.iconLink}
            aria-label={t.contact}
          >
            <FaEnvelope aria-hidden />
          </Link>
        </div>
      </div>

      {/* ========================
          BOTTOM ROW
      ======================== */}
      <div
        className={`${styles.bottomRow} ${activeSection === "about" ? styles.onDark : ""}`}
      >
        {/* ---- left column (logo + nav) ---- */}
        <div className={styles.leftCol}>
          {/* logo */}
          <Link href="/#home" className={styles.logo}>
            BEN KEDEM
          </Link>

          {/* vertical divider — desktop only */}
          <div
            className={`${styles.dividerVertical} ${!menuOpen ? styles.hidden : ""}`}
          />

          {/* navigation */}
          <nav
            className={`${styles.nav} ${!menuOpen ? styles.navClosed : ""} ${lang === "he" ? styles.navHe : ""}`}
            dir={lang === "he" ? "rtl" : "ltr"}
          >
            {" "}
            <div className={styles.navRow}>
              <Link
                href="/#home"
                className={activeSection === "home" ? styles.active : ""}
                onClick={() => isMobile && setMenuOpen(false)}
              >
                {t.home}
              </Link>
              <Link
                href="/#about"
                className={activeSection === "about" ? styles.active : ""}
                onClick={() => isMobile && setMenuOpen(false)}
              >
                {t.about}
              </Link>
            </div>
            {/* horizontal divider */}
            <div className={styles.dividerHorizontal} />
            <div className={styles.navRow}>
              <Link
                href="/#projects"
                className={activeSection === "projects" ? styles.active : ""}
                onClick={() => isMobile && setMenuOpen(false)}
              >
                {t.projects}
              </Link>
              <Link
                href="/#contact"
                className={activeSection === "contact" ? styles.active : ""}
                onClick={() => isMobile && setMenuOpen(false)}
              >
                {t.contact}
              </Link>
            </div>
          </nav>
        </div>

        {/* ---- right column (menu button) ---- */}
        <div className={styles.rightCol}>
          <button
            className={`${styles.menuBtn} ${menuOpen && hasMounted ? styles.open : ""}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={t.menu}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {/* ========================
          MOBILE OVERLAY
      ======================== */}
      <div
        className={`${styles.mobileOverlay} ${menuOpen && isMobile && hasMounted ? styles.overlayOpen : ""}`}
      >
        <nav className={styles.mobileNav} dir={lang === "he" ? "rtl" : "ltr"}>
          <Link
            href="/#home"
            className={activeSection === "home" ? styles.active : ""}
            onClick={() => setMenuOpen(false)}
          >
            {t.home}
          </Link>
          <Link
            href="/#projects"
            className={activeSection === "projects" ? styles.active : ""}
            onClick={() => setMenuOpen(false)}
          >
            {t.projects}
          </Link>
          <Link
            href="/#about"
            className={activeSection === "about" ? styles.active : ""}
            onClick={() => setMenuOpen(false)}
          >
            {t.about}
          </Link>
          <Link
            href="/#contact"
            className={activeSection === "contact" ? styles.active : ""}
            onClick={() => setMenuOpen(false)}
          >
            {t.contact}
          </Link>
        </nav>
      </div>
    </header>
  );
}
