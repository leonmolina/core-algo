# Webhook Dispatcher — Concurrency-Limited Task Queue

## Concept

A **concurrency-limited task queue** (also called a *semaphore-based worker pool*) controls how many async operations run simultaneously. Tasks are held in a FIFO queue and released onto "slots" as running tasks complete. This pattern appears everywhere in backend systems: HTTP connection pools, database query limiters, upload managers, job schedulers, and rate-limited API clients.

## Core data structures

| Structure | Purpose |
|---|---|
| `queue: Array<QueueItem>` | Holds tasks waiting for a free slot (FIFO) |
| `activeCount: number` | Tracks how many tasks are currently running |
| `concurrency: number` | The maximum number of simultaneous tasks allowed |

## Complexity

| | Value |
|---|---|
| Time per task | O(1) — enqueue and dequeue are O(1) |
| Space | O(n) — at most n items in the queue at once |

## When to reach for this pattern

- Rate-limiting outbound HTTP requests to a third-party API
- Controlling parallel file I/O or database writes
- Implementing a job scheduler with worker limits
- Browser upload managers (batch file uploads with cap)
- Throttling LLM API calls by concurrent tokens

## Pattern

```ts
class ConcurrencyPool {
  private queue: Array<() => void> = [];
  private activeCount = 0;

  constructor(private readonly concurrency: number) {}

  run<T>(task: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      // Park the task in the queue
      this.queue.push(() => {
        this.activeCount++;
        task()
          .then(resolve, reject)
          .finally(() => {
            this.activeCount--;
            this._drain();
          });
      });
      this._drain();
    });
  }

  private _drain(): void {
    while (this.activeCount < this.concurrency && this.queue.length > 0) {
      const next = this.queue.shift()!;
      next();
    }
  }
}
```

## Key invariants to maintain

1. **`activeCount` never exceeds `concurrency`** — enforced by the `while` guard in `_drain()`
2. **FIFO is preserved** — the queue is a simple array; `push()` + `shift()` gives FIFO semantics
3. **Rejections are isolated** — each task's rejection is handled per-task; it does not propagate up to `_drain()` or affect other queued tasks
4. **No slot goes idle** — `_drain()` is called both when a new task is submitted *and* when a running task finishes, so free slots are filled instantly

## Common pitfalls

- **Off-by-one in the drain guard**: use `<` not `<=` (`activeCount < concurrency`)
- **Calling the task factory too early**: the factory `() => Promise<T>` must not be invoked until a slot is available — never call it immediately in `dispatch()`
- **Forgetting `.finally()`**: if you only handle `.then()` and `.catch()` separately, a rejected promise may not decrement `activeCount`, causing a slot leak
- **`waitForAll()` race condition**: if you resolve the "all-done" promise inside `_drain()` before the last task's `.finally()` decrements `activeCount`, you may signal completion too early — always check `activeCount === 0 && queue.length === 0` inside `.finally()`
