// Pure game logic: every function takes the state and changes it in place. No DOM here.

export const MAX_PLAYERS = 4;
export const MIN_PLAYERS = 2;

export function freshState() {
  return {
    v: 1,
    phase: "setup",
    settings: { startStack: 1000, sb: 5, bb: 10, lang: null },
    players: [],
    dealer: -1,
    handNo: 0,
    hand: null,
    log: [],
  };
}

export function newGame(state, names, { startStack, sb, bb }) {
  state.settings = { ...state.settings, startStack, sb, bb };
  state.players = names.map((name, i) => ({ id: `p${i + 1}`, name, stack: startStack }));
  state.phase = "table";
  state.dealer = -1;
  state.handNo = 0;
  state.hand = null;
  state.log = [];
}

const hasChips = (p) => p.stack > 0;

/** Index of the next seat after `from` (clockwise) whose player matches `pred`, or -1. */
export function seatAfter(state, from, pred) {
  const n = state.players.length;
  for (let k = 1; k <= n; k++) {
    const j = (((from + k) % n) + n) % n;
    if (pred(state.players[j])) return j;
  }
  return -1;
}

export function player(state, id) {
  return state.players.find((p) => p.id === id);
}

export function canStartHand(state) {
  return !state.hand && state.players.filter(hasChips).length >= MIN_PLAYERS;
}

/** Moves up to `amount` chips from the player's stack into the pot. Returns what was really paid. */
function pay(state, id, amount) {
  const p = player(state, id);
  const h = state.hand;
  const paid = Math.max(0, Math.min(Math.floor(amount), p.stack));
  p.stack -= paid;
  h.bets[id] = (h.bets[id] || 0) + paid;
  h.contrib[id] = (h.contrib[id] || 0) + paid;
  return paid;
}

export function startHand(state) {
  if (!canStartHand(state)) return false;
  const d = seatAfter(state, state.dealer, hasChips);
  state.dealer = d;
  state.handNo += 1;
  const inHand = state.players.filter(hasChips).map((p) => p.id);
  // Heads-up: the dealer posts the small blind
  const sbSeat = inHand.length === 2 ? d : seatAfter(state, d, hasChips);
  const bbSeat = seatAfter(state, sbSeat, hasChips);
  state.hand = {
    no: state.handNo,
    street: 0,
    inHand,
    bets: {},
    contrib: {},
    folded: {},
    sbId: state.players[sbSeat].id,
    bbId: state.players[bbSeat].id,
    minRaise: state.settings.bb,
  };
  pay(state, state.hand.sbId, state.settings.sb);
  pay(state, state.hand.bbId, state.settings.bb);
  return true;
}

export function potTotal(state) {
  const h = state.hand;
  if (!h) return 0;
  return Object.values(h.contrib).reduce((a, b) => a + b, 0);
}

export function maxBet(state) {
  const h = state.hand;
  return h ? Math.max(0, ...h.inHand.map((id) => h.bets[id] || 0)) : 0;
}

export function toCall(state, id) {
  const p = player(state, id);
  return Math.min(p.stack, Math.max(0, maxBet(state) - (state.hand.bets[id] || 0)));
}

export function isLive(state, id) {
  const h = state.hand;
  return !!h && h.inHand.includes(id) && !h.folded[id];
}

export function liveIds(state) {
  return state.hand ? state.hand.inHand.filter((id) => !state.hand.folded[id]) : [];
}

/** Puts `amount` more chips in for the player (a check is 0). */
export function bet(state, id, amount) {
  if (!isLive(state, id)) return 0;
  const before = maxBet(state);
  const paid = pay(state, id, amount);
  const raise = (state.hand.bets[id] || 0) - before;
  if (raise > 0) state.hand.minRaise = Math.max(state.hand.minRaise, raise);
  return paid;
}

export function fold(state, id) {
  if (!isLive(state, id)) return;
  state.hand.folded[id] = true;
}

export function nextStreet(state) {
  const h = state.hand;
  if (!h || h.street >= 4) return;
  h.street += 1;
  h.bets = {};
  h.minRaise = state.settings.bb;
}

/**
 * Splits the pot into a main pot and side pots by contribution levels of the players still in.
 * Chips of folded players go into the pots they reach. A pot with one eligible player is an uncalled bet.
 * Returns [{ amount, eligible: [ids in seat order] }].
 */
export function computePots(state) {
  const h = state.hand;
  if (!h) return [];
  const contrib = (id) => h.contrib[id] || 0;
  const live = liveIds(state);
  const levels = [...new Set(live.map(contrib).filter((c) => c > 0))].sort((a, b) => a - b);
  const all = Object.keys(h.contrib);
  const pots = [];
  let prev = 0;
  for (const level of levels) {
    const amount = all.reduce((sum, id) => sum + Math.min(contrib(id), level) - Math.min(contrib(id), prev), 0);
    const eligible = live.filter((id) => contrib(id) >= level);
    const last = pots[pots.length - 1];
    if (last && last.eligible.join() === eligible.join()) last.amount += amount;
    else pots.push({ amount, eligible });
    prev = level;
  }
  // Folded chips above the highest live contribution
  const rest = all.reduce((sum, id) => sum + Math.max(0, contrib(id) - prev), 0);
  if (rest > 0) {
    if (pots.length) pots[pots.length - 1].amount += rest;
    else if (live.length) pots.push({ amount: rest, eligible: [...live] });
  }
  return pots.filter((p) => p.amount > 0);
}

/**
 * Pays out the pots. `winnersPerPot[i]` is the list of winner ids for pot i. Odd chips go to the
 * winners closest to the left of the dealer. Returns { [id]: won }.
 */
export function award(state, winnersPerPot) {
  const pots = computePots(state);
  if (pots.length !== winnersPerPot.length) throw new Error("pot count mismatch");
  const n = state.players.length;
  const seatOrder = (id) => (state.players.findIndex((p) => p.id === id) - state.dealer - 1 + n) % n;
  const won = {};
  pots.forEach((pot, i) => {
    const winners = [...new Set(winnersPerPot[i])].filter((id) => pot.eligible.includes(id));
    if (!winners.length) throw new Error(`pot ${i} has no winner`);
    winners.sort((a, b) => seatOrder(a) - seatOrder(b));
    const share = Math.floor(pot.amount / winners.length);
    let odd = pot.amount - share * winners.length;
    for (const id of winners) {
      const amount = share + (odd > 0 ? 1 : 0);
      if (odd > 0) odd -= 1;
      won[id] = (won[id] || 0) + amount;
    }
  });
  const h = state.hand;
  for (const [id, amount] of Object.entries(won)) player(state, id).stack += amount;
  state.log.unshift({
    type: "hand",
    no: h.no,
    pot: potTotal(state),
    results: h.inHand.map((id) => ({
      name: player(state, id).name,
      delta: (won[id] || 0) - (h.contrib[id] || 0),
    })),
    at: Date.now(),
  });
  state.hand = null;
  return won;
}

export function cancelHand(state) {
  const h = state.hand;
  if (!h) return;
  for (const [id, amount] of Object.entries(h.contrib)) player(state, id).stack += amount;
  state.log.unshift({ type: "cancel", no: h.no, at: Date.now() });
  state.hand = null;
}

export function rebuy(state, id, amount) {
  if (state.hand) return;
  const p = player(state, id);
  p.stack += amount;
  state.log.unshift({ type: "rebuy", name: p.name, amount, at: Date.now() });
}

/** The only player with chips, once everybody else is broke and no hand runs. */
export function champion(state) {
  if (state.hand || state.handNo === 0) return null;
  const withChips = state.players.filter(hasChips);
  return withChips.length === 1 ? withChips[0] : null;
}
