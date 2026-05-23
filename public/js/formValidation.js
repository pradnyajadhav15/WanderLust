// public/js/formValidation.js
// ─── Bootstrap Client-Side Form Validation ────────────────────────────────────
// Applies Bootstrap's .was-validated styles and blocks submission on invalid forms.
// Requires Bootstrap 5's validation CSS to be loaded in the page.

(() => {
  "use strict";

  const initFormValidation = () => {
    const forms = document.querySelectorAll(".needs-validation");

    if (!forms.length) return; // exit early if no forms on this page

    forms.forEach((form) => {
      form.addEventListener("submit", handleSubmit, false);
    });
  };

  const handleSubmit = (event) => {
    const form = event.currentTarget; // more reliable than closing over `form`

    if (!form.checkValidity()) {
      event.preventDefault();
      event.stopPropagation();
      focusFirstInvalidField(form); // guide the user to the first problem
    }

    form.classList.add("was-validated");
  };

  // Moves focus to the first invalid field so keyboard and screen-reader
  // users don't have to hunt for the error.
  const focusFirstInvalidField = (form) => {
    const firstInvalid = form.querySelector(":invalid");
    if (firstInvalid) firstInvalid.focus();
  };

  // Initialise after the DOM is ready — works whether the script is
  // loaded in <head> or at the bottom of <body>
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFormValidation);
  } else {
    initFormValidation();
  }
})();