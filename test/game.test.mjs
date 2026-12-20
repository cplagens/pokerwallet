import assert from "node:assert/strict";
import { test } from "node:test";
import * as G from "../src/game.js";

const setup = (names = ["A", "B", "C", "D"], opts = { startStack: 1000, sb: 5, bb: 10 }) => {
  const s = G.freshState();
  G.newGame(s, names, opts);
  return s;
};
const stacks = (s) => s.players.map((p) => p.stack);
const total = (s) => stacks(s).reduce((a, b) => a + b, 0) + G.potTotal(s);

test("blinds are posted left of the dealer, the dealer button moves", () => {
  const s = setup();
  G.startHand(s);
  assert.equal(s.dealer, 0);
  assert.equal(s.hand.sbId, "p2");
  assert.equal(s.hand.bbId, "p3");
  assert.deepEqual(stacks(s), [1000, 995, 990, 1000]);
  assert.equal(G.potTotal(s), 15);
  G.cancelHand(s);
  assert.deepEqual(stacks(s), [1000, 1000, 1000, 1000]);
  G.startHand(s);
  assert.equal(s.dealer, 1);
  assert.equal(s.hand.sbId, "p3");
});

test("heads-up: the dealer posts the small blind", () => {
  const s = setup(["A", "B"]);
  G.startHand(s);
  assert.equal(s.hand.sbId, "p1");
  assert.equal(s.hand.bbId, "p2");
});

test("call, fold and a single winner who takes the pot", () => {
  const s = setup();
  G.startHand(s);
  G.bet(s, "p4", G.toCall(s, "p4")); // call 10
  G.fold(s, "p1");
  G.bet(s, "p2", G.toCall(s, "p2")); // complete 5
  G.bet(s, "p3", 0); // check
  assert.equal(G.potTotal(s), 30);
  G.nextStreet(s);
  assert.equal(G.maxBet(s), 0);
  G.bet(s, "p2", 50);
  assert.equal(G.toCall(s, "p3"), 50);
  G.fold(s, "p3");
  G.fold(s, "p4");
  assert.deepEqual(G.liveIds(s), ["p2"]);
  G.award(s, G.computePots(s).map(() => ["p2"]));
  assert.deepEqual(stacks(s), [1000, 1020, 990, 990]);
  assert.equal(s.hand, null);
  assert.equal(s.log[0].type, "hand");
});

test("side pots with an all-in player and an uncalled bet", () => {
  const s = setup(["A", "B", "C"]);
  s.players[0].stack = 100; // A is short
  G.startHand(s); // dealer A, SB B, BB C
  G.bet(s, "p1", 100); // A all-in
  G.bet(s, "p2", 395); // B puts in 400 total
  G.bet(s, "p3", 590); // C puts in 600 total
  const pots = G.computePots(s);
  assert.deepEqual(pots, [
    { amount: 300, eligible: ["p1", "p2", "p3"] },
    { amount: 600, eligible: ["p2", "p3"] },
    { amount: 200, eligible: ["p3"] },
  ]);
  // A wins the main pot, B the side pot, C gets the uncalled 200 back
  G.award(s, [["p1"], ["p2"], ["p3"]]);
  assert.deepEqual(stacks(s), [300, 1200, 600]);
  assert.equal(total(s), 2100);
});

test("split pot gives odd chips to the first winner left of the dealer", () => {
  const s = setup(["A", "B", "C"], { startStack: 1000, sb: 5, bb: 10 });
  G.startHand(s); // dealer A
  G.bet(s, "p1", 10);
  G.bet(s, "p2", 5);
  G.bet(s, "p3", 0);
  G.fold(s, "p1"); // A folds after calling: pot 30, B and C split
  G.bet(s, "p2", 1); // odd chip
  G.bet(s, "p3", 1);
  G.bet(s, "p2", 0);
  s.hand.contrib.p1 += 1; s.players[0].stack -= 1; // A's dead chip makes the pot odd: 33
  assert.equal(G.potTotal(s), 33);
  G.award(s, [["p3", "p2"]]);
  assert.deepEqual(stacks(s), [989, 1006, 1005]);
});

test("folded chips above the highest live bet stay in the pot", () => {
  const s = setup(["A", "B", "C"]);
  s.players[1].stack = 50;
  G.startHand(s); // SB B, BB C
  G.bet(s, "p1", 200);
  G.bet(s, "p2", 45); // B all-in for 50
  G.fold(s, "p3");
  G.fold(s, "p1");
  const pots = G.computePots(s);
  assert.equal(pots.reduce((a, p) => a + p.amount, 0), 260);
  assert.deepEqual(pots.map((p) => p.eligible), [["p2"]]);
});

test("busted players sit out, the last one standing is champion, rebuy brings them back", () => {
  const s = setup(["A", "B"]);
  G.startHand(s);
  G.bet(s, "p1", 995);
  G.bet(s, "p2", 990);
  G.award(s, [["p1"]]);
  assert.deepEqual(stacks(s), [2000, 0]);
  assert.equal(G.canStartHand(s), false);
  assert.equal(G.champion(s).name, "A");
  G.rebuy(s, "p2", 1000);
  assert.equal(G.canStartHand(s), true);
  assert.equal(G.champion(s), null);
});

test("a short blind posts what it has", () => {
  const s = setup(["A", "B", "C"]);
  s.players[2].stack = 4;
  G.startHand(s); // BB is C
  assert.equal(s.players[2].stack, 0);
  assert.equal(s.hand.contrib.p3, 4);
});
