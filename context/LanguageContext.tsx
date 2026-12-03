"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

/* ========================
   LANGUAGE CONTEXT
   — stores current language (en / he)
   — saves preference to localStorage
   — auto-detects from browser on first load (if no saved preference)
   — lets any component read or switch the language
======================== */

type Lang = "en" | "he";

type LanguageContextType = {
  lang: Lang;
  setLang: (lang: Lang) => void;
};

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
});

/* hook — use this in any component */
export const useLanguage = () => useContext(LanguageContext);

/* provider — wrap around the app */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  /* ========================
     INIT — check localStorage first, then browser language.
     the server can't read these, so it renders "en" and we
     correct it right after hydration.
  ======================== */
  useEffect(() => {
    const saved = localStorage.getItem("lang");

    if (saved === "en" || saved === "he") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value, read after hydration
      setLangState(saved);
    } else if (navigator.language.startsWith("he")) {
      setLangState("he");
    }
  }, []);

  /* ========================
     SET + SAVE — only a real user choice is saved
  ======================== */
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    localStorage.setItem("lang", next);
  }, []);

  /* ========================
     UPDATE HTML TAG — set lang attribute
  ======================== */
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}
