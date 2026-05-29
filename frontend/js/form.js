/**
 * form.js — She Can Foundation
 * Handles form validation, submission, and success state.
 */

// ── Validators ───────────────────────────────────────────────
const validators = {
  name(value) {
    if (!value.trim()) return 'Full name is required.';
    if (value.trim().length < 2) return 'Name must be at least 2 characters.';
    if (value.trim().length > 100) return 'Name cannot exceed 100 characters.';
    return '';
  },
  email(value) {
    if (!value.trim()) return 'Email address is required.';
    const re = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
    if (!re.test(value.trim())) return 'Please enter a valid email address.';
    return '';
  },
  message(value) {
    if (!value.trim()) return 'Message is required.';
    if (value.trim().length < 10) return 'Message must be at least 10 characters.';
    if (value.trim().length > 2000) return 'Message cannot exceed 2000 characters.';
    return '';
  },
};

document.addEventListener('DOMContentLoaded', () => {
  const API_BASE = window.SCF_CONFIG.API_BASE;

  // ── Initialise Feather icons ────────────────────────────────
  if (window.feather) feather.replace();

  // ── DOM refs ────────────────────────────────────────────────
  const form          = document.getElementById('contactForm');
  const submitBtn     = document.getElementById('submitBtn');
  const successBanner = document.getElementById('successBanner');
  const resetBtn      = document.getElementById('resetBtn');

  const fields = {
    name:    document.getElementById('name'),
    email:   document.getElementById('email'),
    message: document.getElementById('message'),
  };

  const errors = {
    name:    document.getElementById('name-error'),
    email:   document.getElementById('email-error'),
    message: document.getElementById('message-error'),
  };

  // ── Show / clear field error ────────────────────────────────
  function showError(fieldName, message) {
    const field = fields[fieldName];
    const errorEl = errors[fieldName];
    field.classList.add('is-invalid');
    field.classList.remove('is-valid');
    errorEl.textContent = message;
    errorEl.classList.add('visible');
  }

  function clearError(fieldName) {
    const field = fields[fieldName];
    const errorEl = errors[fieldName];
    field.classList.remove('is-invalid');
    field.classList.add('is-valid');
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }

  // ── Real-time validation on blur/input ──────────────────────
  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener('blur', () => {
      const err = validators[key](fields[key].value);
      err ? showError(key, err) : clearError(key);
    });

    fields[key].addEventListener('input', () => {
      if (fields[key].classList.contains('is-invalid')) {
        const err = validators[key](fields[key].value);
        err ? showError(key, err) : clearError(key);
      }
    });
  });

  // ── Validate all fields ─────────────────────────────────────
  function validateAll() {
    let valid = true;
    Object.keys(fields).forEach((key) => {
      const err = validators[key](fields[key].value);
      if (err) { showError(key, err); valid = false; }
      else       clearError(key);
    });
    return valid;
  }

  // ── Loading state helpers ───────────────────────────────────
  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle('loading', isLoading);
  }

  // ── Show success state ──────────────────────────────────────
  function showSuccess() {
    form.style.display = 'none';
    successBanner.classList.add('visible');
    successBanner.focus();
  }

  // ── Reset form ──────────────────────────────────────────────
  function resetForm() {
    form.reset();
    Object.keys(fields).forEach((key) => {
      fields[key].classList.remove('is-valid', 'is-invalid');
      errors[key].classList.remove('visible');
    });
    form.style.display = '';
    successBanner.classList.remove('visible');
    fields.name.focus();
  }

  resetBtn.addEventListener('click', resetForm);

  // ── Form submit ─────────────────────────────────────────────
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateAll()) {
      const firstInvalid = Object.values(fields).find((f) =>
        f.classList.contains('is-invalid')
      );
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    setLoading(true);

    const payload = {
      name:    fields.name.value.trim(),
      email:   fields.email.value.trim(),
      message: fields.message.value.trim(),
    };

    try {
      const res = await fetch(`${API_BASE}/submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Submission failed. Please try again.');
      }

      showSuccess();
    } catch (err) {
      const globalErr = document.createElement('p');
      globalErr.style.cssText =
        'color:var(--clr-error);font-size:.84rem;margin-top:.5rem;font-weight:500;text-align:center;';
      globalErr.textContent = err.message;
      form.insertAdjacentElement('beforeend', globalErr);
      setTimeout(() => globalErr.remove(), 5000);
    } finally {
      setLoading(false);
    }
  });
});

