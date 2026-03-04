import { check } from "@utils";

// ─── Peak Concurrent Requests ─────────────────────────────────────────────────
// Given a list of requests with start and end times (start < end), return the
// maximum number of concurrent requests at any point in time.
//
// Two requests are concurrent if their intervals overlap. Touching at a single
// boundary point does NOT count as overlap:
//   {start:0, end:5} and {start:5, end:10} are NOT concurrent.
//
// Approach: sweep-line — collect events (start → +1, end → -1), sort by time
// processing ends before starts when times are equal.
// ─────────────────────────────────────────────────────────────────────────────

interface Request {
  start: number;
  end: number;
}

interface Event {
  time: number;
  delta: number;
}

// Big O
// Time -> O(n log n) - because of sorting
// Space -> O(n) - we store 2n in `events` so that's O(n)
const peakConcurrency = (requests: Request[]): number => {
  const events: Event[] = [];

  for (const {start, end} of requests) {
    events.push({ time: start, delta: 1 })
    events.push({ time: end, delta: -1 })
  }

  // Sort by time
  // If times are equal, END before START - (-1 comes BEFORE +1)
  events.sort((a, b) => a.time === b.time ? a.delta - b.delta : a.time - b.time);
  
  let current = 0;
  let maxConcurrent = 0;

  for (const event of events) {
    current += event.delta
    maxConcurrent = Math.max(maxConcurrent, current)
  }

  return maxConcurrent;
};

// ─── Test cases ──────────────────────────────────────────────────────────────

// 1. Basic overlapping: 3 requests, first two overlap → answer = 2
check("Test 1", peakConcurrency([
  { start: 0, end: 5 },
  { start: 3, end: 8 },
  { start: 9, end: 12 },
]) === 2);

// 2. Fully overlapping: all requests share a common point → answer = 4
check("Test 2", peakConcurrency([
  { start: 0, end: 10 },
  { start: 1, end: 9 },
  { start: 2, end: 8 },
  { start: 3, end: 7 },
]) === 4);

// 3. Non-overlapping: no two requests overlap → answer = 1
check("Test 3", peakConcurrency([
  { start: 0, end: 2 },
  { start: 3, end: 5 },
  { start: 6, end: 9 },
]) === 1);

// 4. Touching at boundaries (end == start of next) → NOT concurrent → answer = 1
check("Test 4", peakConcurrency([
  { start: 0,  end: 5  },
  { start: 5,  end: 10 },
  { start: 10, end: 15 },
]) === 1);

// 5. Nested intervals: outer contains 3 non-overlapping inners → peak = 2
check("Test 5", peakConcurrency([
  { start: 0,  end: 100 },
  { start: 10, end: 20  },
  { start: 30, end: 40  },
  { start: 50, end: 60  },
]) === 2);

// 6. Single request → answer = 1
check("Test 6", peakConcurrency([{ start: 0, end: 10 }]) === 1);

// 7. Two overlapping requests → answer = 2
check("Test 7", peakConcurrency([
  { start: 1, end: 5 },
  { start: 3, end: 7 },
]) === 2);

// 8. Two non-overlapping requests → answer = 1
check("Test 8", peakConcurrency([
  { start: 0, end: 3 },
  { start: 4, end: 7 },
]) === 1);

// 9. Worst-case: all n intervals overlap at one point → answer = n
check("Test 9", (() => {
  const n = 5;
  const reqs: Request[] = Array.from({ length: n }, (_, i) => ({
    start: i,
    end: i + n,
  }));
  return peakConcurrency(reqs) === n;
})());

// 10. Randomized setup with known peak of 3
check("Test 10", peakConcurrency([
  { start: 0,  end: 10 },
  { start: 2,  end: 8  },
  { start: 4,  end: 6  }, // peak: all three overlap in [4, 6)
  { start: 11, end: 20 },
  { start: 12, end: 18 },
]) === 3);

// 11. Peak is NOT at the first interval — it builds up later
check("Test 11", peakConcurrency([
  { start: 0,  end: 1  },
  { start: 10, end: 30 },
  { start: 12, end: 25 },
  { start: 14, end: 20 },
]) === 3);

// 12. Stress test — 500 requests all overlapping at time 500 → answer = 500
check("Test 12 (stress)", (() => {
  const reqs: Request[] = Array.from({ length: 500 }, (_, i) => ({
    start: i,
    end: i + 1000,
  }));
  return peakConcurrency(reqs) === 500;
})());
