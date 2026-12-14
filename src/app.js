import { APP_CONFIG, CATEGORIES, DURATIONS, LEVELS } from './config.js';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  enrichOffer,
  exportLedgerCsv,
  filterAndSortOffers,
  getActiveLearnerBookings,
  getCancellationQuote,
  getLearnerSessions,
  getMemberBalance,
  getMemberById,
  getMentorBookings,
  getMentorLeaderboard,
  getRecommendedOffers,
  getWalletSummary,
  rateBooking,
} from './engine.js';
import {
  loadDeployedUrl,
  loadRollNumber,
  loadState,
  loadTheme,
  resetDemoState,
  saveDeployedUrl,
  saveRollNumber,
  saveState,
  saveTheme,
} from './storage.js';

let appState = loadState();
let activeView = 'marketplace';
let filters = {
  search: '',
  category: 'ALL',
  level: 'ALL',
  sortBy: 'default',
};
let sessionsViewMode = 'list';
let pendingOfferSlots = [];
let bookingModalOfferId = null;
let ratingModalBookingId = null;
let globalFeedback = null; // { type: 'success' | 'error' | 'info', text: string }

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateTime(ms) {
  return new Date(ms).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatTimeRange(startMs, durationMinutes) {
  const start = new Date(startMs);
  const end = new Date(startMs + durationMinutes * 60 * 1000);
  const datePart = start.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const startTime = start.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  const endTime = end.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart}, ${startTime} – ${endTime}`;
}

function formatRelativeTime(targetMs, nowMs = Date.now()) {
  const diffMs = targetMs - nowMs;
  const absMins = Math.round(Math.abs(diffMs) / 60000);
  if (absMins < 60) {
    return diffMs >= 0 ? `in ${absMins}m` : `${absMins}m ago`;
  }
  const hrs = Math.floor(absMins / 60);
  const mins = absMins % 60;
  const label = mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  return diffMs >= 0 ? `in ${label}` : `${label} ago`;
}

function toLocalDateTimeInputValue(ms) {
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function setGlobalFeedback(type, text) {
  globalFeedback = { type, text };
  renderFeedbackBanner();
}

function clearGlobalFeedback() {
  globalFeedback = null;
  renderFeedbackBanner();
}

function renderFeedbackBanner() {
  const el = document.getElementById('global-feedback');
  if (!el) return;
  if (!globalFeedback) {
    el.className = 'feedback-banner hidden';
    el.innerHTML = '';
    return;
  }
  const typeClass =
    globalFeedback.type === 'error'
      ? 'feedback-error'
      : globalFeedback.type === 'info'
        ? 'feedback-info'
        : 'feedback-success';
  el.className = `feedback-banner ${typeClass}`;
  el.innerHTML = `
    <span>${escapeHtml(globalFeedback.text)}</span>
    <button type="button" class="btn btn-ghost btn-sm" id="dismiss-feedback-btn">Dismiss</button>
  `;
  const btn = document.getElementById('dismiss-feedback-btn');
  if (btn) btn.addEventListener('click', clearGlobalFeedback);
}

function renderRollNumber() {
  const roll = loadRollNumber();
  const els = [
    document.getElementById('roll-number-display'),
    document.getElementById('landing-roll-number'),
    document.getElementById('footer-roll-number'),
  ];
  for (const el of els) {
    if (el) el.textContent = roll;
  }
}

function renderDeployedLink() {
  const url = loadDeployedUrl();
  const landingLink = document.getElementById('landing-deployed-link');
  const landingBtn = document.getElementById('deployed-url-btn');
  const footerLink = document.getElementById('footer-deployed-link');

  if (url) {
    if (landingLink) {
      landingLink.textContent = url;
      landingLink.href = url;
      landingLink.classList.remove('hidden');
    }
    if (landingBtn) {
      landingBtn.textContent = 'Edit';
    }
    if (footerLink) {
      footerLink.textContent = url;
      footerLink.href = url;
    }
  } else {
    if (landingLink) {
      landingLink.classList.add('hidden');
      landingLink.removeAttribute('href');
    }
    if (landingBtn) {
      landingBtn.textContent = 'Set Deployed Link';
    }
    if (footerLink) {
      footerLink.textContent = 'Set URL after deploy';
      footerLink.removeAttribute('href');
    }
  }
}

function renderHeaderAndNav() {
  const select = document.getElementById('member-select');
  const activeId = appState.activeMemberId;

  select.innerHTML = appState.members
    .map((m) => {
      const bal = getMemberBalance(appState, m.id);
      return `<option value="${escapeHtml(m.id)}" ${
        m.id === activeId ? 'selected' : ''
      }>${escapeHtml(m.name)} (${bal} cr)</option>`;
    })
    .join('');

  const balance = getMemberBalance(appState, activeId);
  const activeCount = getActiveLearnerBookings(appState, activeId).length;
  const mentorBookedCount = getMentorBookings(appState, activeId).filter(
    (b) => b.status === 'Booked'
  ).length;

  document.getElementById('header-balance-pill').textContent = `${balance} credit${
    balance === 1 ? '' : 's'
  }`;
  document.getElementById('header-active-pill').textContent = `${activeCount}/${
    APP_CONFIG.maxActiveBookings
  } booked`;
  document.getElementById('nav-sessions-badge').textContent = String(activeCount);
  document.getElementById('nav-mentor-badge').textContent = String(mentorBookedCount);

  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.view === activeView);
  });

  const clockEl = document.getElementById('live-clock-chip');
  if (clockEl) {
    clockEl.textContent = `Now: ${new Date().toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }
}

function renderOfferCardHtml(offer, activeMemberId) {
  const isOwn = offer.mentorId === activeMemberId;
  const ratingText =
    offer.averageRating !== null
      ? `${offer.averageRating.toFixed(1)} ★ (${offer.ratingCount})`
      : 'No ratings yet';

  let actionBtnHtml = '';
  if (offer.isFullyBooked) {
    actionBtnHtml = `<button type="button" class="btn btn-secondary btn-sm" disabled>Fully Booked</button>`;
  } else if (isOwn) {
    actionBtnHtml = `<button type="button" class="btn btn-secondary btn-sm" data-open-offer="${escapeHtml(
      offer.id
    )}">Your Offer</button>`;
  } else {
    actionBtnHtml = `<button type="button" class="btn btn-primary btn-sm" data-open-offer="${escapeHtml(
      offer.id
    )}">View Slots &amp; Book</button>`;
  }

  return `
    <article class="card offer-card ${offer.isFullyBooked ? 'offer-full' : ''}">
      <div>
        <div class="offer-top-badges">
          <span class="badge badge-category">${escapeHtml(offer.category)}</span>
          <span class="badge badge-level">${escapeHtml(offer.level)}</span>
          ${
            offer.isFullyBooked
              ? '<span class="badge badge-full">Fully Booked</span>'
              : `<span class="badge badge-open">${offer.openSlotsCount} open slot${
                  offer.openSlotsCount === 1 ? '' : 's'
                }</span>`
          }
          ${isOwn ? '<span class="badge badge-warning">Your Offer</span>' : ''}
        </div>
        <h3 class="offer-title">${escapeHtml(offer.title)}</h3>
        <p class="offer-mentor">Mentor: <strong>${escapeHtml(offer.mentorName)}</strong></p>
        <p class="offer-desc">${escapeHtml(offer.description)}</p>
      </div>
      <div>
        <div class="offer-metrics">
          <div>
            <span class="offer-metric-label">Duration</span>
            <span class="offer-metric-value">${offer.durationMinutes} min</span>
          </div>
          <div>
            <span class="offer-metric-label">Credit Cost</span>
            <span class="offer-metric-value">${offer.creditCost} credit${
              offer.creditCost === 1 ? '' : 's'
            }</span>
          </div>
          <div>
            <span class="offer-metric-label">Average Rating</span>
            <span class="offer-metric-value">${escapeHtml(ratingText)}</span>
          </div>
          <div>
            <span class="offer-metric-label">Open Slots</span>
            <span class="offer-metric-value">${
              offer.isFullyBooked ? '0 (Full)' : offer.openSlotsCount
            }</span>
          </div>
        </div>
        <div class="offer-footer" style="margin-top: 12px;">
          <span class="slot-sub">${isOwn ? 'You teach this skill' : '1 learner per slot'}</span>
          ${actionBtnHtml}
        </div>
      </div>
    </article>
  `;
}

function renderMarketplaceOffersGrid() {
  const container = document.getElementById('offers-grid-container');
  const countEl = document.getElementById('marketplace-count');
  if (!container) return;

  const nowMs = Date.now();
  const offers = filterAndSortOffers(appState, filters, nowMs);

  if (countEl) {
    countEl.textContent = `Showing ${offers.length} of ${appState.offers.length} skill offers`;
  }

  if (offers.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No matching skill offers</h3>
        <p>Try clearing your search or adjusting the category and level filters.</p>
        <button type="button" class="btn btn-secondary btn-sm" id="empty-clear-filters">Reset Filters</button>
      </div>
    `;
    const btn = document.getElementById('empty-clear-filters');
    if (btn) {
      btn.addEventListener('click', () => {
        filters = { search: '', category: 'ALL', level: 'ALL', sortBy: 'default' };
        renderActiveView();
      });
    }
    return;
  }

  container.innerHTML = `
    <div class="offers-grid">
      ${offers.map((o) => renderOfferCardHtml(o, appState.activeMemberId)).join('')}
    </div>
  `;

  container.querySelectorAll('[data-open-offer]').forEach((btn) => {
    btn.addEventListener('click', () => openBookingModal(btn.dataset.openOffer));
  });
}

function renderMarketplaceView(root) {
  const nowMs = Date.now();
  const activeMember = getMemberById(appState, appState.activeMemberId);
  const recommended = getRecommendedOffers(appState, appState.activeMemberId, nowMs);

  const recommendedHtml =
    recommended.length > 0
      ? `
      <section class="recommended-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <strong>Recommended for ${escapeHtml(activeMember.name)}</strong>
            <span class="slot-sub"> · Based on categories you have booked before</span>
          </div>
        </div>
        <div class="recommended-grid">
          ${recommended
            .map(
              (o) => `
              <div class="card" style="padding:12px;">
                <div class="offer-top-badges">
                  <span class="badge badge-category">${escapeHtml(o.category)}</span>
                  <span class="badge badge-level">${escapeHtml(o.level)}</span>
                </div>
                <div style="font-weight:700;margin-bottom:4px;">${escapeHtml(o.title)}</div>
                <div class="slot-sub" style="margin-bottom:8px;">
                  ${escapeHtml(o.mentorName)} · ${o.durationMinutes}m · ${o.creditCost} cr
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-rec-offer="${escapeHtml(
                  o.id
                )}">View Slots</button>
              </div>
            `
            )
            .join('')}
        </div>
      </section>
    `
      : '';

  root.innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">Skill Marketplace</h2>
        <p class="section-subtitle" id="marketplace-count"></p>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="clear-filters-btn">Clear Filters</button>
    </div>

    ${recommendedHtml}

    <section class="card panel-gap" aria-label="Search and filters">
      <div class="filters-bar" style="margin-bottom:0;">
        <div class="filter-field">
          <label for="search-input">Search by Skill Title or Mentor</label>
          <input
            type="search"
            id="search-input"
            class="text-input"
            placeholder="e.g., Python, Maya, Guitar..."
            value="${escapeHtml(filters.search)}"
          />
        </div>
        <div class="filter-field">
          <label for="category-filter">Category</label>
          <select id="category-filter" class="select-input">
            <option value="ALL">All Categories</option>
            ${CATEGORIES.map(
              (cat) =>
                `<option value="${escapeHtml(cat)}" ${
                  filters.category === cat ? 'selected' : ''
                }>${escapeHtml(cat)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="filter-field">
          <label for="level-filter">Level</label>
          <select id="level-filter" class="select-input">
            <option value="ALL">All Levels</option>
            ${LEVELS.map(
              (lvl) =>
                `<option value="${escapeHtml(lvl)}" ${
                  filters.level === lvl ? 'selected' : ''
                }>${escapeHtml(lvl)}</option>`
            ).join('')}
          </select>
        </div>
        <div class="filter-field">
          <label for="sort-select">Sort By</label>
          <select id="sort-select" class="select-input">
            <option value="default" ${filters.sortBy === 'default' ? 'selected' : ''}>Open Offers First</option>
            <option value="cost_asc" ${filters.sortBy === 'cost_asc' ? 'selected' : ''}>Credit Cost: Low to High</option>
            <option value="cost_desc" ${filters.sortBy === 'cost_desc' ? 'selected' : ''}>Credit Cost: High to Low</option>
            <option value="rating_desc" ${filters.sortBy === 'rating_desc' ? 'selected' : ''}>Highest Rated</option>
            <option value="slots_desc" ${filters.sortBy === 'slots_desc' ? 'selected' : ''}>Most Open Slots</option>
          </select>
        </div>
      </div>
    </section>

    <div id="offers-grid-container"></div>
  `;

  document.getElementById('search-input').addEventListener('input', (e) => {
    filters.search = e.target.value;
    renderMarketplaceOffersGrid();
  });

  document.getElementById('category-filter').addEventListener('change', (e) => {
    filters.category = e.target.value;
    renderMarketplaceOffersGrid();
  });

  document.getElementById('level-filter').addEventListener('change', (e) => {
    filters.level = e.target.value;
    renderMarketplaceOffersGrid();
  });

  document.getElementById('sort-select').addEventListener('change', (e) => {
    filters.sortBy = e.target.value;
    renderMarketplaceOffersGrid();
  });

  document.getElementById('clear-filters-btn').addEventListener('click', () => {
    filters = { search: '', category: 'ALL', level: 'ALL', sortBy: 'default' };
    renderActiveView();
  });

  root.querySelectorAll('[data-rec-offer]').forEach((btn) => {
    btn.addEventListener('click', () => openBookingModal(btn.dataset.recOffer));
  });

  renderMarketplaceOffersGrid();
}

function renderWalletView(root) {
  const member = getMemberById(appState, appState.activeMemberId);
  const wallet = getWalletSummary(appState, appState.activeMemberId);

  const typeBadge = (type) => {
    if (type === 'booking') return '<span class="badge badge-booked">Booking</span>';
    if (type === 'refund') return '<span class="badge badge-warning">Refund</span>';
    return '<span class="badge badge-completed">Earning</span>';
  };

  root.innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">${escapeHtml(member.name)}’s Credit Wallet</h2>
        <p class="section-subtitle">Every credit change is recorded in the ledger and reconciled live.</p>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="export-csv-btn">Export Ledger CSV</button>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Current Balance</div>
        <div class="kpi-value">${wallet.balance} cr</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Starting Credits</div>
        <div class="kpi-value">${wallet.startingCredits} cr</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Total Earned</div>
        <div class="kpi-value" style="color:var(--success);">+${wallet.totalEarned} cr</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Spent / Refunded</div>
        <div class="kpi-value">-${wallet.totalSpent} / +${wallet.totalRefunded}</div>
      </div>
    </div>

    <div class="feedback-banner ${wallet.reconciled ? 'feedback-success' : 'feedback-error'}">
      <span>
        ${
          wallet.reconciled
            ? `Ledger Reconciled: ${wallet.startingCredits} starting credits + (${
                wallet.balance - wallet.startingCredits >= 0 ? '+' : ''
              }${wallet.balance - wallet.startingCredits} net ledger) = ${wallet.balance} credits.`
            : 'Ledger mismatch detected!'
        }
      </span>
      <span class="badge ${wallet.reconciled ? 'badge-completed' : 'badge-full'}">${
        wallet.reconciled ? '100% Exact' : 'Mismatch'
      }</span>
    </div>

    <section class="card">
      <h3 style="margin-top:0;">Transaction Ledger</h3>
      ${
        wallet.entriesNewestFirst.length === 0
          ? `<div class="empty-state">
              <h3>No transactions yet</h3>
              <p>${escapeHtml(member.name)} still has the full ${
                wallet.startingCredits
              } starting credits. Book a skill or teach a session to see entries here.</p>
            </div>`
          : `<div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date &amp; Time</th>
                    <th>Type</th>
                    <th>Session / Booking</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Balance After</th>
                  </tr>
                </thead>
                <tbody>
                  ${wallet.entriesNewestFirst
                    .map((e) => {
                      const amtClass =
                        e.amount > 0 ? 'amount-pos' : e.amount < 0 ? 'amount-neg' : 'amount-zero';
                      const amtText = e.amount > 0 ? `+${e.amount} cr` : `${e.amount} cr`;
                      return `
                        <tr>
                          <td>${escapeHtml(formatDateTime(e.timestampMs))}</td>
                          <td>${typeBadge(e.type)}</td>
                          <td><code>${escapeHtml(e.bookingId || '—')}</code></td>
                          <td>${escapeHtml(e.description)}</td>
                          <td class="${amtClass}">${escapeHtml(amtText)}</td>
                          <td><strong>${e.runningBalance} cr</strong></td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>`
      }
    </section>
  `;

  document.getElementById('export-csv-btn').addEventListener('click', () => {
    const csv = exportLedgerCsv(appState, appState.activeMemberId);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillswap-ledger-${appState.activeMemberId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setGlobalFeedback('success', 'Ledger exported as CSV.');
  });
}

function renderSessionsCalendar(sessions) {
  const upcoming = sessions
    .filter((s) => s.status === 'Booked')
    .sort((a, b) => a.startMs - b.startMs);

  if (upcoming.length === 0) {
    return `
      <div class="empty-state">
        <h3>No upcoming booked sessions</h3>
        <p>Booked sessions over the next 7 days appear on your calendar.</p>
      </div>
    `;
  }

  const groups = new Map();
  for (const s of upcoming) {
    const dayKey = new Date(s.startMs).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
    if (!groups.has(dayKey)) groups.set(dayKey, []);
    groups.get(dayKey).push(s);
  }

  return `
    <div class="calendar-grid">
      ${Array.from(groups.entries())
        .map(
          ([day, items]) => `
          <div class="calendar-day-card">
            <div class="calendar-day-title">${escapeHtml(day)}</div>
            ${items
              .map(
                (item) => `
                <div class="calendar-event">
                  <div style="font-weight:700;">${escapeHtml(item.offerTitle)}</div>
                  <div class="slot-sub">
                    ${new Date(item.startMs).toLocaleTimeString(undefined, {
                      hour: '2-digit',
                      minute: '2-digit',
                    })} · ${item.durationMinutes}m · ${escapeHtml(item.mentorName)}
                  </div>
                  <div class="slot-sub"><code>${escapeHtml(item.id)}</code> · ${item.creditCost} cr</div>
                </div>
              `
              )
              .join('')}
          </div>
        `
        )
        .join('')}
    </div>
  `;
}

function renderSessionsView(root) {
  const nowMs = Date.now();
  const member = getMemberById(appState, appState.activeMemberId);
  const sessions = getLearnerSessions(appState, appState.activeMemberId);

  const statusBadge = (status) => {
    if (status === 'Booked') return '<span class="badge badge-booked">Booked</span>';
    if (status === 'Completed') return '<span class="badge badge-completed">Completed</span>';
    return '<span class="badge badge-cancelled">Cancelled</span>';
  };

  root.innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">My Sessions (${escapeHtml(member.name)})</h2>
        <p class="section-subtitle">
          Track bookings, cancel with the 2-hour refund rule, and rate completed sessions once.
        </p>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn btn-sm ${
          sessionsViewMode === 'list' ? 'btn-primary' : 'btn-secondary'
        }" id="sessions-list-btn">List View</button>
        <button type="button" class="btn btn-sm ${
          sessionsViewMode === 'calendar' ? 'btn-primary' : 'btn-secondary'
        }" id="sessions-calendar-btn">Calendar View</button>
      </div>
    </div>

    ${
      sessionsViewMode === 'calendar'
        ? `<section class="card">${renderSessionsCalendar(sessions)}</section>`
        : `<section class="card">
            ${
              sessions.length === 0
                ? `<div class="empty-state">
                    <h3>No sessions booked yet</h3>
                    <p>Browse the Skill Marketplace to book your first peer session.</p>
                    <button type="button" class="btn btn-primary btn-sm" id="go-marketplace-btn">Browse Marketplace</button>
                  </div>`
                : `<div class="table-wrap">
                    <table class="data-table">
                      <thead>
                        <tr>
                          <th>Booking ID</th>
                          <th>Skill &amp; Mentor</th>
                          <th>Scheduled Time</th>
                          <th>Credits</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${sessions
                          .map((s) => {
                            let actionCell = '';
                            if (s.status === 'Booked') {
                              const quote = getCancellationQuote(s, nowMs);
                              actionCell = `
                                <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start;">
                                  <button type="button" class="btn btn-outline-danger btn-sm" data-cancel-booking="${escapeHtml(
                                    s.id
                                  )}">Cancel Session</button>
                                  <span class="slot-sub">Refund now: <strong>${
                                    quote.refundAmount
                                  } cr</strong> (${
                                    quote.isFullRefund ? '2+ hrs left' : '&lt;2 hrs, 50% floor'
                                  })</span>
                                </div>
                              `;
                            } else if (s.status === 'Completed') {
                              if (typeof s.rating === 'number') {
                                actionCell = `
                                  <div>
                                    <span class="badge badge-completed">Rated ${s.rating} ★</span>
                                    ${
                                      s.reviewNote
                                        ? `<div class="slot-sub" style="margin-top:4px;">"${escapeHtml(
                                            s.reviewNote
                                          )}"</div>`
                                        : ''
                                    }
                                  </div>
                                `;
                              } else {
                                actionCell = `
                                  <button type="button" class="btn btn-primary btn-sm" data-rate-booking="${escapeHtml(
                                    s.id
                                  )}">Rate Session (1–5 ★)</button>
                                `;
                              }
                            } else {
                              actionCell = `<span class="slot-sub">Refunded ${
                                s.refundAmount ?? 0
                              } cr · Slot freed</span>`;
                            }

                            return `
                              <tr>
                                <td><code>${escapeHtml(s.id)}</code></td>
                                <td>
                                  <strong>${escapeHtml(s.offerTitle)}</strong>
                                  <div class="slot-sub">Mentor: ${escapeHtml(s.mentorName)}</div>
                                </td>
                                <td>
                                  <div>${escapeHtml(
                                    formatTimeRange(s.startMs, s.durationMinutes)
                                  )}</div>
                                  <div class="slot-sub">${s.durationMinutes} min · ${escapeHtml(
                                    formatRelativeTime(s.startMs, nowMs)
                                  )}</div>
                                </td>
                                <td><strong>${s.creditCost} cr</strong></td>
                                <td>${statusBadge(s.status)}</td>
                                <td>${actionCell}</td>
                              </tr>
                            `;
                          })
                          .join('')}
                      </tbody>
                    </table>
                  </div>`
            }
          </section>`
    }
  `;

  document.getElementById('sessions-list-btn').addEventListener('click', () => {
    sessionsViewMode = 'list';
    renderActiveView();
  });
  document.getElementById('sessions-calendar-btn').addEventListener('click', () => {
    sessionsViewMode = 'calendar';
    renderActiveView();
  });

  const goMarketBtn = document.getElementById('go-marketplace-btn');
  if (goMarketBtn) {
    goMarketBtn.addEventListener('click', () => {
      activeView = 'marketplace';
      renderAll();
    });
  }

  root.querySelectorAll('[data-cancel-booking]').forEach((btn) => {
    btn.addEventListener('click', () => handleCancelBooking(btn.dataset.cancelBooking));
  });

  root.querySelectorAll('[data-rate-booking]').forEach((btn) => {
    btn.addEventListener('click', () => openRatingModal(btn.dataset.rateBooking));
  });
}

function renderMentorView(root) {
  const nowMs = Date.now();
  const mentor = getMemberById(appState, appState.activeMemberId);
  const mentorBookings = getMentorBookings(appState, appState.activeMemberId);
  const myOffers = appState.offers
    .filter((o) => o.mentorId === appState.activeMemberId)
    .map((o) => enrichOffer(appState, o, nowMs));
  const leaderboard = getMentorLeaderboard(appState);

  const defaultSlotValue = toLocalDateTimeInputValue(nowMs + 24 * 60 * 60 * 1000);

  root.innerHTML = `
    <div class="section-header">
      <div>
        <h2 class="section-title">Mentor Desk (${escapeHtml(mentor.name)})</h2>
        <p class="section-subtitle">
          Create skill offers, manage learner bookings sorted by start time, and earn credits on completion.
        </p>
      </div>
    </div>

    <div class="two-col-layout panel-gap">
      <!-- Create Offer Form -->
      <section class="card">
        <h3 style="margin-top:0;">Create New Skill Offer</h3>
        <div id="mentor-form-feedback" class="feedback-banner hidden" role="alert"></div>
        <form id="create-offer-form">
          <div class="form-group">
            <label for="offer-title-input">Skill Title</label>
            <input type="text" id="offer-title-input" class="text-input" placeholder="e.g., Intro to SQL Joins" />
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label for="offer-category-input">Category</label>
              <select id="offer-category-input" class="select-input">
                ${CATEGORIES.map(
                  (c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="offer-level-input">Level</label>
              <select id="offer-level-input" class="select-input">
                ${LEVELS.map(
                  (l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`
                ).join('')}
              </select>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label for="offer-duration-input">Duration</label>
              <select id="offer-duration-input" class="select-input">
                ${DURATIONS.map(
                  (d) => `<option value="${d}">${d} minutes</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="offer-cost-input">Credit Cost (1–5)</label>
              <input type="number" id="offer-cost-input" class="text-input" min="1" max="5" value="2" />
            </div>
          </div>

          <div class="form-group">
            <label for="offer-desc-input">Short Description (Optional)</label>
            <textarea id="offer-desc-input" class="text-input" rows="2" placeholder="What will learners practice in this session?"></textarea>
          </div>

          <div class="form-group">
            <label for="slot-datetime-input">Time Slots (Next 7 Days — At least 1 required)</label>
            <div class="slot-builder-row">
              <input type="datetime-local" id="slot-datetime-input" class="text-input" value="${defaultSlotValue}" />
              <button type="button" id="add-slot-btn" class="btn btn-secondary">Add Slot</button>
            </div>
            <div id="pending-slots-chips" class="slot-chips"></div>
          </div>

          <button type="submit" class="btn btn-primary" style="width:100%;">Publish Skill Offer</button>
        </form>
      </section>

      <!-- Incoming Bookings -->
      <section class="card">
        <h3 style="margin-top:0;">Bookings on Your Offers (Sorted by Start Time)</h3>
        ${
          mentorBookings.length === 0
            ? `<div class="empty-state">
                <h3>No bookings on your offers yet</h3>
                <p>When peers book your sessions, they will appear here in chronological order.</p>
              </div>`
            : `<div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Booking</th>
                      <th>Learner &amp; Time</th>
                      <th>Credits</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${mentorBookings
                      .map((b) => {
                        const hasStarted = nowMs >= b.startMs;
                        let badge = '<span class="badge badge-booked">Booked</span>';
                        if (b.status === 'Completed') {
                          badge = '<span class="badge badge-completed">Completed</span>';
                        } else if (b.status === 'Cancelled') {
                          badge = '<span class="badge badge-cancelled">Cancelled</span>';
                        }

                        let actionHtml = '';
                        if (b.status === 'Booked') {
                          actionHtml = `
                            <div style="display:flex;flex-direction:column;gap:5px;align-items:flex-start;">
                              <button type="button" class="btn btn-sm ${
                                hasStarted ? 'btn-success' : 'btn-secondary'
                              }" data-complete-booking="${escapeHtml(b.id)}">
                                Mark Completed
                              </button>
                              <span class="slot-sub">${
                                hasStarted
                                  ? 'Started — ready to complete'
                                  : `Starts ${escapeHtml(formatRelativeTime(b.startMs, nowMs))}`
                              }</span>
                            </div>
                          `;
                        } else if (b.status === 'Completed') {
                          actionHtml = `<span class="slot-sub">+${b.creditCost} cr earned${
                            typeof b.rating === 'number' ? ` · Rated ${b.rating} ★` : ''
                          }</span>`;
                        } else {
                          actionHtml = '<span class="slot-sub">Cancelled by learner</span>';
                        }

                        return `
                          <tr>
                            <td>
                              <code>${escapeHtml(b.id)}</code>
                              <div style="font-weight:700;margin-top:3px;">${escapeHtml(
                                b.offerTitle
                              )}</div>
                            </td>
                            <td>
                              <strong>${escapeHtml(b.learnerName)}</strong>
                              <div class="slot-sub">${escapeHtml(
                                formatTimeRange(b.startMs, b.durationMinutes)
                              )}</div>
                            </td>
                            <td><strong>${b.creditCost} cr</strong></td>
                            <td>${badge}</td>
                            <td>${actionHtml}</td>
                          </tr>
                        `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </section>
    </div>

    <div class="two-col-layout">
      <!-- Mentor's Own Offers -->
      <section class="card">
        <h3 style="margin-top:0;">Your Published Offers (${myOffers.length})</h3>
        ${
          myOffers.length === 0
            ? '<p class="slot-sub">You have not published any offers yet.</p>'
            : `<div class="table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Details</th>
                      <th>Open Slots</th>
                      <th>Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${myOffers
                      .map(
                        (o) => `
                        <tr>
                          <td><strong>${escapeHtml(o.title)}</strong></td>
                          <td>${escapeHtml(o.category)} · ${escapeHtml(o.level)} · ${
                            o.durationMinutes
                          }m · ${o.creditCost} cr</td>
                          <td>${
                            o.isFullyBooked
                              ? '<span class="badge badge-full">Fully Booked</span>'
                              : `${o.openSlotsCount} open`
                          }</td>
                          <td>${
                            o.averageRating !== null
                              ? `${o.averageRating.toFixed(1)} ★ (${o.ratingCount})`
                              : 'New'
                          }</td>
                        </tr>
                      `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }
      </section>

      <!-- Top Mentors Leaderboard -->
      <section class="card">
        <h3 style="margin-top:0;">Top Mentors Leaderboard</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Mentor</th>
                <th>Completed</th>
                <th>Credits Earned</th>
                <th>Avg Rating</th>
              </tr>
            </thead>
            <tbody>
              ${leaderboard
                .map(
                  (row, idx) => `
                  <tr>
                    <td><strong>${idx + 1}</strong></td>
                    <td>
                      <strong>${escapeHtml(row.name)}</strong>
                      <div class="slot-sub">${escapeHtml(row.major)}</div>
                    </td>
                    <td>${row.completedCount}</td>
                    <td>${row.creditsEarned} cr</td>
                    <td>${
                      row.avgRating !== null
                        ? `${row.avgRating.toFixed(1)} ★ (${row.ratedCount})`
                        : '—'
                    }</td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  renderPendingSlotsChips();

  document.getElementById('add-slot-btn').addEventListener('click', () => {
    const input = document.getElementById('slot-datetime-input');
    const feedbackEl = document.getElementById('mentor-form-feedback');
    const ms = new Date(input.value).getTime();

    if (!input.value || !Number.isFinite(ms)) {
      showInlineBanner(feedbackEl, 'error', 'Please pick a valid date and time for the slot.');
      return;
    }
    if (ms <= Date.now()) {
      showInlineBanner(feedbackEl, 'error', 'Slot rejected: time slot must be in the future.');
      return;
    }
    if (pendingOfferSlots.includes(ms)) {
      showInlineBanner(feedbackEl, 'error', 'That time slot is already in your list.');
      return;
    }

    hideInlineBanner(feedbackEl);
    pendingOfferSlots.push(ms);
    pendingOfferSlots.sort((a, b) => a - b);
    renderPendingSlotsChips();
  });

  document.getElementById('create-offer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const feedbackEl = document.getElementById('mentor-form-feedback');
    const title = document.getElementById('offer-title-input').value;
    const category = document.getElementById('offer-category-input').value;
    const level = document.getElementById('offer-level-input').value;
    const durationMinutes = Number(document.getElementById('offer-duration-input').value);
    const creditCost = Number(document.getElementById('offer-cost-input').value);
    const description = document.getElementById('offer-desc-input').value;

    const result = createOffer(
      appState,
      {
        mentorId: appState.activeMemberId,
        title,
        category,
        level,
        durationMinutes,
        creditCost,
        description,
        slotStartMsList: pendingOfferSlots,
      },
      Date.now()
    );

    if (!result.ok) {
      showInlineBanner(feedbackEl, 'error', result.error);
      return;
    }

    appState = result.state;
    saveState(appState);
    pendingOfferSlots = [];
    setGlobalFeedback(
      'success',
      `Published "${result.offer.title}" with ${result.offer.slots.length} open slot(s)!`
    );
    renderAll();
  });

  root.querySelectorAll('[data-complete-booking]').forEach((btn) => {
    btn.addEventListener('click', () => handleCompleteBooking(btn.dataset.completeBooking));
  });
}

function renderPendingSlotsChips() {
  const container = document.getElementById('pending-slots-chips');
  if (!container) return;
  if (pendingOfferSlots.length === 0) {
    container.innerHTML = '<span class="slot-sub">No slots added yet.</span>';
    return;
  }
  container.innerHTML = pendingOfferSlots
    .map(
      (ms, idx) => `
      <span class="slot-chip">
        ${escapeHtml(formatDateTime(ms))}
        <button type="button" data-remove-slot="${idx}" aria-label="Remove slot">×</button>
      </span>
    `
    )
    .join('');
  container.querySelectorAll('[data-remove-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pendingOfferSlots.splice(Number(btn.dataset.removeSlot), 1);
      renderPendingSlotsChips();
    });
  });
}

function showInlineBanner(el, type, message) {
  if (!el) return;
  el.className = `feedback-banner ${type === 'error' ? 'feedback-error' : 'feedback-success'}`;
  el.textContent = message;
}

function hideInlineBanner(el) {
  if (!el) return;
  el.className = 'feedback-banner hidden';
  el.textContent = '';
}

function openBookingModal(offerId) {
  bookingModalOfferId = offerId;
  const modal = document.getElementById('booking-modal');
  const feedbackEl = document.getElementById('modal-feedback');
  hideInlineBanner(feedbackEl);
  renderBookingModalContent();
  modal.classList.remove('hidden');
}

function closeBookingModal() {
  bookingModalOfferId = null;
  document.getElementById('booking-modal').classList.add('hidden');
}

function renderBookingModalContent() {
  if (!bookingModalOfferId) return;
  const rawOffer = appState.offers.find((o) => o.id === bookingModalOfferId);
  if (!rawOffer) {
    closeBookingModal();
    return;
  }

  const nowMs = Date.now();
  const offer = enrichOffer(appState, rawOffer, nowMs);
  const isOwn = offer.mentorId === appState.activeMemberId;

  document.getElementById('modal-offer-category').textContent = `${offer.category} · ${offer.level}`;
  document.getElementById('booking-modal-title').textContent = offer.title;
  document.getElementById('modal-offer-meta').textContent =
    `Mentor: ${offer.mentorName} · ${offer.durationMinutes} min · ${offer.creditCost} credit${
      offer.creditCost === 1 ? '' : 's'
    }`;
  document.getElementById('modal-offer-desc').textContent = offer.description;

  const feedbackEl = document.getElementById('modal-feedback');
  if (isOwn) {
    showInlineBanner(
      feedbackEl,
      'error',
      'Self-booking is blocked: you are the mentor for this offer.'
    );
  }

  const slotsSorted = offer.slots.slice().sort((a, b) => a.startMs - b.startMs);
  const slotsContainer = document.getElementById('modal-slots-list');

  slotsContainer.innerHTML = slotsSorted
    .map((slot) => {
      const isTaken = Boolean(slot.bookedByBookingId);
      const isPast = slot.startMs <= nowMs;
      let statusBadge = '<span class="badge badge-open">Open</span>';
      let btnLabel = `Book (${offer.creditCost} cr)`;
      let btnClass = 'btn-primary';

      if (isTaken) {
        statusBadge = '<span class="badge badge-full">Taken</span>';
        btnLabel = 'Slot Taken';
        btnClass = 'btn-secondary';
      } else if (isPast) {
        statusBadge = '<span class="badge badge-warning">Past</span>';
        btnLabel = 'Slot Passed';
        btnClass = 'btn-secondary';
      } else if (isOwn) {
        btnClass = 'btn-secondary';
      }

      return `
        <div class="slot-row">
          <div>
            <div class="slot-time">${escapeHtml(
              formatTimeRange(slot.startMs, offer.durationMinutes)
            )}</div>
            <div class="slot-sub">${escapeHtml(formatRelativeTime(slot.startMs, nowMs))}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            ${statusBadge}
            <button type="button" class="btn btn-sm ${btnClass}" data-book-slot="${escapeHtml(
              slot.id
            )}">${escapeHtml(btnLabel)}</button>
          </div>
        </div>
      `;
    })
    .join('');

  slotsContainer.querySelectorAll('[data-book-slot]').forEach((btn) => {
    btn.addEventListener('click', () => handleBookSlot(offer.id, btn.dataset.bookSlot));
  });
}

function handleBookSlot(offerId, slotId) {
  const result = bookSession(
    appState,
    {
      learnerId: appState.activeMemberId,
      offerId,
      slotId,
    },
    Date.now()
  );

  const modalFeedback = document.getElementById('modal-feedback');
  if (!result.ok) {
    showInlineBanner(modalFeedback, 'error', result.error);
    return;
  }

  appState = result.state;
  saveState(appState);
  closeBookingModal();
  setGlobalFeedback(
    'success',
    `Booking confirmed! ID: ${result.booking.id} · "${result.booking.offerTitle}" booked for ${formatDateTime(
      result.booking.startMs
    )} (-${result.booking.creditCost} credits).`
  );
  renderAll();
}

function handleCancelBooking(bookingId) {
  const result = cancelBooking(
    appState,
    { memberId: appState.activeMemberId, bookingId },
    Date.now()
  );
  if (!result.ok) {
    setGlobalFeedback('error', result.error);
    return;
  }
  appState = result.state;
  saveState(appState);
  setGlobalFeedback(
    'success',
    `Session ${bookingId} cancelled (${
      result.isFullRefund ? 'full refund' : '50% refund rounded down'
    }: +${result.refundAmount} credit${result.refundAmount === 1 ? '' : 's'}). Time slot is now open again.`
  );
  renderAll();
}

function handleCompleteBooking(bookingId) {
  const result = completeBooking(
    appState,
    { mentorId: appState.activeMemberId, bookingId },
    Date.now()
  );
  if (!result.ok) {
    setGlobalFeedback('error', result.error);
    return;
  }
  appState = result.state;
  saveState(appState);
  setGlobalFeedback(
    'success',
    `Session ${bookingId} marked Completed! +${result.earnedCredits} credit${
      result.earnedCredits === 1 ? '' : 's'
    } added to your wallet.`
  );
  renderAll();
}

function openRatingModal(bookingId) {
  const booking = appState.bookings.find((b) => b.id === bookingId);
  if (!booking) return;
  ratingModalBookingId = bookingId;
  document.getElementById('rating-modal-subtitle').textContent =
    `${booking.offerTitle} with ${booking.mentorName} (${booking.id})`;
  document.getElementById('rating-select').value = '5';
  document.getElementById('rating-note').value = '';
  hideInlineBanner(document.getElementById('rating-modal-feedback'));
  document.getElementById('rating-modal').classList.remove('hidden');
}

function closeRatingModal() {
  ratingModalBookingId = null;
  document.getElementById('rating-modal').classList.add('hidden');
}

function openRollModal() {
  document.getElementById('roll-input').value =
    loadRollNumber() === 'ROLL-NO-PENDING' ? '' : loadRollNumber();
  document.getElementById('roll-modal').classList.remove('hidden');
}

function closeRollModal() {
  document.getElementById('roll-modal').classList.add('hidden');
}

function openDeployedModal() {
  document.getElementById('deployed-input').value = loadDeployedUrl();
  document.getElementById('deployed-modal').classList.remove('hidden');
}

function closeDeployedModal() {
  document.getElementById('deployed-modal').classList.add('hidden');
}

function renderActiveView() {
  const root = document.getElementById('view-root');
  if (!root) return;
  if (activeView === 'marketplace') renderMarketplaceView(root);
  else if (activeView === 'wallet') renderWalletView(root);
  else if (activeView === 'sessions') renderSessionsView(root);
  else if (activeView === 'mentor') renderMentorView(root);
}

function renderAll() {
  renderRollNumber();
  renderDeployedLink();
  renderHeaderAndNav();
  renderFeedbackBanner();
  renderActiveView();
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }
}

function init() {
  applyTheme(loadTheme());

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    saveTheme(next);
  });

  document.getElementById('member-select').addEventListener('change', (e) => {
    appState.activeMemberId = e.target.value;
    saveState(appState);
    closeBookingModal();
    closeRatingModal();
    pendingOfferSlots = [];
    const member = getMemberById(appState, appState.activeMemberId);
    setGlobalFeedback('info', `Switched active member to ${member.name}.`);
    renderAll();
  });

  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeView = tab.dataset.view;
      renderAll();
    });
  });

  document.getElementById('reset-demo-btn').addEventListener('click', () => {
    appState = resetDemoState();
    pendingOfferSlots = [];
    filters = { search: '', category: 'ALL', level: 'ALL', sortBy: 'default' };
    closeBookingModal();
    closeRatingModal();
    setGlobalFeedback('success', 'Demo data has been reset to fresh initial state.');
    renderAll();
  });

  document.getElementById('close-booking-modal').addEventListener('click', closeBookingModal);
  document.getElementById('booking-modal').addEventListener('click', (e) => {
    if (e.target.id === 'booking-modal') closeBookingModal();
  });

  document.getElementById('close-rating-modal').addEventListener('click', closeRatingModal);
  document.getElementById('cancel-rating-btn').addEventListener('click', closeRatingModal);
  document.getElementById('rating-modal').addEventListener('click', (e) => {
    if (e.target.id === 'rating-modal') closeRatingModal();
  });

  document.getElementById('rating-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!ratingModalBookingId) return;
    const rating = Number(document.getElementById('rating-select').value);
    const reviewNote = document.getElementById('rating-note').value;

    const result = rateBooking(
      appState,
      {
        learnerId: appState.activeMemberId,
        bookingId: ratingModalBookingId,
        rating,
        reviewNote,
      },
      Date.now()
    );

    if (!result.ok) {
      showInlineBanner(document.getElementById('rating-modal-feedback'), 'error', result.error);
      return;
    }

    appState = result.state;
    saveState(appState);
    closeRatingModal();
    setGlobalFeedback('success', `Thank you! Submitted ${rating} ★ rating for session ${result.booking.id}.`);
    renderAll();
  });

  document.getElementById('roll-badge-btn').addEventListener('click', openRollModal);
  document.getElementById('close-roll-modal').addEventListener('click', closeRollModal);
  document.getElementById('cancel-roll-btn').addEventListener('click', closeRollModal);
  document.getElementById('roll-modal').addEventListener('click', (e) => {
    if (e.target.id === 'roll-modal') closeRollModal();
  });
  document.getElementById('roll-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('roll-input').value.trim();
    if (!val) return;
    saveRollNumber(val);
    closeRollModal();
    renderRollNumber();
    setGlobalFeedback('success', `Roll number updated to ${val}.`);
  });

  document.getElementById('deployed-url-btn').addEventListener('click', openDeployedModal);
  document.getElementById('close-deployed-modal').addEventListener('click', closeDeployedModal);
  document.getElementById('cancel-deployed-btn').addEventListener('click', closeDeployedModal);
  document.getElementById('deployed-modal').addEventListener('click', (e) => {
    if (e.target.id === 'deployed-modal') closeDeployedModal();
  });
  document.getElementById('deployed-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('deployed-input').value.trim();
    if (!val) return;
    saveDeployedUrl(val);
    closeDeployedModal();
    renderDeployedLink();
    setGlobalFeedback('success', `Live deployed link updated to ${val}.`);
  });

  renderAll();
}

init();
