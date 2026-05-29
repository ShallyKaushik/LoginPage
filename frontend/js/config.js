/**
 * config.js — She Can Foundation
 *
 * ⚠️ DEPLOYMENT: After deploying the backend to Render,
 * replace the PRODUCTION_URL below with your actual Render URL.
 *
 * Example: 'https://she-can-foundation-api.onrender.com/api'
 */

const IS_PRODUCTION = window.location.hostname !== 'localhost' &&
                      window.location.hostname !== '127.0.0.1';

const API_BASE = IS_PRODUCTION
  ? 'https://YOUR-RENDER-APP-NAME.onrender.com/api'   // ← Replace this after Render deploy
  : 'http://localhost:5000/api';

window.SCF_CONFIG = { API_BASE };
