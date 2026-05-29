/**
 * admin.js — She Can Foundation
 * Protected admin dashboard: fetch, search, delete submissions.
 */

const TOKEN_KEY = 'scf_admin_token';
const EMAIL_KEY = 'scf_admin_email';

// ── Auth guard — redirect if no token (runs immediately) ──────
(function authGuard() {
  if (!localStorage.getItem(TOKEN_KEY)) {
    window.location.replace('login.html');
  }
})();

// ── HTML escape helper ────────────────────────────────────────
function escapeHtml(str) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(str).replace(/[&<>"']/g, (m) => map[m]);
}

document.addEventListener('DOMContentLoaded', () => {
  const API_BASE = window.SCF_CONFIG.API_BASE;

  // ── Initialise Feather icons ──────────────────────────────
  if (window.feather) feather.replace();

  // ── DOM refs ──────────────────────────────────────────────
  const tableBody         = document.getElementById('tableBody');
  const searchInput       = document.getElementById('searchInput');
  const logoutBtn         = document.getElementById('logoutBtn');
  const adminEmailDisplay = document.getElementById('adminEmailDisplay');

  const statTotal    = document.getElementById('statTotal');
  const statToday    = document.getElementById('statToday');
  const statFiltered = document.getElementById('statFiltered');

  const deleteModal    = document.getElementById('deleteModal');
  const modalCancel    = document.getElementById('modalCancel');
  const modalConfirm   = document.getElementById('modalConfirm');
  const toastContainer = document.getElementById('toastContainer');

  // ── State ─────────────────────────────────────────────────
  let allSubmissions = [];
  let deleteTargetId = null;

  // ── Initialise ────────────────────────────────────────────
  adminEmailDisplay.textContent = localStorage.getItem(EMAIL_KEY) || 'Admin';
  fetchSubmissions();

  // ── Auth header helper ────────────────────────────────────
  function authHeaders() {
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
    };
  }

  // ── Logout ────────────────────────────────────────────────
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    window.location.replace('login.html');
  });

  // ── Fetch all submissions ─────────────────────────────────
  async function fetchSubmissions() {
    showTableLoading();
    try {
      const res = await fetch(`${API_BASE}/submissions`, { headers: authHeaders() });

      if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        window.location.replace('login.html');
        return;
      }

      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      allSubmissions = data.data || [];
      updateStats();
      renderTable(allSubmissions);
    } catch (err) {
      showTableError(err.message || 'Failed to load submissions.');
    }
  }

  // ── Update stat cards ─────────────────────────────────────
  function updateStats() {
    const today = new Date().toDateString();
    const todayCount = allSubmissions.filter(
      (s) => new Date(s.createdAt).toDateString() === today
    ).length;

    statTotal.textContent    = allSubmissions.length;
    statToday.textContent    = todayCount;
    statFiltered.textContent = allSubmissions.length;
  }

  // ── Render table rows ─────────────────────────────────────
  function renderTable(submissions) {
    tableBody.innerHTML = '';
    statFiltered.textContent = submissions.length;

    if (submissions.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="table-empty">
              <div class="empty-icon" aria-hidden="true">📭</div>
              <p class="empty-title">No submissions found</p>
              <p class="empty-text">Try a different search term or wait for new submissions.</p>
            </div>
          </td>
        </tr>`;
      return;
    }

    submissions.forEach((sub, index) => {
      const row = document.createElement('tr');
      row.dataset.id = sub._id;

      const date = new Date(sub.createdAt);
      const formattedDate = date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      const formattedTime = date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });

      const shortMsg =
        sub.message.length > 120
          ? sub.message.slice(0, 120) + '…'
          : sub.message;

      row.innerHTML = `
        <td><span class="row-index">${index + 1}</span></td>
        <td class="td-name">${escapeHtml(sub.name)}</td>
        <td class="td-email">${escapeHtml(sub.email)}</td>
        <td class="td-message" title="${escapeHtml(sub.message)}">${escapeHtml(shortMsg)}</td>
        <td class="td-date">${formattedDate}<br><small>${formattedTime}</small></td>
        <td>
          <button
            class="btn-delete"
            data-id="${sub._id}"
            aria-label="Delete submission from ${escapeHtml(sub.name)}"
            type="button"
          >
            🗑 Delete
          </button>
        </td>`;

      tableBody.appendChild(row);
    });

    // Attach delete listeners
    tableBody.querySelectorAll('.btn-delete').forEach((btn) => {
      btn.addEventListener('click', () => openDeleteModal(btn.dataset.id));
    });

    if (window.feather) feather.replace();
  }

  // ── Loading / error rows ──────────────────────────────────
  function showTableLoading() {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="table-loading">
            <div class="table-spinner" aria-hidden="true"></div>
            <p style="color:var(--clr-dash-muted);font-size:.875rem;">Loading submissions…</p>
          </div>
        </td>
      </tr>`;
  }

  function showTableError(msg) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="table-empty">
            <div class="empty-icon" aria-hidden="true">⚠️</div>
            <p class="empty-title">Error loading data</p>
            <p class="empty-text">${escapeHtml(msg)}</p>
          </div>
        </td>
      </tr>`;
  }

  // ── Search / filter ───────────────────────────────────────
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) {
      renderTable(allSubmissions);
      return;
    }
    const filtered = allSubmissions.filter(
      (s) =>
        s.name.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query) ||
        s.message.toLowerCase().includes(query)
    );
    renderTable(filtered);
  });

  // ── Delete modal ──────────────────────────────────────────
  function openDeleteModal(id) {
    deleteTargetId = id;
    deleteModal.classList.add('visible');
    modalConfirm.focus();
  }

  function closeDeleteModal() {
    deleteModal.classList.remove('visible');
    deleteTargetId = null;
  }

  modalCancel.addEventListener('click', closeDeleteModal);
  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDeleteModal();
  });

  modalConfirm.addEventListener('click', async () => {
    if (!deleteTargetId) return;
    closeDeleteModal();
    await deleteSubmission(deleteTargetId);
  });

  // ── Delete API call ───────────────────────────────────────
  async function deleteSubmission(id) {
    try {
      const res = await fetch(`${API_BASE}/submissions/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });

      if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        window.location.replace('login.html');
        return;
      }

      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      allSubmissions = allSubmissions.filter((s) => s._id !== id);
      updateStats();

      const query = searchInput.value.trim().toLowerCase();
      if (query) {
        const filtered = allSubmissions.filter(
          (s) =>
            s.name.toLowerCase().includes(query) ||
            s.email.toLowerCase().includes(query) ||
            s.message.toLowerCase().includes(query)
        );
        renderTable(filtered);
      } else {
        renderTable(allSubmissions);
      }

      showToast('Submission deleted successfully.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to delete submission.', 'error');
    }
  }

  // ── Toast notification ────────────────────────────────────
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${type === 'success' ? '✅' : '❌'}</span>
      <span>${escapeHtml(message)}</span>`;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'toast-in .3s ease reverse both';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
});
