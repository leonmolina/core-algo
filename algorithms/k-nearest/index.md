# K Nearest Drivers

## Concept

Finding the **k nearest points** to a query location can be solved efficiently with a **max-heap of size k**. As we scan through all drivers, we maintain only the k closest seen so far. If a new driver is closer than the current farthest in the heap, we swap it in. This avoids sorting the full dataset.

## Complexity

| | Value |
|---|---|
| Time | O(n log k) — n insertions into a heap of height log k |
| Space | O(k) — heap never grows beyond k elements |

## When to reach for K-Nearest Heap

- Ride-sharing: find k closest available drivers
- Geo search: nearest restaurants, stores, users
- Machine learning: k-NN classification
- Any "top-k by some score" problem

## Pattern — max-heap of size k

```ts
// Use SQUARED Euclidean distance — no sqrt needed for comparisons
function sqDist(lat1: number, lng1: number, lat2: number, lng2: number): number {
  return (lat1 - lat2) ** 2 + (lng1 - lng2) ** 2;
}

// Max-heap: root = farthest driver among current top-k
for (const driver of drivers) {
  const d = sqDist(driver.lat, driver.lng, customerLat, customerLng);

  if (heap.size < k) {
    heap.push(d, driver);
  } else if (d < heap.peek()!.dist) {
    heap.pop();
    heap.push(d, driver);
  }
}

// Extract results sorted by distance ascending
return [...heap].sort((a, b) => a.dist - b.dist).map(e => e.driver);
```

## Common pitfalls

- **sqrt is unnecessary**: squared distance preserves order and avoids floating-point cost
- **Using a min-heap instead**: a min-heap of all n elements costs O(n log n); use a max-heap of size k for O(n log k)
- **k > n**: handle gracefully by returning all drivers sorted by distance
- **Negative coordinates**: squared distance handles negatives correctly — no special case needed
