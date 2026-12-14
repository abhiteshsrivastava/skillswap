import { APP_CONFIG, CATEGORIES, DURATIONS, LEVELS } from './config.js';

const HOUR_MS = 60 * 60 * 1000;
const MIN_MS = 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

function nextDayAtHour(baseMs, daysAhead, hour, minute = 0) {
  const d = new Date(baseMs + daysAhead * DAY_MS);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
}

export function createSeedState(nowMs = Date.now()) {
  const members = [
    {
      id: 'm1',
      name: 'Aarav Sharma',
      major: 'Computer Science',
      bio: 'Python, algorithms, and backend tooling.',
    },
    {
      id: 'm2',
      name: 'Maya Lin',
      major: 'Interaction Design',
      bio: 'Figma systems, UI wireframing, and accessibility.',
    },
    {
      id: 'm3',
      name: 'Rohan Verma',
      major: 'Software Engineering',
      bio: 'React, TypeScript, and REST APIs.',
    },
    {
      id: 'm4',
      name: 'Sofia Patel',
      major: 'Applied Mathematics',
      bio: 'Calculus, linear algebra, and acoustic guitar.',
    },
    {
      id: 'm5',
      name: 'Liam O’Connor',
      major: 'Linguistics',
      bio: 'Conversational Spanish and academic writing.',
    },
    {
      id: 'm6',
      name: 'Priya Nair',
      major: 'Data Science & Music',
      bio: 'Statistics, Excel modeling, and classical piano.',
    },
  ];

  // Relative timestamps so all time-sensitive test scenarios work immediately
  const pastStart45m = nowMs - 45 * MIN_MS;
  const pastCompletedStart = nowMs - 26 * HOUR_MS;
  const future65m = nowMs + 65 * MIN_MS; // < 2h cancellation rule test
  const future5h = nowMs + 5 * HOUR_MS; // >= 2h cancellation rule test

  const tDay1_10 = nextDayAtHour(nowMs, 1, 10, 0);
  const tDay1_1030 = nextDayAtHour(nowMs, 1, 10, 30); // overlaps tDay1_10 (60m)
  const tDay1_14 = nextDayAtHour(nowMs, 1, 14, 0);
  const tDay1_16 = nextDayAtHour(nowMs, 1, 16, 0);
  const tDay2_11 = nextDayAtHour(nowMs, 2, 11, 0);
  const tDay2_1130 = nextDayAtHour(nowMs, 2, 11, 30); // overlaps tDay2_11 (60m)
  const tDay2_15 = nextDayAtHour(nowMs, 2, 15, 0);
  const tDay3_10 = nextDayAtHour(nowMs, 3, 10, 0);
  const tDay3_17 = nextDayAtHour(nowMs, 3, 17, 0);
  const tDay4_11 = nextDayAtHour(nowMs, 4, 11, 0);
  const tDay4_18 = nextDayAtHour(nowMs, 4, 18, 0);
  const tDay5_14 = nextDayAtHour(nowMs, 5, 14, 0);
  const tDay6_11 = nextDayAtHour(nowMs, 6, 11, 0);
  const tDay6_15 = nextDayAtHour(nowMs, 6, 15, 0);

  const offers = [
    {
      id: 'o1',
      title: 'Python Debugging & Clean Functions',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Beginner',
      durationMinutes: 60,
      creditCost: 3,
      description: 'Hands-on debugging clinic for Python scripts, loops, and modular functions.',
      slots: [
        { id: 'o1-s1', startMs: tDay1_10, bookedByBookingId: null },
        { id: 'o1-s2', startMs: tDay2_15, bookedByBookingId: null },
        { id: 'o1-s3', startMs: tDay4_11, bookedByBookingId: null },
      ],
    },
    {
      id: 'o2',
      title: 'Figma Auto-Layout & Components',
      mentorId: 'm2',
      category: 'Design',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      description: 'Build responsive UI cards and reusable component variants in Figma.',
      slots: [
        { id: 'o2-s1', startMs: pastStart45m, bookedByBookingId: 'BK-1001' },
        { id: 'o2-s2', startMs: tDay1_1030, bookedByBookingId: null },
        { id: 'o2-s3', startMs: tDay3_10, bookedByBookingId: null },
      ],
    },
    {
      id: 'o3',
      title: 'UI Wireframing Sprint',
      mentorId: 'm2',
      category: 'Design',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      description: 'Turn a rough app idea into crisp low-fidelity wireframes in 30 minutes.',
      slots: [
        { id: 'o3-s1', startMs: pastCompletedStart, bookedByBookingId: 'BK-1002' },
        { id: 'o3-s2', startMs: tDay2_11, bookedByBookingId: null },
        { id: 'o3-s3', startMs: tDay5_14, bookedByBookingId: null },
      ],
    },
    {
      id: 'o4',
      title: 'React State & Hooks Workshop',
      mentorId: 'm3',
      category: 'Programming',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 4,
      description: 'Master useState, useEffect pitfalls, and custom hooks with live examples.',
      slots: [
        { id: 'o4-s1', startMs: tDay1_14, bookedByBookingId: null },
        { id: 'o4-s2', startMs: tDay3_17, bookedByBookingId: null },
        { id: 'o4-s3', startMs: tDay6_11, bookedByBookingId: null },
      ],
    },
    {
      id: 'o5',
      title: 'System Design & REST API Architecture',
      mentorId: 'm3',
      category: 'Programming',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      description: 'Design scalable endpoints, caching strategies, and error contracts.',
      slots: [
        { id: 'o5-s1', startMs: tDay2_1130, bookedByBookingId: null },
        { id: 'o5-s2', startMs: tDay4_18, bookedByBookingId: null },
      ],
    },
    {
      id: 'o6',
      title: 'Calculus II: Integration Techniques',
      mentorId: 'm4',
      category: 'Academics',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      description: 'Step-by-step practice on substitution, integration by parts, and series.',
      slots: [
        { id: 'o6-s1', startMs: future5h, bookedByBookingId: 'BK-1003' },
        { id: 'o6-s2', startMs: tDay1_16, bookedByBookingId: null },
        { id: 'o6-s3', startMs: tDay4_11, bookedByBookingId: null },
      ],
    },
    {
      id: 'o7',
      title: 'Acoustic Guitar Fingerpicking Basics',
      mentorId: 'm4',
      category: 'Music',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      description: 'Learn steady thumb basslines and simple chord transitions.',
      slots: [
        { id: 'o7-s1', startMs: tDay1_10, bookedByBookingId: null },
        { id: 'o7-s2', startMs: tDay3_10, bookedByBookingId: null },
        { id: 'o7-s3', startMs: tDay6_15, bookedByBookingId: null },
      ],
    },
    {
      id: 'o8',
      title: 'Conversational Spanish Practice',
      mentorId: 'm5',
      category: 'Languages',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      description: 'Guided everyday dialogues, pronunciation tips, and travel phrases.',
      slots: [
        { id: 'o8-s1', startMs: tDay1_14, bookedByBookingId: null },
        { id: 'o8-s2', startMs: tDay2_15, bookedByBookingId: null },
        { id: 'o8-s3', startMs: tDay5_14, bookedByBookingId: null },
      ],
    },
    {
      id: 'o9',
      title: 'Technical Essay & Resume Polish',
      mentorId: 'm5',
      category: 'Career & Writing',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      description: 'Tighten your structure, impact bullets, and project storytelling.',
      slots: [
        { id: 'o9-s1', startMs: future65m, bookedByBookingId: 'BK-1004' },
        { id: 'o9-s2', startMs: tDay2_11, bookedByBookingId: null },
        { id: 'o9-s3', startMs: tDay4_18, bookedByBookingId: null },
      ],
    },
    {
      id: 'o10',
      title: 'Probability & Hypothesis Testing',
      mentorId: 'm6',
      category: 'Academics',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      description: 'Deep dive into p-values, confidence intervals, and A/B test power.',
      slots: [
        { id: 'o10-s1', startMs: tDay1_16, bookedByBookingId: null },
        { id: 'o10-s2', startMs: tDay3_17, bookedByBookingId: null },
      ],
    },
    {
      id: 'o11',
      title: 'Classical Piano Scales & Sight-Reading',
      mentorId: 'm6',
      category: 'Music',
      level: 'Intermediate',
      durationMinutes: 30,
      creditCost: 2,
      description: 'Build hand independence and sight-reading fluency.',
      slots: [
        { id: 'o11-s1', startMs: tDay2_15, bookedByBookingId: null },
        { id: 'o11-s2', startMs: tDay6_11, bookedByBookingId: null },
      ],
    },
    {
      id: 'o12',
      title: 'Data Structures & Graph Algorithms',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 4,
      description: 'BFS, DFS, shortest paths, and interview problem patterns.',
      slots: [
        { id: 'o12-s1', startMs: tDay3_10, bookedByBookingId: null },
        { id: 'o12-s2', startMs: tDay5_14, bookedByBookingId: null },
      ],
    },
    {
      id: 'o13',
      title: 'French Pronunciation & Café Dialogues',
      mentorId: 'm2',
      category: 'Languages',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      description: 'Friendly speaking practice for beginners with accent coaching.',
      slots: [
        { id: 'o13-s1', startMs: tDay1_10, bookedByBookingId: null },
        { id: 'o13-s2', startMs: tDay4_11, bookedByBookingId: null },
      ],
    },
    {
      id: 'o14',
      title: 'SQL Joins & Query Optimization (Popular)',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Intermediate',
      durationMinutes: 30,
      creditCost: 2,
      description: 'Practical indexing, CTEs, and avoiding N+1 query bottlenecks.',
      slots: [
        { id: 'o14-s1', startMs: tDay3_17, bookedByBookingId: 'BK-1005' },
        { id: 'o14-s2', startMs: tDay6_15, bookedByBookingId: 'BK-1006' },
      ],
    },
  ];

  const bookings = [
    {
      id: 'BK-1001',
      offerId: 'o2',
      offerTitle: 'Figma Auto-Layout & Components',
      mentorId: 'm2',
      mentorName: 'Maya Lin',
      learnerId: 'm4',
      learnerName: 'Sofia Patel',
      slotId: 'o2-s1',
      startMs: pastStart45m,
      endMs: pastStart45m + 60 * MIN_MS,
      durationMinutes: 60,
      creditCost: 3,
      status: 'Booked',
      createdAtMs: nowMs - 6 * HOUR_MS,
      cancelledAtMs: null,
      completedAtMs: null,
      refundAmount: null,
      rating: null,
      reviewNote: '',
      ratedAtMs: null,
    },
    {
      id: 'BK-1002',
      offerId: 'o3',
      offerTitle: 'UI Wireframing Sprint',
      mentorId: 'm2',
      mentorName: 'Maya Lin',
      learnerId: 'm4',
      learnerName: 'Sofia Patel',
      slotId: 'o3-s1',
      startMs: pastCompletedStart,
      endMs: pastCompletedStart + 30 * MIN_MS,
      durationMinutes: 30,
      creditCost: 2,
      status: 'Completed',
      createdAtMs: nowMs - 36 * HOUR_MS,
      cancelledAtMs: null,
      completedAtMs: nowMs - 25 * HOUR_MS,
      refundAmount: null,
      rating: 5,
      reviewNote: 'Super clear wireframing workflow!',
      ratedAtMs: nowMs - 24 * HOUR_MS,
    },
    {
      id: 'BK-1003',
      offerId: 'o6',
      offerTitle: 'Calculus II: Integration Techniques',
      mentorId: 'm4',
      mentorName: 'Sofia Patel',
      learnerId: 'm3',
      learnerName: 'Rohan Verma',
      slotId: 'o6-s1',
      startMs: future5h,
      endMs: future5h + 60 * MIN_MS,
      durationMinutes: 60,
      creditCost: 3,
      status: 'Booked',
      createdAtMs: nowMs - 3 * HOUR_MS,
      cancelledAtMs: null,
      completedAtMs: null,
      refundAmount: null,
      rating: null,
      reviewNote: '',
      ratedAtMs: null,
    },
    {
      id: 'BK-1004',
      offerId: 'o9',
      offerTitle: 'Technical Essay & Resume Polish',
      mentorId: 'm5',
      mentorName: 'Liam O’Connor',
      learnerId: 'm3',
      learnerName: 'Rohan Verma',
      slotId: 'o9-s1',
      startMs: future65m,
      endMs: future65m + 60 * MIN_MS,
      durationMinutes: 60,
      creditCost: 3,
      status: 'Booked',
      createdAtMs: nowMs - 2 * HOUR_MS,
      cancelledAtMs: null,
      completedAtMs: null,
      refundAmount: null,
      rating: null,
      reviewNote: '',
      ratedAtMs: null,
    },
    {
      id: 'BK-1005',
      offerId: 'o14',
      offerTitle: 'SQL Joins & Query Optimization (Popular)',
      mentorId: 'm1',
      mentorName: 'Aarav Sharma',
      learnerId: 'm5',
      learnerName: 'Liam O’Connor',
      slotId: 'o14-s1',
      startMs: tDay3_17,
      endMs: tDay3_17 + 30 * MIN_MS,
      durationMinutes: 30,
      creditCost: 2,
      status: 'Booked',
      createdAtMs: nowMs - 4 * HOUR_MS,
      cancelledAtMs: null,
      completedAtMs: null,
      refundAmount: null,
      rating: null,
      reviewNote: '',
      ratedAtMs: null,
    },
    {
      id: 'BK-1006',
      offerId: 'o14',
      offerTitle: 'SQL Joins & Query Optimization (Popular)',
      mentorId: 'm1',
      mentorName: 'Aarav Sharma',
      learnerId: 'm5',
      learnerName: 'Liam O’Connor',
      slotId: 'o14-s2',
      startMs: tDay6_15,
      endMs: tDay6_15 + 30 * MIN_MS,
      durationMinutes: 30,
      creditCost: 2,
      status: 'Booked',
      createdAtMs: nowMs - 3.5 * HOUR_MS,
      cancelledAtMs: null,
      completedAtMs: null,
      refundAmount: null,
      rating: null,
      reviewNote: '',
      ratedAtMs: null,
    },
  ];

  const ledger = [
    {
      id: 'TX-1001',
      memberId: 'm4',
      type: 'booking',
      amount: -2,
      bookingId: 'BK-1002',
      offerId: 'o3',
      description: 'Booked "UI Wireframing Sprint"',
      timestampMs: nowMs - 36 * HOUR_MS,
    },
    {
      id: 'TX-1002',
      memberId: 'm2',
      type: 'earning',
      amount: 2,
      bookingId: 'BK-1002',
      offerId: 'o3',
      description: 'Earned from teaching "UI Wireframing Sprint"',
      timestampMs: nowMs - 25 * HOUR_MS,
    },
    {
      id: 'TX-1003',
      memberId: 'm4',
      type: 'booking',
      amount: -3,
      bookingId: 'BK-1001',
      offerId: 'o2',
      description: 'Booked "Figma Auto-Layout & Components"',
      timestampMs: nowMs - 6 * HOUR_MS,
    },
    {
      id: 'TX-1004',
      memberId: 'm5',
      type: 'booking',
      amount: -2,
      bookingId: 'BK-1005',
      offerId: 'o14',
      description: 'Booked "SQL Joins & Query Optimization (Popular)"',
      timestampMs: nowMs - 4 * HOUR_MS,
    },
    {
      id: 'TX-1005',
      memberId: 'm5',
      type: 'booking',
      amount: -2,
      bookingId: 'BK-1006',
      offerId: 'o14',
      description: 'Booked "SQL Joins & Query Optimization (Popular)"',
      timestampMs: nowMs - 3.5 * HOUR_MS,
    },
    {
      id: 'TX-1006',
      memberId: 'm3',
      type: 'booking',
      amount: -3,
      bookingId: 'BK-1003',
      offerId: 'o6',
      description: 'Booked "Calculus II: Integration Techniques"',
      timestampMs: nowMs - 3 * HOUR_MS,
    },
    {
      id: 'TX-1007',
      memberId: 'm3',
      type: 'booking',
      amount: -3,
      bookingId: 'BK-1004',
      offerId: 'o9',
      description: 'Booked "Technical Essay & Resume Polish"',
      timestampMs: nowMs - 2 * HOUR_MS,
    },
  ];

  return {
    version: 1,
    activeMemberId: 'm1',
    nextBookingSeq: 1007,
    nextOfferSeq: 15,
    nextTxSeq: 1008,
    members,
    offers,
    bookings,
    ledger,
  };
}

export function getMemberById(state, memberId) {
  return state.members.find((m) => m.id === memberId) || null;
}

export function getMemberLedger(state, memberId) {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => a.timestampMs - b.timestampMs);
}

export function getMemberBalance(state, memberId) {
  const entries = getMemberLedger(state, memberId);
  return entries.reduce((sum, entry) => sum + entry.amount, APP_CONFIG.startingCredits);
}

export function getWalletSummary(state, memberId) {
  const entries = getMemberLedger(state, memberId);
  let totalSpent = 0;
  let totalRefunded = 0;
  let totalEarned = 0;
  let running = APP_CONFIG.startingCredits;

  const entriesWithRunning = entries.map((entry) => {
    if (entry.type === 'booking') totalSpent += Math.abs(entry.amount);
    if (entry.type === 'refund') totalRefunded += entry.amount;
    if (entry.type === 'earning') totalEarned += entry.amount;
    running += entry.amount;
    return {
      ...entry,
      runningBalance: running,
    };
  });

  const balance = running;
  const ledgerSum = entries.reduce((acc, e) => acc + e.amount, 0);
  const reconciled = balance === APP_CONFIG.startingCredits + ledgerSum;

  return {
    startingCredits: APP_CONFIG.startingCredits,
    balance,
    totalSpent,
    totalRefunded,
    totalEarned,
    reconciled,
    entriesChronological: entriesWithRunning,
    entriesNewestFirst: entriesWithRunning.slice().reverse(),
  };
}

export function getOfferRatingStats(state, offerId) {
  const rated = state.bookings.filter(
    (b) => b.offerId === offerId && b.status === 'Completed' && typeof b.rating === 'number'
  );
  if (rated.length === 0) {
    return { averageRating: null, ratingCount: 0 };
  }
  const sum = rated.reduce((acc, b) => acc + b.rating, 0);
  return {
    averageRating: Math.round((sum / rated.length) * 10) / 10,
    ratingCount: rated.length,
  };
}

export function getOpenSlotsForOffer(offer, nowMs = Date.now()) {
  return offer.slots.filter((slot) => !slot.bookedByBookingId && slot.startMs > nowMs);
}

export function enrichOffer(state, offer, nowMs = Date.now()) {
  const mentor = getMemberById(state, offer.mentorId);
  const openSlots = getOpenSlotsForOffer(offer, nowMs);
  const { averageRating, ratingCount } = getOfferRatingStats(state, offer.id);
  return {
    ...offer,
    mentorName: mentor ? mentor.name : 'Unknown Mentor',
    openSlotsCount: openSlots.length,
    isFullyBooked: openSlots.length === 0,
    averageRating,
    ratingCount,
  };
}

export function filterAndSortOffers(
  state,
  { search = '', category = 'ALL', level = 'ALL', sortBy = 'default' } = {},
  nowMs = Date.now()
) {
  const q = search.trim().toLowerCase();
  const enriched = state.offers.map((offer) => enrichOffer(state, offer, nowMs));

  const filtered = enriched.filter((offer) => {
    if (q) {
      const matchesTitle = offer.title.toLowerCase().includes(q);
      const matchesMentor = offer.mentorName.toLowerCase().includes(q);
      if (!matchesTitle && !matchesMentor) return false;
    }
    if (category !== 'ALL' && offer.category !== category) return false;
    if (level !== 'ALL' && offer.level !== level) return false;
    return true;
  });

  filtered.sort((a, b) => {
    if (sortBy === 'cost_asc') {
      return a.creditCost - b.creditCost || a.title.localeCompare(b.title);
    }
    if (sortBy === 'cost_desc') {
      return b.creditCost - a.creditCost || a.title.localeCompare(b.title);
    }
    if (sortBy === 'rating_desc') {
      const rA = a.averageRating ?? -1;
      const rB = b.averageRating ?? -1;
      return rB - rA || b.ratingCount - a.ratingCount || a.creditCost - b.creditCost;
    }
    if (sortBy === 'slots_desc') {
      return b.openSlotsCount - a.openSlotsCount || a.creditCost - b.creditCost;
    }
    // Default: open offers first, then title
    if (a.isFullyBooked !== b.isFullyBooked) {
      return a.isFullyBooked ? 1 : -1;
    }
    return a.title.localeCompare(b.title);
  });

  return filtered;
}

export function getActiveLearnerBookings(state, learnerId) {
  return state.bookings.filter((b) => b.learnerId === learnerId && b.status === 'Booked');
}

export function bookSession(state, { learnerId, offerId, slotId }, nowMs = Date.now()) {
  const learner = getMemberById(state, learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected member was not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer was not found.' };
  }

  const mentor = getMemberById(state, offer.mentorId);
  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot was not found.' };
  }

  // Block 5: Self-booking
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      code: 'SELF_BOOKING',
      error: 'You cannot book your own skill offer.',
    };
  }

  // Block 2a: Already taken
  if (slot.bookedByBookingId) {
    return {
      ok: false,
      code: 'SLOT_TAKEN',
      error: 'Slot unavailable: this time slot is already taken by another learner.',
    };
  }

  // Block 2b: In the past
  if (slot.startMs <= nowMs) {
    return {
      ok: false,
      code: 'SLOT_PAST',
      error: 'Slot unavailable: this time slot is in the past.',
    };
  }

  // Block 3: Max 3 active bookings per learner
  const activeBookings = getActiveLearnerBookings(state, learnerId);
  if (activeBookings.length >= APP_CONFIG.maxActiveBookings) {
    return {
      ok: false,
      code: 'MAX_ACTIVE_BOOKINGS',
      error: `Booking limit reached: you already have ${APP_CONFIG.maxActiveBookings} active bookings.`,
    };
  }

  // Block 4: Overlapping session time
  const newStartMs = slot.startMs;
  const newEndMs = slot.startMs + offer.durationMinutes * MIN_MS;
  const overlap = activeBookings.find(
    (b) => newStartMs < b.endMs && b.startMs < newEndMs
  );
  if (overlap) {
    return {
      ok: false,
      code: 'TIME_OVERLAP',
      error: `Time overlap detected: you already have an active session ("${overlap.offerTitle}") during this time.`,
    };
  }

  // Block 1: Enough credits
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      code: 'INSUFFICIENT_CREDITS',
      error: `Not enough credits: you have ${balance} credit${balance === 1 ? '' : 's'}, but this session costs ${offer.creditCost}.`,
    };
  }

  // Apply atomic update
  const next = cloneState(state);
  const bookingId = `BK-${next.nextBookingSeq++}`;
  const txId = `TX-${next.nextTxSeq++}`;

  const nextOffer = next.offers.find((o) => o.id === offerId);
  const nextSlot = nextOffer.slots.find((s) => s.id === slotId);
  nextSlot.bookedByBookingId = bookingId;

  const booking = {
    id: bookingId,
    offerId: offer.id,
    offerTitle: offer.title,
    mentorId: offer.mentorId,
    mentorName: mentor ? mentor.name : 'Unknown Mentor',
    learnerId: learner.id,
    learnerName: learner.name,
    slotId: slot.id,
    startMs: newStartMs,
    endMs: newEndMs,
    durationMinutes: offer.durationMinutes,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAtMs: nowMs,
    cancelledAtMs: null,
    completedAtMs: null,
    refundAmount: null,
    rating: null,
    reviewNote: '',
    ratedAtMs: null,
  };

  next.bookings.push(booking);
  next.ledger.push({
    id: txId,
    memberId: learner.id,
    type: 'booking',
    amount: -offer.creditCost,
    bookingId,
    offerId: offer.id,
    description: `Booked "${offer.title}"`,
    timestampMs: nowMs,
  });

  return { ok: true, state: next, booking };
}

export function getCancellationQuote(booking, nowMs = Date.now()) {
  const msUntilStart = booking.startMs - nowMs;
  const isFullRefund = msUntilStart >= APP_CONFIG.cancellationWindowMs;
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost / 2);
  return {
    msUntilStart,
    isFullRefund,
    refundAmount,
    ruleLabel: isFullRefund
      ? 'Full refund (at least 2 hours before start)'
      : '50% refund rounded down (less than 2 hours before start)',
  };
}

export function cancelBooking(state, { memberId, bookingId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking was not found.' };
  }
  if (booking.learnerId !== memberId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.' };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      code: 'CANNOT_CANCEL_COMPLETED',
      error: 'Not allowed: a Completed session cannot be cancelled.',
    };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      code: 'ALREADY_CANCELLED',
      error: 'This session has already been cancelled.',
    };
  }

  const quote = getCancellationQuote(booking, nowMs);
  const next = cloneState(state);
  const nextBooking = next.bookings.find((b) => b.id === bookingId);
  nextBooking.status = 'Cancelled';
  nextBooking.cancelledAtMs = nowMs;
  nextBooking.refundAmount = quote.refundAmount;

  const nextOffer = next.offers.find((o) => o.id === booking.offerId);
  if (nextOffer) {
    const nextSlot = nextOffer.slots.find((s) => s.id === booking.slotId);
    if (nextSlot && nextSlot.bookedByBookingId === bookingId) {
      nextSlot.bookedByBookingId = null;
    }
  }

  const txId = `TX-${next.nextTxSeq++}`;
  next.ledger.push({
    id: txId,
    memberId,
    type: 'refund',
    amount: quote.refundAmount,
    bookingId: booking.id,
    offerId: booking.offerId,
    description: `${quote.isFullRefund ? 'Full refund' : '50% late-cancel refund'} for "${booking.offerTitle}"`,
    timestampMs: nowMs,
  });

  return {
    ok: true,
    state: next,
    booking: nextBooking,
    refundAmount: quote.refundAmount,
    isFullRefund: quote.isFullRefund,
  };
}

export function completeBooking(state, { mentorId, bookingId }, nowMs = Date.now()) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking was not found.' };
  }
  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Only the mentor for this offer can mark it completed.' };
  }
  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      code: 'CANNOT_COMPLETE_CANCELLED',
      error: 'Not allowed: a Cancelled session cannot be marked as Completed.',
    };
  }
  if (booking.status === 'Completed') {
    return {
      ok: false,
      code: 'ALREADY_COMPLETED',
      error: 'This session is already marked as Completed.',
    };
  }
  if (nowMs < booking.startMs) {
    return {
      ok: false,
      code: 'SESSION_NOT_STARTED',
      error: 'Not allowed: a session can only be marked Completed after its start time.',
    };
  }

  const next = cloneState(state);
  const nextBooking = next.bookings.find((b) => b.id === bookingId);
  nextBooking.status = 'Completed';
  nextBooking.completedAtMs = nowMs;

  const txId = `TX-${next.nextTxSeq++}`;
  next.ledger.push({
    id: txId,
    memberId: mentorId,
    type: 'earning',
    amount: booking.creditCost,
    bookingId: booking.id,
    offerId: booking.offerId,
    description: `Earned from teaching "${booking.offerTitle}"`,
    timestampMs: nowMs,
  });

  return {
    ok: true,
    state: next,
    booking: nextBooking,
    earnedCredits: booking.creditCost,
  };
}

export function rateBooking(
  state,
  { learnerId, bookingId, rating, reviewNote = '' },
  nowMs = Date.now()
) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking was not found.' };
  }
  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Only the learner who attended can rate this session.' };
  }
  if (booking.status !== 'Completed') {
    return {
      ok: false,
      code: 'NOT_COMPLETED',
      error: 'You can only rate a session once it is marked Completed.',
    };
  }
  if (booking.rating !== null && booking.rating !== undefined) {
    return {
      ok: false,
      code: 'ALREADY_RATED',
      error: 'Rating blocked: you have already rated this completed session.',
    };
  }

  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return {
      ok: false,
      code: 'INVALID_RATING',
      error: 'Please choose a rating between 1 and 5 stars.',
    };
  }

  const next = cloneState(state);
  const nextBooking = next.bookings.find((b) => b.id === bookingId);
  nextBooking.rating = numericRating;
  nextBooking.reviewNote = String(reviewNote || '').trim().slice(0, 240);
  nextBooking.ratedAtMs = nowMs;

  return { ok: true, state: next, booking: nextBooking };
}

export function createOffer(
  state,
  { mentorId, title, category, level, durationMinutes, creditCost, description = '', slotStartMsList },
  nowMs = Date.now()
) {
  const mentor = getMemberById(state, mentorId);
  if (!mentor) {
    return { ok: false, error: 'Selected mentor was not found.' };
  }

  const cleanTitle = String(title || '').trim();
  if (cleanTitle.length < 3) {
    return {
      ok: false,
      code: 'INVALID_TITLE',
      error: 'Please enter a descriptive skill title (at least 3 characters).',
    };
  }

  if (!CATEGORIES.includes(category)) {
    return {
      ok: false,
      code: 'INVALID_CATEGORY',
      error: 'Please select a valid category.',
    };
  }

  if (!LEVELS.includes(level)) {
    return {
      ok: false,
      code: 'INVALID_LEVEL',
      error: 'Please select a valid skill level.',
    };
  }

  const numericDuration = Number(durationMinutes);
  if (!DURATIONS.includes(numericDuration)) {
    return {
      ok: false,
      code: 'INVALID_DURATION',
      error: 'Duration must be 30 or 60 minutes.',
    };
  }

  const numericCost = Number(creditCost);
  if (!Number.isInteger(numericCost) || numericCost < 1 || numericCost > 5) {
    return {
      ok: false,
      code: 'INVALID_COST',
      error: 'Credit cost must be a whole number between 1 and 5.',
    };
  }

  if (!Array.isArray(slotStartMsList) || slotStartMsList.length === 0) {
    return {
      ok: false,
      code: 'NO_SLOTS',
      error: 'Please add at least one future time slot for your offer.',
    };
  }

  const sortedSlots = slotStartMsList
    .map((ms) => Number(ms))
    .sort((a, b) => a - b);

  for (const startMs of sortedSlots) {
    if (!Number.isFinite(startMs) || startMs <= nowMs) {
      return {
        ok: false,
        code: 'PAST_SLOT',
        error: 'All time slots must be in the future.',
      };
    }
    if (startMs > nowMs + 8 * DAY_MS) {
      return {
        ok: false,
        code: 'SLOT_TOO_FAR',
        error: 'Time slots should be scheduled within the next 7 days.',
      };
    }
  }

  for (let i = 1; i < sortedSlots.length; i++) {
    const prevEnd = sortedSlots[i - 1] + numericDuration * MIN_MS;
    if (sortedSlots[i] < prevEnd) {
      return {
        ok: false,
        code: 'OVERLAPPING_OFFER_SLOTS',
        error: 'Time slots on the same offer cannot overlap each other.',
      };
    }
  }

  const next = cloneState(state);
  const offerId = `o${next.nextOfferSeq++}`;
  const slots = sortedSlots.map((startMs, idx) => ({
    id: `${offerId}-s${idx + 1}`,
    startMs,
    bookedByBookingId: null,
  }));

  const newOffer = {
    id: offerId,
    title: cleanTitle,
    mentorId,
    category,
    level,
    durationMinutes: numericDuration,
    creditCost: numericCost,
    description:
      String(description || '').trim() ||
      `Peer-led ${numericDuration}-minute ${level.toLowerCase()} session on ${cleanTitle}.`,
    slots,
  };

  next.offers.unshift(newOffer);
  return { ok: true, state: next, offer: newOffer };
}

export function getMentorBookings(state, mentorId) {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .slice()
    .sort((a, b) => a.startMs - b.startMs);
}

export function getLearnerSessions(state, learnerId) {
  return state.bookings
    .filter((b) => b.learnerId === learnerId)
    .slice()
    .sort((a, b) => {
      // Booked first chronologically, then Completed/Cancelled newest-first
      if (a.status === 'Booked' && b.status !== 'Booked') return -1;
      if (a.status !== 'Booked' && b.status === 'Booked') return 1;
      if (a.status === 'Booked') return a.startMs - b.startMs;
      return b.startMs - a.startMs;
    });
}

export function getRecommendedOffers(state, memberId, nowMs = Date.now()) {
  const memberBookings = state.bookings.filter((b) => b.learnerId === memberId);
  if (memberBookings.length === 0) return [];

  const bookedOfferIds = new Set(memberBookings.map((b) => b.offerId));
  const categoryCounts = new Map();
  for (const b of memberBookings) {
    const offer = state.offers.find((o) => o.id === b.offerId);
    if (offer) {
      categoryCounts.set(offer.category, (categoryCounts.get(offer.category) || 0) + 1);
    }
  }

  return state.offers
    .map((o) => enrichOffer(state, o, nowMs))
    .filter(
      (o) =>
        o.mentorId !== memberId &&
        !o.isFullyBooked &&
        !bookedOfferIds.has(o.id) &&
        categoryCounts.has(o.category)
    )
    .sort((a, b) => {
      const catDiff = (categoryCounts.get(b.category) || 0) - (categoryCounts.get(a.category) || 0);
      return catDiff || (b.averageRating ?? 0) - (a.averageRating ?? 0);
    })
    .slice(0, 3);
}

export function getMentorLeaderboard(state) {
  const stats = state.members.map((member) => {
    const completed = state.bookings.filter(
      (b) => b.mentorId === member.id && b.status === 'Completed'
    );
    const rated = completed.filter((b) => typeof b.rating === 'number');
    const avgRating =
      rated.length > 0
        ? Math.round((rated.reduce((s, b) => s + b.rating, 0) / rated.length) * 10) / 10
        : null;
    const creditsEarned = completed.reduce((s, b) => s + b.creditCost, 0);
    const activeOffersCount = state.offers.filter((o) => o.mentorId === member.id).length;

    return {
      memberId: member.id,
      name: member.name,
      major: member.major,
      completedCount: completed.length,
      creditsEarned,
      avgRating,
      ratedCount: rated.length,
      activeOffersCount,
    };
  });

  return stats.sort(
    (a, b) =>
      b.completedCount - a.completedCount ||
      (b.avgRating ?? -1) - (a.avgRating ?? -1) ||
      b.creditsEarned - a.creditsEarned ||
      a.name.localeCompare(b.name)
  );
}

export function exportLedgerCsv(state, memberId) {
  const member = getMemberById(state, memberId);
  const wallet = getWalletSummary(state, memberId);
  const headers = ['Tx ID', 'Date', 'Type', 'Amount', 'Running Balance', 'Booking ID', 'Description'];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = wallet.entriesChronological.map((e) => [
    e.id,
    new Date(e.timestampMs).toISOString(),
    e.type,
    e.amount > 0 ? `+${e.amount}` : String(e.amount),
    String(e.runningBalance),
    e.bookingId || '',
    e.description,
  ]);

  const metaRow = [
    '# Member',
    member ? member.name : memberId,
    'Starting Credits',
    String(wallet.startingCredits),
    'Current Balance',
    String(wallet.balance),
    wallet.reconciled ? 'RECONCILED' : 'MISMATCH',
  ];

  return [headers, ...rows, metaRow].map((row) => row.map(escape).join(',')).join('\n');
}
