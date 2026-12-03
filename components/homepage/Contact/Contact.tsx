"use client";

import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";
import translations from "@/translations/translations";
import emailjs from "@emailjs/browser";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  cleanContactForm,
  hasErrors,
  validateContactForm,
  type ContactErrors,
  type ContactForm,
} from "@/lib/contact";
import styles from "./Contact.module.scss";

/* register ScrollTrigger plugin */
gsap.registerPlugin(ScrollTrigger);

/* EmailJS config — inlined at build time from .env.local (see .env.example) */
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;

/* form lifecycle: editing → sending → sent, or error (user can retry) */
type FormStatus = "default" | "sending" | "sent" | "error";

export default function Contact() {
  /* ========================
     FORM STATE
  ======================== */
  const [formData, setFormData] = useState<ContactForm>({
    fullName: "",
    email: "",
    message: "",
  });

  /* which fields are invalid — the message text comes from translations
     at render time, so switching language re-translates it automatically */
  const [errors, setErrors] = useState<ContactErrors>({
    fullName: false,
    email: false,
    message: false,
  });

  const [status, setStatus] = useState<FormStatus>("default");

  /* ========================
     REFS — for GSAP animations
  ======================== */
  const inputGroupsRef = useRef<(HTMLDivElement | null)[]>([]);
  const submitRef = useRef<HTMLButtonElement>(null);
  const plusTopRef = useRef<HTMLSpanElement>(null);
  const plusBottomRef = useRef<HTMLSpanElement>(null);
  const { lang } = useLanguage();
  const t = translations[lang].contact;

  /* ========================
     GSAP — fade/slide inputs in on scroll
  ======================== */
  useEffect(() => {
    /* +++ decorations — fade in */
    gsap.to([plusTopRef.current, plusBottomRef.current], {
      opacity: 0.45,
      duration: 1.2,
      ease: "power2.out",
      scrollTrigger: {
        trigger: plusTopRef.current,
        start: "top 80%",
      },
    });

    /* animate each input group */
    inputGroupsRef.current.forEach((group, i) => {
      if (!group) return;

      gsap.fromTo(
        group,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          delay: i * 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: group,
            start: "top 85%",
          },
        },
      );
    });

    /* animate submit button */
    if (submitRef.current) {
      gsap.fromTo(
        submitRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          delay: 0.45,
          ease: "power3.out",
          scrollTrigger: {
            trigger: submitRef.current,
            start: "top 90%",
          },
        },
      );
    }

    /* cleanup scroll triggers on unmount */
    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  /* ========================
     VALIDATION
  ======================== */
  /* rules live in lib/contact.ts (tested in lib/contact.test.ts) */
  const validate = (): boolean => {
    const newErrors = validateContactForm(formData);
    setErrors(newErrors);
    return !hasErrors(newErrors);
  };

  /* ========================
     HANDLE INPUT CHANGE
  ======================== */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    /* clear error for this field when user types */
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: false }));
    }
  };

  /* ========================
   HANDLE SUBMIT
  ======================== */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    /* validate first */
    if (!validate()) return;

    /* missing config is a setup bug — fail loudly instead of sending */
    if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) {
      /* name the missing ones (names only, never values) */
      const missing = [
        !EMAILJS_PUBLIC_KEY && "NEXT_PUBLIC_EMAILJS_PUBLIC_KEY",
        !EMAILJS_SERVICE_ID && "NEXT_PUBLIC_EMAILJS_SERVICE_ID",
        !EMAILJS_TEMPLATE_ID && "NEXT_PUBLIC_EMAILJS_TEMPLATE_ID",
      ].filter(Boolean);
      console.error(
        `Contact form: missing env vars: ${missing.join(", ")} — see .env.example`,
      );
      setStatus("error");
      return;
    }

    /* set sending state */
    setStatus("sending");

    /* send email via EmailJS */
    const clean = cleanContactForm(formData);
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          to_name: "Ben",
          /* send the same trimmed values that passed validation */
          from_name: clean.fullName,
          message: clean.message,
          user_email: clean.email,
        },
        { publicKey: EMAILJS_PUBLIC_KEY },
      );
      setStatus("sent");
    } catch (err) {
      /* show the user it failed, and keep the details for debugging */
      console.error("Contact form: sending failed", err);
      setStatus("error");
    }
  };

  /* ========================
     RENDER — SUCCESS STATE
  ======================== */
  if (status === "sent") {
    return (
      <section id="contact" className={styles.contact}>
        {/* +++ decoration — top left */}
        <span className={styles.plusTop} ref={plusTopRef}>
          +++
        </span>

        <div className={styles.content}>
          <span className={styles.comment}>{"// get in touch"}</span>
          <h2
            className={`${styles.heading} ${lang === "he" ? styles.headingHe : ""}`}
          >
            {t.heading}
          </h2>
          {/* dir: keeps punctuation ("!") at the correct end in Hebrew */}
          <p className={styles.success} dir={lang === "he" ? "rtl" : "ltr"}>
            {t.success}
          </p>
        </div>

        {/* +++ decoration — bottom right */}
        <span className={styles.plusBottom} ref={plusBottomRef}>
          +++
        </span>
      </section>
    );
  }

  /* ========================
     RENDER — FORM (default + sending)
  ======================== */
  return (
    <section id="contact" className={styles.contact}>
      {/* ========================
          +++ DECORATION — top left
      ======================== */}
      <span className={styles.plusTop} ref={plusTopRef}>
        +++
      </span>

      <div className={styles.content}>
        {/* comment line — "// get in touch" */}
        <span className={styles.comment}>{"// get in touch"}</span>

        {/* heading */}
        <h2
          className={`${styles.heading} ${lang === "he" ? styles.headingHe : ""}`}
        >
          {t.heading}
        </h2>

        {/* form */}
        <form
          className={styles.form}
          onSubmit={handleSubmit}
          noValidate
          dir={lang === "he" ? "rtl" : "ltr"}
        >
          {/* ---- full name ---- */}
          <div
            className={`${styles.inputGroup} ${errors.fullName ? styles.hasError : ""} ${lang === "he" ? styles.rtl : ""}`}
            ref={(el) => {
              inputGroupsRef.current[0] = el;
            }}
          >
            <input
              type="text"
              id="contact-fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className={`${styles.input} ${formData.fullName ? styles.filled : ""}`}
            />
            <label htmlFor="contact-fullName" className={styles.label}>
              {t.fullName}
            </label>
            {errors.fullName && (
              <span className={styles.error}>{t.errors.fullName}</span>
            )}
          </div>

          {/* ---- email ---- */}
          <div
            className={`${styles.inputGroup} ${errors.email ? styles.hasError : ""} ${lang === "he" ? styles.rtl : ""}`}
            ref={(el) => {
              inputGroupsRef.current[1] = el;
            }}
          >
            <input
              type="email"
              id="contact-email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`${styles.input} ${formData.email ? styles.filled : ""}`}
            />
            <label htmlFor="contact-email" className={styles.label}>
              {t.email}
            </label>
            {errors.email && (
              <span className={styles.error}>{t.errors.email}</span>
            )}
          </div>

          {/* ---- message ---- */}
          <div
            className={`${styles.inputGroup} ${errors.message ? styles.hasError : ""} ${lang === "he" ? styles.rtl : ""}`}
            ref={(el) => {
              inputGroupsRef.current[2] = el;
            }}
          >
            <textarea
              id="contact-message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              className={`${styles.textarea} ${formData.message ? styles.filled : ""}`}
            />
            <label htmlFor="contact-message" className={styles.label}>
              {t.message}
            </label>
            {errors.message && (
              <span className={styles.error}>{t.errors.message}</span>
            )}
          </div>

          {/* ---- submit button ---- */}
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={status === "sending"}
            ref={submitRef}
          >
            {status === "sending" ? t.sending : t.send}
          </button>

          {/* send failed — tell the user instead of failing silently */}
          {status === "error" && (
            <p className={styles.sendError} role="alert">
              {t.sendError}
            </p>
          )}
        </form>
      </div>

      {/* ========================
          +++ DECORATION — bottom right
      ======================== */}
      <span className={styles.plusBottom} ref={plusBottomRef}>
        +++
      </span>
    </section>
  );
}
