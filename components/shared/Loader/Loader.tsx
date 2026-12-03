"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useLoader } from "@/context/LoaderContext";
import {
  LOADING_CLASS,
  hasLoaderPlayed,
  markLoaderPlayed,
  waitForLoaderExit,
} from "@/lib/loader";
import styles from "./Loader.module.scss";

/* ========================
   LOADING — in different languages
======================== */
const loadingWords = [
  "Loading",
  "טוען",
  "読み込み中",
  "جار التحميل",
  "Chargement",
  "Cargando",
  "Caricamento",
  "Laden",
  "로딩",
  "Carregando",
];

const CYCLE_SPEED = 300;
const MIN_DURATION = 3000;
/* only used when the page is slow to load — see waitForLoaderExit */
const MAX_DURATION = 6000;

export default function Loader() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const loaderRef = useRef<HTMLDivElement>(null);
  const { setIsLoading } = useLoader();
  const [visible, setVisible] = useState(false);

  /* ========================
     SKIP IF ALREADY PLAYED — runs before paint
  ======================== */
  useLayoutEffect(() => {
    if (hasLoaderPlayed()) {
      /* loader already played this session — skip it
         (the pre-paint script in layout.tsx already kept the pre-loader hidden) */
      setIsLoading(false);
    } else {
      /* first visit — show loader (scroll is already locked by the pre-paint script) */
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is browser-only, read after hydration
      setVisible(true);
    }
  }, [setIsLoading]);

  /* ========================
     LOADER ANIMATION — only runs if not already played
  ======================== */
  useEffect(() => {
    if (!visible) return;

    /* word cycle — swap word every 300ms */
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % loadingWords.length);
    }, CYCLE_SPEED);

    /* exit logic — min time + page load, capped for slow pages */
    const pageLoad = new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve(true);
      } else {
        window.addEventListener("load", () => resolve(true), { once: true });
      }
    });

    /* when ready — slide up and remove */
    waitForLoaderExit(pageLoad, {
      minMs: MIN_DURATION,
      maxMs: MAX_DURATION,
    }).then(() => {
      clearInterval(interval);

      /* hide pre-loader now so the slide-up reveals the page.
         (CSS would hide it too, but only when LOADING_CLASS is removed —
         that waits for the animation to finish so scroll stays locked) */
      const preLoader = document.getElementById("pre-loader");
      if (preLoader) preLoader.style.display = "none";

      gsap.to(loaderRef.current, {
        y: "-100%",
        duration: 0.8,
        ease: "power3.inOut",
        onComplete: () => {
          setVisible(false);
          setIsLoading(false);
          markLoaderPlayed();
          document.documentElement.classList.remove(LOADING_CLASS);
        },
      });
    });

    return () => clearInterval(interval);
  }, [visible, setIsLoading]);

  /* don't render after exit animation */
  if (!visible) return null;

  return (
    <div className={styles.loader} ref={loaderRef}>
      <div className={styles.textLine}>
        <span>console.log(&quot;</span>
        <span className={styles.word}>{loadingWords[currentIndex]}</span>
        <span>&quot;)</span>
      </div>
    </div>
  );
}
