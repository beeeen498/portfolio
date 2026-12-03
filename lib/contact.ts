/* ========================
   CONTACT FORM — data + validation (no React, so it can be tested)
======================== */

export type ContactForm = {
  fullName: string;
  email: string;
  message: string;
};

/* true = that field is invalid */
export type ContactErrors = Record<keyof ContactForm, boolean>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* trims every field — validate and send the same values */
export function cleanContactForm(form: ContactForm): ContactForm {
  return {
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    message: form.message.trim(),
  };
}

/* name + message required, email must look like an email */
export function validateContactForm(form: ContactForm): ContactErrors {
  const clean = cleanContactForm(form);
  return {
    fullName: !clean.fullName,
    email: !EMAIL_REGEX.test(clean.email),
    message: !clean.message,
  };
}

export function hasErrors(errors: ContactErrors): boolean {
  return Object.values(errors).some(Boolean);
}
