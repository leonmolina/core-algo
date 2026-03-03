import { check } from "@utils";

// ─── Race Ranking System ──────────────────────────────────────────────────────
// Given an array of runners, rank them by (in priority order):
//   1) Lowest (finishTime + penalties)
//   2) Tie → fewer checkpointsMissed
//   3) Tie → lexicographically smaller id
// Return a new array sorted in ascending rank order.
// ─────────────────────────────────────────────────────────────────────────────

interface Runner {
  id: string;
  finishTime: number;
  penalties: number;
  checkpointsMissed: number;
}

// Time: O(n log n) — sorting is always at least O(n log n) comparisons, regardless of the comparator.
// Space: O(log n) — JS's built-in sort (Tim Sort) uses O(log n) stack space for recursion.

const rankRunners = (runners: Runner[]): Runner[] => {
  runners.sort((a, b) => {
    return (a.finishTime + a.penalties) - (b.finishTime + b.penalties) || a.checkpointsMissed - b.checkpointsMissed || (a.id < b.id ? -1 : a.id > b.id ? +1 : 0)
  })

  return runners;
};

// ─── Test cases ──────────────────────────────────────────────────────────────

// 1. Basic correctness — clear ordering by effective time
check(
  "Test 1",
  JSON.stringify(
    rankRunners([
      { id: "c", finishTime: 300, penalties: 0, checkpointsMissed: 0 },
      { id: "a", finishTime: 100, penalties: 0, checkpointsMissed: 0 },
      { id: "b", finishTime: 200, penalties: 0, checkpointsMissed: 0 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["a", "b", "c"])
);

// 2. Penalties shift effective rank
check(
  "Test 2",
  JSON.stringify(
    rankRunners([
      { id: "fast", finishTime: 100, penalties: 100, checkpointsMissed: 0 },
      { id: "slow", finishTime: 150, penalties: 0,   checkpointsMissed: 0 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["slow", "fast"])
);

// 3. Three runners, mixed penalties — effective times: x=250, y=200, z=300
check(
  "Test 3",
  JSON.stringify(
    rankRunners([
      { id: "x", finishTime: 200, penalties: 50,  checkpointsMissed: 0 },
      { id: "y", finishTime: 100, penalties: 100, checkpointsMissed: 0 },
      { id: "z", finishTime: 300, penalties: 0,   checkpointsMissed: 0 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["y", "x", "z"])
);

// 4. Tie on effective time — fewer checkpointsMissed wins
check(
  "Test 4",
  JSON.stringify(
    rankRunners([
      { id: "a", finishTime: 100, penalties: 0, checkpointsMissed: 3 },
      { id: "b", finishTime: 100, penalties: 0, checkpointsMissed: 1 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["b", "a"])
);

// 5. Tie on effective time AND checkpoints — lexicographic id wins
check(
  "Test 5",
  JSON.stringify(
    rankRunners([
      { id: "charlie", finishTime: 100, penalties: 0, checkpointsMissed: 0 },
      { id: "alice",   finishTime: 100, penalties: 0, checkpointsMissed: 0 },
      { id: "bob",     finishTime: 100, penalties: 0, checkpointsMissed: 0 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["alice", "bob", "charlie"])
);

// 6. Lexicographic: "runner10" < "runner2" (string comparison, NOT numeric)
check(
  "Test 6",
  JSON.stringify(
    rankRunners([
      { id: "runner2",  finishTime: 100, penalties: 0, checkpointsMissed: 0 },
      { id: "runner10", finishTime: 100, penalties: 0, checkpointsMissed: 0 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["runner10", "runner2"])
);

// 7. Edge case: single runner — array of length 1 returned unchanged
check(
  "Test 7",
  JSON.stringify(
    rankRunners([
      { id: "solo", finishTime: 500, penalties: 10, checkpointsMissed: 2 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["solo"])
);

// 8. Edge case: empty array
check("Test 8", JSON.stringify(rankRunners([])) === JSON.stringify([]));

// 9. All runners identical — result must still have correct length
check(
  "Test 9",
  rankRunners([
    { id: "a", finishTime: 100, penalties: 0, checkpointsMissed: 0 },
    { id: "a", finishTime: 100, penalties: 0, checkpointsMissed: 0 },
    { id: "a", finishTime: 100, penalties: 0, checkpointsMissed: 0 },
  ]).length === 3
);

// 10. All tied on effective time — sort by checkpointsMissed only
check(
  "Test 10",
  JSON.stringify(
    rankRunners([
      { id: "x", finishTime: 100, penalties: 0, checkpointsMissed: 5 },
      { id: "y", finishTime: 100, penalties: 0, checkpointsMissed: 2 },
      { id: "z", finishTime: 100, penalties: 0, checkpointsMissed: 8 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["y", "x", "z"])
);

// 11. All three tie-break levels triggered in one ranking
check(
  "Test 11",
  JSON.stringify(
    rankRunners([
      { id: "d", finishTime: 200, penalties: 0, checkpointsMissed: 0 },
      { id: "c", finishTime: 100, penalties: 0, checkpointsMissed: 2 },
      { id: "b", finishTime: 100, penalties: 0, checkpointsMissed: 1 },
      { id: "a", finishTime: 100, penalties: 0, checkpointsMissed: 1 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["a", "b", "c", "d"])
);

// 12. Mixed cascade: effective=100 for all; checkpoints: m(1) < a(2)=z(2) < b(5)
// a vs z → "a" < "z" lexicographically
check(
  "Test 12",
  JSON.stringify(
    rankRunners([
      { id: "z", finishTime: 100, penalties: 0,  checkpointsMissed: 2 },
      { id: "a", finishTime: 100, penalties: 0,  checkpointsMissed: 2 },
      { id: "m", finishTime: 100, penalties: 0,  checkpointsMissed: 1 },
      { id: "b", finishTime: 80,  penalties: 20, checkpointsMissed: 5 },
    ]).map((r) => r.id)
  ) === JSON.stringify(["m", "a", "z", "b"])
);

// 13. Stress test — 1000 runners, verify every adjacent pair is ordered correctly
const isSortedCorrectly = (sorted: Runner[]): boolean => {
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i], b = sorted[i + 1];
    const effA = a.finishTime + a.penalties;
    const effB = b.finishTime + b.penalties;
    if (effA > effB) return false;
    if (effA === effB && a.checkpointsMissed > b.checkpointsMissed) return false;
    if (effA === effB && a.checkpointsMissed === b.checkpointsMissed && a.id > b.id)
      return false;
  }
  return true;
};

const stressRunners: Runner[] = Array.from({ length: 1000 }, (_, i) => ({
  id: `runner-${String(1000 - i).padStart(4, "0")}`,
  finishTime: Math.floor((i * 37 + 13) % 500),
  penalties: Math.floor((i * 19 + 7) % 100),
  checkpointsMissed: Math.floor((i * 11 + 3) % 10),
}));

check("Test 13 (stress)", isSortedCorrectly(rankRunners(stressRunners)));
