import { check } from "@utils";

// ─── Log Traffic Spike Detection ─────────────────────────────────────────────
// Given a sorted array of request timestamps in milliseconds, return the
// maximum number of requests that occurred within any 10,000 ms window.
// The window is inclusive on both ends:
//   timestamps[right] - timestamps[left] <= 10_000 means both are in the window.
// ─────────────────────────────────────────────────────────────────────────────

const WINDOW = 10_000;

// Time: O(n) - at most `n` times (on the while loop)
// Space: O(1) - variables don't change regardless of input size
const maxRequestsInWindow = (timestamps: number[]): number => {
  if (!timestamps.length) return 0;
  let left = 0;
  let right = 0;
  let max = 1;
  while (right <= timestamps.length - 1) {
    if ((timestamps[right] - timestamps[left]) > WINDOW) {
      left++
    } else {
      max = Math.max(max, right - left + 1)
      right++
    }
  }
  return max;
};

// ─── Test cases ──────────────────────────────────────────────────────────────

// 1. Basic — two clusters, second cluster is denser
check("Test 1", maxRequestsInWindow([0, 100, 200, 15000, 15100, 15200, 15300]) === 4);

// 2. All timestamps within one window → answer = n
check("Test 2", maxRequestsInWindow([0, 1000, 5000, 9000, 10000]) === 5);

// 3. All timestamps far apart (>10,000 between each) → answer = 1
check("Test 3", maxRequestsInWindow([0, 20000, 40000, 60000]) === 1);

// 4. Exact boundary: difference exactly 10,000 → both endpoints in same window
check("Test 4", maxRequestsInWindow([0, 10000]) === 2);

// 5. Just outside boundary: difference 10,001 → not in same window
check("Test 5", maxRequestsInWindow([0, 10001]) === 1);

// 6. Single element → answer = 1
check("Test 6", maxRequestsInWindow([42]) === 1);

// 7. Two elements exactly 10,000 apart → answer = 2
check("Test 7", maxRequestsInWindow([5000, 15000]) === 2);

// 8. Window slides — best window is in the middle, not at start or end
check(
  "Test 8",
  maxRequestsInWindow([0, 20000, 30000, 30500, 31000, 31500, 32000, 100000]) === 5
);

// 9. All timestamps identical → answer = n
check("Test 9", maxRequestsInWindow([7, 7, 7, 7, 7]) === 5);

// 10. Mixed clusters — densest cluster in middle
check(
  "Test 10",
  maxRequestsInWindow([
    0, 500,
    50000, 50100, 50200, 50300, 50400, 50500,
    200000, 200100,
  ]) === 6
);

// 11. Stress test — 1200 timestamps clustered in a 5,000 ms window → answer ≥ 1000
const stressTs: number[] = [];
for (let i = 0; i < 100; i++)  stressTs.push(i * 200000);        // sparse prefix
for (let i = 0; i < 1000; i++) stressTs.push(5_000_000 + i * 4); // dense cluster
for (let i = 0; i < 100; i++)  stressTs.push(10_000_000 + i * 200000); // sparse suffix
stressTs.sort((a, b) => a - b);
check("Test 11 (stress)", maxRequestsInWindow(stressTs) >= 1000);
