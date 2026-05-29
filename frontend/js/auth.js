/**
 * auth.js — She Can Foundation
 * Handles admin login, token storage, and redirect logic.
 */

const TOKEN_KEY = 'scf_admin_token';
const EMAIL_KEY = 'scf_admin_email';

// ── If already authenticated, go straight to dashboard ────────
(function checkAuth() {
  if (localStorage.getItem(TOKEN_KEY)) {
    window.location.replace('admin.html');
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  const API_BASE = window.SCF_CONFIG.API_BASE;

  // ── Initialise Feather icons ──────────────────────────────
  if (window.feather) feather.replace();

  // ── DOM refs ──────────────────────────────────────────────
  const loginForm      = document.getElementById('loginForm');
  const loginBtn       = document.getElementById('loginBtn');
  const loginError     = document.getElementById('loginError');
  const emailInput     = document.getElementById('adminEmail');
  const passwordInput  = document.getElementById('adminPassword');
  const passwordToggle = document.getElementById('passwordToggle');

  // ── Password visibility toggle ────────────────────────────
  passwordToggle.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    const icon = passwordToggle.querySelector('svg') || passwordToggle.querySelector('i');
    if (icon) {
      icon.setAttribute('data-feather', isPassword ? 'eye-off' : 'eye');
      if (window.feather) feather.replace();
    }
  });

  // ── Error display ─────────────────────────────────────────
  function showLoginError(message) {
    loginError.textContent = message;
    loginError.classList.add('visible');
    emailInput.classList.add('is-invalid');
    passwordInput.classList.add('is-invalid');
  }

  function clearLoginError() {
    loginError.classList.remove('visible');
    emailInput.classList.remove('is-invalid');
    passwordInput.classList.remove('is-invalid');
  }

  // ── Loading state ─────────────────────────────────────────
  function setLoading(isLoading) {
    loginBtn.disabled = isLoading;
    loginBtn.classList.toggle('loading', isLoading);
  }

  // ── Form submit ───────────────────────────────────────────
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearLoginError();

    const email    = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      showLoginError('Please enter both email and password.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Invalid credentials. Please try again.');
      }

      // Persist token and email
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(EMAIL_KEY, email);

      // Redirect to dashboard
      window.location.replace('admin.html');
    } catch (err) {
      showLoginError(err.message);
    } finally {
      setLoading(false);
    }
  });

  // ── Clear errors on input ─────────────────────────────────
  [emailInput, passwordInput].forEach((el) => {
    el.addEventListener('input', clearLoginError);
  });
});
