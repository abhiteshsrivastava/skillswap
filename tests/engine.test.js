import { APP_CONFIG } from '../src/config.js';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  createSeedState,
  enrichOffer,
  exportLedgerCsv,
  filterAndSortOffers,
  getMemberBalance,
  getMentorBookings,
  getWalletSummary,
  rateBooking,
} from '../src/engine.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (!condition) {
    failed++;
    print(`FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  passed++;
}

function assertAllWalletsReconciled(state, contextLabel) {
  for (const member of state.members) {
    const summary = getWalletSummary(state, member.id);
    assert(
      summary.reconciled === true,
      `${contextLabel}: wallet reconciled for ${member.id}`
    );
    const ledgerSum = summary.entriesChronological.reduce((acc, e) => acc + e.amount, 0);
    assert(
      summary.balance === APP_CONFIG.startingCredits + ledgerSum,
      `${contextLabel}: balance (${summary.balance}) === 10 + ledgerSum (${ledgerSum}) for ${member.id}`
    );
  }
}

const BASE_NOW = new Date('2026-12-14T14:00:00+05:30').getTime();

// 1. Seed state checks
{
  const state = createSeedState(BASE_NOW);
  assert(state.offers.length >= 12, 'Seed has at least 12 offers');
  assertAllWalletsReconciled(state, 'seed');
  assert(getMemberBalance(state, 'm1') === 10, 'Fresh member m1 has 10 credits');
  assert(getMemberBalance(state, 'm3') === 4, 'Member m3 has 4 credits');
  const fullOffer = enrichOffer(state, state.offers.find((o) => o.id === 'o14'), BASE_NOW);
  assert(fullOffer.isFullyBooked === true, 'Offer o14 is Fully Booked');
}

// 2. Marketplace search + both filters + sorting together
{
  const state = createSeedState(BASE_NOW);
  const res = filterAndSortOffers(
    state,
    { search: 'a', category: 'Programming', level: 'Intermediate', sortBy: 'cost_asc' },
    BASE_NOW
  );
  assert(res.length >= 2, 'Combined search + category + level returns expected offers');
  for (let i = 1; i < res.length; i++) {
    assert(res[i].creditCost >= res[i - 1].creditCost, 'Sorted ascending by creditCost');
  }
  const byMentor = filterAndSortOffers(state, { search: 'Maya' }, BASE_NOW);
  assert(
    byMentor.length >= 2 && byMentor.every((o) => o.mentorName.includes('Maya')),
    'Search by mentor name works'
  );
}

// 3. Book a 3-credit session with 10 credits -> balance becomes 7, ledger updated, mentor NOT yet credited
{
  let state = createSeedState(BASE_NOW);
  const mentorBefore = getMemberBalance(state, 'm2');
  const res = bookSession(
    state,
    { learnerId: 'm1', offerId: 'o2', slotId: 'o2-s2' },
    BASE_NOW
  );
  assert(res.ok === true, 'Booking 3-credit session succeeds');
  assert(res.booking.id.startsWith('BK-'), 'Unique booking ID returned');
  state = res.state;
  assert(getMemberBalance(state, 'm1') === 7, 'Balance becomes 7 after 3-credit booking');
  assert(
    getMemberBalance(state, 'm2') === mentorBefore,
    'Mentor credits do NOT increase on booking'
  );
  const wallet = getWalletSummary(state, 'm1');
  assert(wallet.entriesNewestFirst[0].type === 'booking', 'Ledger records booking entry');
  assert(wallet.entriesNewestFirst[0].amount === -3, 'Ledger booking entry is -3');
  assertAllWalletsReconciled(state, 'after booking');
}

// 4. Book a 5-credit session with 4 credits -> Blocked: not enough credits
{
  const state = createSeedState(BASE_NOW);
  const res = bookSession(
    state,
    { learnerId: 'm3', offerId: 'o10', slotId: 'o10-s1' },
    BASE_NOW
  );
  assert(res.ok === false && res.code === 'INSUFFICIENT_CREDITS', '5-credit booking with 4 credits blocked');
}

// 5. Book your own offer -> Blocked
{
  const state = createSeedState(BASE_NOW);
  const res = bookSession(
    state,
    { learnerId: 'm1', offerId: 'o1', slotId: 'o1-s1' },
    BASE_NOW
  );
  assert(res.ok === false && res.code === 'SELF_BOOKING', 'Self-booking blocked');
}

// 6. Book a slot already taken or in the past -> Blocked
{
  const state = createSeedState(BASE_NOW);
  const takenRes = bookSession(
    state,
    { learnerId: 'm1', offerId: 'o6', slotId: 'o6-s1' },
    BASE_NOW
  );
  assert(takenRes.ok === false && takenRes.code === 'SLOT_TAKEN', 'Taken slot blocked');

  const pastRes = bookSession(
    state,
    { learnerId: 'm1', offerId: 'o2', slotId: 'o2-s2' },
    BASE_NOW + 10 * 24 * 60 * 60 * 1000
  );
  assert(pastRes.ok === false && pastRes.code === 'SLOT_PAST', 'Past slot blocked');
}

// 7. Hold 3 active bookings and try a fourth -> Blocked
{
  let state = createSeedState(BASE_NOW);
  // m6 (Priya) has 10 credits; book 3 cheap non-overlapping sessions (1 + 2 + 1 = 4 credits)
  let r1 = bookSession(state, { learnerId: 'm6', offerId: 'o8', slotId: 'o8-s1' }, BASE_NOW);
  assert(r1.ok, 'm6 booking 1 ok');
  state = r1.state;
  let r2 = bookSession(state, { learnerId: 'm6', offerId: 'o3', slotId: 'o3-s2' }, BASE_NOW);
  assert(r2.ok, 'm6 booking 2 ok');
  state = r2.state;
  let r3 = bookSession(state, { learnerId: 'm6', offerId: 'o13', slotId: 'o13-s1' }, BASE_NOW);
  assert(r3.ok, 'm6 booking 3 ok');
  state = r3.state;
  let r4 = bookSession(state, { learnerId: 'm6', offerId: 'o1', slotId: 'o1-s2' }, BASE_NOW);
  assert(r4.ok === false && r4.code === 'MAX_ACTIVE_BOOKINGS', '4th active booking blocked');
  assertAllWalletsReconciled(state, 'max active bookings');
}

// 8. Book two sessions at overlapping times -> Second booking blocked
{
  let state = createSeedState(BASE_NOW);
  // o7-s1 is day+1 10:00 (30m). o13-s1 is day+1 10:00 (30m) -> overlaps!
  const r1 = bookSession(state, { learnerId: 'm1', offerId: 'o7', slotId: 'o7-s1' }, BASE_NOW);
  assert(r1.ok, 'First session books cleanly');
  state = r1.state;
  const r2 = bookSession(state, { learnerId: 'm1', offerId: 'o13', slotId: 'o13-s1' }, BASE_NOW);
  assert(r2.ok === false && r2.code === 'TIME_OVERLAP', 'Overlapping second booking blocked');
}

// 9. Cancel 5 hours before start (cost 3) -> Full refund of 3 credits, slot reopens
{
  let state = createSeedState(BASE_NOW);
  // BK-1003 belongs to m3, start is BASE_NOW + 5h, cost 3, slot o6-s1
  const balBefore = getMemberBalance(state, 'm3');
  const cancelRes = cancelBooking(state, { memberId: 'm3', bookingId: 'BK-1003' }, BASE_NOW);
  assert(cancelRes.ok === true, 'Cancel 5h ahead succeeds');
  assert(cancelRes.refundAmount === 3 && cancelRes.isFullRefund === true, 'Full refund of 3 credits');
  state = cancelRes.state;
  assert(getMemberBalance(state, 'm3') === balBefore + 3, 'Balance increases by 3');
  const reopenedSlot = state.offers
    .find((o) => o.id === 'o6')
    .slots.find((s) => s.id === 'o6-s1');
  assert(reopenedSlot.bookedByBookingId === null, 'Cancelled slot becomes available again');
  // Another learner can now book the reopened slot
  const rebookRes = bookSession(state, { learnerId: 'm1', offerId: 'o6', slotId: 'o6-s1' }, BASE_NOW);
  assert(rebookRes.ok === true, 'Reopened slot can be booked by another member');
  assertAllWalletsReconciled(rebookRes.state, 'after full refund and rebook');
}

// 10. Cancel 1 hour (65m) before start (cost 3) -> Refund of 1 credit (50% rounded down)
{
  let state = createSeedState(BASE_NOW);
  // BK-1004 belongs to m3, start is BASE_NOW + 65m, cost 3
  const balBefore = getMemberBalance(state, 'm3');
  const cancelRes = cancelBooking(state, { memberId: 'm3', bookingId: 'BK-1004' }, BASE_NOW);
  assert(cancelRes.ok === true, 'Cancel <2h ahead succeeds');
  assert(cancelRes.refundAmount === 1 && cancelRes.isFullRefund === false, '50% rounded down refund of 3 is 1');
  state = cancelRes.state;
  assert(getMemberBalance(state, 'm3') === balBefore + 1, 'Balance increases by 1');
  assertAllWalletsReconciled(state, 'after 50% refund');
}

// 11. Try to cancel a Completed session -> Not allowed
{
  const state = createSeedState(BASE_NOW);
  // BK-1002 belongs to m4 and is Completed
  const res = cancelBooking(state, { memberId: 'm4', bookingId: 'BK-1002' }, BASE_NOW);
  assert(res.ok === false && res.code === 'CANNOT_CANCEL_COMPLETED', 'Cannot cancel Completed session');
}

// 12. Mentor marks session Completed before start -> Not allowed; after start -> Allowed & credits move; Cancelled -> Not allowed
{
  let state = createSeedState(BASE_NOW);
  // m4's BK-1003 is for mentor m4 at +5h (not started yet)
  const earlyRes = completeBooking(state, { mentorId: 'm4', bookingId: 'BK-1003' }, BASE_NOW);
  assert(earlyRes.ok === false && earlyRes.code === 'SESSION_NOT_STARTED', 'Cannot complete before start');

  // m2's BK-1001 started 45m ago
  const mentorBalBefore = getMemberBalance(state, 'm2');
  const completeRes = completeBooking(state, { mentorId: 'm2', bookingId: 'BK-1001' }, BASE_NOW);
  assert(completeRes.ok === true, 'Mentor can complete session after start time');
  state = completeRes.state;
  assert(getMemberBalance(state, 'm2') === mentorBalBefore + 3, 'Mentor wallet increases by 3 on completion');
  assertAllWalletsReconciled(state, 'after completion');

  // Cancelled session cannot be completed
  const cancelled = cancelBooking(state, { memberId: 'm3', bookingId: 'BK-1003' }, BASE_NOW).state;
  const compCancelled = completeBooking(cancelled, { mentorId: 'm4', bookingId: 'BK-1003' }, BASE_NOW + 6 * 3600 * 1000);
  assert(compCancelled.ok === false && compCancelled.code === 'CANNOT_COMPLETE_CANCELLED', 'Cancelled session cannot be completed');
}

// 13. Rate a completed session once -> avg updates; rate twice -> Blocked
{
  let state = createSeedState(BASE_NOW);
  state = completeBooking(state, { mentorId: 'm2', bookingId: 'BK-1001' }, BASE_NOW).state;
  const r1 = rateBooking(state, { learnerId: 'm4', bookingId: 'BK-1001', rating: 4, reviewNote: 'Great!' }, BASE_NOW);
  assert(r1.ok === true, 'First rating on completed session succeeds');
  state = r1.state;
  const offer = enrichOffer(state, state.offers.find((o) => o.id === 'o2'), BASE_NOW);
  assert(offer.averageRating === 4 && offer.ratingCount === 1, 'Offer average rating updates');

  const r2 = rateBooking(state, { learnerId: 'm4', bookingId: 'BK-1001', rating: 5 }, BASE_NOW);
  assert(r2.ok === false && r2.code === 'ALREADY_RATED', 'Second rating on same session is blocked');
}

// 14. Create offer validation + mentor bookings sorted by start time + CSV export
{
  let state = createSeedState(BASE_NOW);
  const noSlots = createOffer(
    state,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      category: 'Programming',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotStartMsList: [],
    },
    BASE_NOW
  );
  assert(noSlots.ok === false && noSlots.code === 'NO_SLOTS', 'Create offer with no slot rejected');

  const emptyTitle = createOffer(
    state,
    {
      mentorId: 'm1',
      title: '   ',
      category: 'Programming',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotStartMsList: [BASE_NOW + 3600 * 1000],
    },
    BASE_NOW
  );
  assert(emptyTitle.ok === false && emptyTitle.code === 'INVALID_TITLE', 'Empty title rejected');

  const validOffer = createOffer(
    state,
    {
      mentorId: 'm1',
      title: 'Docker Basics',
      category: 'Programming',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      slotStartMsList: [BASE_NOW + 2 * 3600 * 1000, BASE_NOW + 24 * 3600 * 1000],
    },
    BASE_NOW
  );
  assert(validOffer.ok === true, 'Valid offer created');
  state = validOffer.state;

  const mentorBookings = getMentorBookings(state, 'm2');
  for (let i = 1; i < mentorBookings.length; i++) {
    assert(
      mentorBookings[i].startMs >= mentorBookings[i - 1].startMs,
      'Mentor bookings are sorted ascending by startMs'
    );
  }

  const csv = exportLedgerCsv(state, 'm3');
  assert(csv.includes('Tx ID') && csv.includes('RECONCILED'), 'CSV export contains ledger rows and status');
}

print(`ALL TESTS PASSED: ${passed} assertions passed, ${failed} failed.`);
