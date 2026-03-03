# Log Traffic Spike Detection

## Concept

A **two-pointer sliding window over timestamps** finds the densest cluster of events within a fixed time range. The right pointer advances through every element; the left pointer is moved forward only when the window grows too large. Because timestamps are sorted, this runs in O(n).

## Complexity

| | Value |
|---|---|
| Time | O(n) — each pointer moves at most n steps |
| Space | O(1) — no auxiliary data structure needed |

## When to reach for this pattern

- Maximum requests / events within a time window
- Bandwidth spike detection in logs
- Sliding-window rate limiting

## Pattern — fixed-time sliding window (two pointers)

```ts
const WINDOW = 10_000; // ms

function maxInWindow(timestamps: number[]): number {
  let left = 0, best = 0;

  for (let right = 0; right < timestamps.length; right++) {
    // shrink from left while window exceeds limit
    while (timestamps[right] - timestamps[left] > WINDOW) left++;
    best = Math.max(best, right - left + 1);
  }

  return best;
}
```

## Common pitfalls

- **Boundary condition**: `> WINDOW` vs `>= WINDOW` — check whether the endpoints are inclusive
- **Assuming fixed-size**: this window has a fixed time span, not a fixed element count
- **Unsorted input**: the algorithm requires the array to be sorted ascending
