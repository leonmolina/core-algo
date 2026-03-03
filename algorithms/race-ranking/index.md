# Race Ranking System

## Concept

**Custom multi-key sorting** ranks items by a sequence of criteria applied in priority order. JavaScript's `.sort()` comparator returns a negative, zero, or positive number — chain comparisons with `||` to implement tie-breaking.

## Complexity

| | Value |
|---|---|
| Time | O(n log n) — comparison sort |
| Space | O(n) — `.sort()` may allocate O(n) internally (Tim Sort) |

## When to reach for Custom Sorting

- Leaderboards / race results with multiple tie-breaking rules
- Sorting objects by (primary key, secondary key, tertiary key)
- Any problem where "smallest effective score, then fewest errors, then lexicographic name"

## Multi-key comparator pattern

```ts
items.sort((a, b) => {
  // 1st criterion
  if (primaryScore(a) !== primaryScore(b))
    return primaryScore(a) - primaryScore(b);

  // 2nd criterion
  if (a.secondary !== b.secondary)
    return a.secondary - b.secondary;

  // 3rd criterion — lexicographic string
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
});
```

## Common pitfalls

- **Mutating the input**: use `[...runners].sort(...)` to avoid side-effects
- **Lexicographic vs numeric**: `"runner10" < "runner2"` because `"1" < "2"` — never use `localeCompare` if pure lexicographic order is required
- **Effective time**: remember to add `finishTime + penalties` before comparing, not just `finishTime`
