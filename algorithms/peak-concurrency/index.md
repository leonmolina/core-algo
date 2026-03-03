# Peak Concurrent Requests

## Concept

The **sweep line** (or event-based) algorithm converts intervals into discrete start/end events, sorts them by time, and sweeps through while tracking a running count. The maximum value of the counter during the sweep is the answer.

## Complexity

| | Value |
|---|---|
| Time | O(n log n) — dominated by the event sort |
| Space | O(n) — 2n events stored |

## When to reach for Sweep Line

- Maximum concurrent meetings / requests / jobs
- Room / resource allocation (how many rooms do we need?)
- Calendar conflict detection
- Interval coloring

## Pattern

```ts
type Event = [time: number, delta: number]; // delta: +1 = start, -1 = end

const events: Event[] = [];
for (const { start, end } of intervals) {
  events.push([start, +1]);
  events.push([end,   -1]);
}

// When two events share a time: process ends BEFORE starts
// so that touching boundaries are NOT counted as overlapping.
events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

let max = 0, current = 0;
for (const [, delta] of events) {
  current += delta;
  max = Math.max(max, current);
}
```

## Common pitfalls

- **Tie-breaking on simultaneous events**: a start and end at the same time means the intervals *touch*, not overlap. Process `-1` before `+1` to handle this correctly
- **Updating max at the wrong time**: update `max` only after processing a start event (`+1`), or after each event if you always process ends first
- **Half-open vs closed intervals**: clarify whether `[s1, e1)` and `[s2, e2)` where `e1 == s2` overlap
