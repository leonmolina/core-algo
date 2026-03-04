import { check } from "@utils";

// ─── Webhook Dispatcher ────────────────────────────────────────────────────────
//
// SCENARIO
// --------
// An e-commerce platform receives order events from a message broker and must
// forward each one to the merchant's HTTPS endpoint. Because merchant servers
// are fragile, the platform enforces a *concurrency cap*: at most `concurrency`
// outbound HTTP calls may be in-flight simultaneously.
//
// Events arrive faster than they can be sent, so they are queued. They must be
// dispatched in the exact order they were submitted (FIFO). A failed delivery
// must NOT prevent subsequent events from being sent — all events must
// eventually settle (fulfilled or rejected).
//
// Your task: implement the `WebhookDispatcher` class described below.
//
// ─── Core Requirements ────────────────────────────────────────────────────────
//
//   1. CONCURRENCY CAP
//      At most `concurrency` tasks run simultaneously at any point in time.
//      The moment a running task settles (resolves or rejects), the next
//      queued task must start immediately — no idle slots allowed.
//
//   2. FIFO ORDERING
//      Tasks must START in the exact order they were passed to `dispatch()`.
//      If task A is dispatched before task B, task A must begin executing
//      before task B does, regardless of their individual durations.
//
//   3. REJECTION ISOLATION
//      If a task's promise rejects, the dispatcher must catch that error
//      internally. The rejection must be recorded and the slot freed so the
//      next queued task can run. A rejection must never crash the dispatcher
//      or cause subsequent tasks to be skipped.
//
//   4. NO TASK LOST
//      Every promise returned by `dispatch()` must eventually settle.
//      `waitForAll()` must resolve only after every dispatched task has
//      settled, and must report accurate fulfilled / rejected counts.
//
// ─── Interfaces ───────────────────────────────────────────────────────────────

interface DispatchResult<T> {
  status: "fulfilled" | "rejected";
  value?: T;
  reason?: unknown;
}

interface DispatchStats {
  fulfilled: number;
  rejected: number;
  total: number;
}

// ─── Your Implementation ──────────────────────────────────────────────────────

class WebhookDispatcher {
  /**
   * @param concurrency  Maximum number of tasks that may run simultaneously.
   *                     Must be ≥ 1.
   */
  constructor(concurrency: number) {
    // TODO: initialise the queue, active-task counter, and any bookkeeping
    //       structures you need for waitForAll().
  }

  /**
   * Submits a webhook task to the dispatcher.
   *
   * - The task will start as soon as a concurrency slot is available.
   * - The returned promise resolves to a DispatchResult<T> and NEVER rejects
   *   itself — task failures are surfaced through `status: "rejected"`.
   * - Multiple calls to dispatch() may overlap; tasks must start in
   *   submission order (FIFO).
   *
   * @param task  A zero-argument factory function that returns a Promise<T>.
   *              The factory must not be called until a slot is free.
   */
  dispatch<T>(task: () => Promise<T>): Promise<DispatchResult<T>> {
    // TODO: enqueue the task; if a slot is free, start it immediately;
    //       otherwise park it until a running task settles.
    return Promise.resolve({} as DispatchResult<T>);
  }

  /**
   * Returns a promise that resolves once every task submitted via dispatch()
   * has settled (whether fulfilled or rejected).
   *
   * Calling waitForAll() before any tasks are dispatched should resolve
   * immediately with { fulfilled: 0, rejected: 0, total: 0 }.
   */
  waitForAll(): Promise<DispatchStats> {
    // TODO
    return Promise.resolve({ fulfilled: 0, rejected: 0, total: 0 });
  }
}

// ─── Helpers (do not modify) ──────────────────────────────────────────────────

/** Resolves after `ms` milliseconds. */
const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Rejects after `ms` milliseconds with `reason`. */
const delayReject = (ms: number, reason: string): Promise<never> =>
  new Promise((_, reject) => setTimeout(() => reject(new Error(reason)), ms));

// ─── Verification cases ───────────────────────────────────────────────────────
//
// Run with:  npx tsx algorithms/webhook-dispatcher/boilerplate.ts
//
(async () => {
  // ── Case 1: All tasks resolve, concurrency = 3 ─────────────────────────────
  // 5 tasks that each resolve with their id. With concurrency 3, tasks 1–3
  // start immediately; tasks 4 and 5 start when slots free up.
  // Expected: all 5 results have status "fulfilled", values [1..5].
  {
    const d = new WebhookDispatcher(3);
    const promises = [1, 2, 3, 4, 5].map((id) =>
      d.dispatch(() => delay(20).then(() => id))
    );
    const results = await Promise.all(promises);
    check(
      "Case 1 — all fulfilled",
      results.every((r) => r.status === "fulfilled") &&
        results.map((r) => r.value).join(",") === "1,2,3,4,5"
    );
    const stats = await d.waitForAll();
    check("Case 1 — stats", stats.fulfilled === 5 && stats.total === 5);
  }

  // ── Case 2: Mixed — some tasks reject, rest must still complete ────────────
  // 6 tasks: tasks at indices 1 and 4 (0-based) reject, others resolve.
  // Expected: 4 fulfilled, 2 rejected, total = 6. No task is lost.
  {
    const d = new WebhookDispatcher(2);
    const tasks = [0, 1, 2, 3, 4, 5].map((i) => {
      if (i === 1 || i === 4) {
        return () => delayReject(15, `merchant-${i}-unreachable`);
      }
      return () => delay(15).then(() => `ok-${i}`);
    });
    const promises = tasks.map((t) => d.dispatch(t));
    await Promise.all(promises); // must not throw
    const stats = await d.waitForAll();
    check(
      "Case 2 — rejections do not drop tasks",
      stats.fulfilled === 4 && stats.rejected === 2 && stats.total === 6
    );
  }

  // ── Case 3: FIFO start order ────────────────────────────────────────────────
  // Submit 6 tasks with concurrency = 2. Record the order in which each task
  // factory is *invoked* (i.e. when it starts). The start-invocation order must
  // match submission order exactly: [0, 1, 2, 3, 4, 5].
  {
    const d = new WebhookDispatcher(2);
    const startOrder: number[] = [];
    const promises = Array.from({ length: 6 }, (_, i) =>
      d.dispatch(() => {
        startOrder.push(i);
        return delay(30);
      })
    );
    await Promise.all(promises);
    check(
      "Case 3 — FIFO start order",
      startOrder.join(",") === "0,1,2,3,4,5"
    );
  }

  // ── Case 4: Concurrency cap is never exceeded ───────────────────────────────
  // 10 slow tasks (50 ms each), concurrency = 4.
  // Monitor active count throughout; it must never exceed 4.
  {
    const d = new WebhookDispatcher(4);
    let active = 0;
    let maxActive = 0;
    const promises = Array.from({ length: 10 }, () =>
      d.dispatch(async () => {
        active++;
        maxActive = Math.max(maxActive, active);
        await delay(50);
        active--;
      })
    );
    await Promise.all(promises);
    check("Case 4 — concurrency cap ≤ 4", maxActive <= 4);
    check("Case 4 — concurrency used fully (= 4)", maxActive === 4);
  }

  // ── Case 5: All tasks reject (tricky edge case) ─────────────────────────────
  // When every single task rejects, the dispatcher must:
  //   • Never throw from dispatch()
  //   • Never throw from waitForAll()
  //   • Report total === rejected === submitted count
  {
    const d = new WebhookDispatcher(3);
    const promises = Array.from({ length: 8 }, (_, i) =>
      d.dispatch(() => delayReject(10, `err-${i}`))
    );
    const results = await Promise.all(promises); // must not throw
    const stats = await d.waitForAll();
    check(
      "Case 5 — all-reject edge case",
      results.every((r) => r.status === "rejected") &&
        stats.rejected === 8 &&
        stats.total === 8 &&
        stats.fulfilled === 0
    );
  }

  // ── Case 6: waitForAll() before any tasks ──────────────────────────────────
  {
    const d = new WebhookDispatcher(5);
    const stats = await d.waitForAll();
    check(
      "Case 6 — empty dispatcher",
      stats.total === 0 && stats.fulfilled === 0 && stats.rejected === 0
    );
  }

  // ── Case 7: Stress — 150 tasks, concurrency 10, mixed failures ─────────────
  // 150 tasks: every 7th rejects. Concurrency = 10.
  // Expected: total = 150, fulfilled = 129, rejected = 21, maxActive ≤ 10.
  {
    const d = new WebhookDispatcher(10);
    let active = 0;
    let maxObserved = 0;

    const promises = Array.from({ length: 150 }, (_, i) =>
      d.dispatch(async () => {
        active++;
        maxObserved = Math.max(maxObserved, active);
        await delay(5 + (i % 3) * 5); // 5, 10, or 15 ms — varying durations
        active--;
        if (i % 7 === 0) throw new Error(`job-${i}-failed`);
        return i;
      })
    );

    await Promise.all(promises);
    const stats = await d.waitForAll();

    // Indices divisible by 7 in [0..149]: 0,7,14,...,147 → 22 items
    const expectedRejected = Array.from({ length: 150 }, (_, i) => i).filter(
      (i) => i % 7 === 0
    ).length;

    check("Case 7 (stress) — no lost tasks", stats.total === 150);
    check(
      "Case 7 (stress) — correct fulfilled/rejected split",
      stats.rejected === expectedRejected &&
        stats.fulfilled === 150 - expectedRejected
    );
    check("Case 7 (stress) — concurrency cap respected", maxObserved <= 10);
  }
})();

// ─── Constraints ──────────────────────────────────────────────────────────────
//
//   • 1 ≤ concurrency ≤ 50
//   • 1 ≤ total tasks ≤ 500
//   • Each task takes between 0 ms and 200 ms (simulated with setTimeout)
//   • Tasks may reject with any Error
//   • dispatch() may be called before previous dispatches have settled
//   • Assume a single-threaded JS environment (Node.js / browser)
//
// ─── Hints (read only if stuck after 20 min) ──────────────────────────────────
//
//   HINT 1 ─ Queue structure
//     Store pending tasks as objects: { task, resolve, reject }.
//     When a slot opens, shift() the next item and run it.
//
//   HINT 2 ─ Slot management
//     Keep an `activeCount` integer. Increment before running a task,
//     decrement in a `.finally()` handler, then call a `_drain()` helper
//     that dequeues the next task if activeCount < concurrency.
//
//   HINT 3 ─ Never-reject guarantee
//     Wrap the inner task call in a try/catch and resolve the outer promise
//     with a DispatchResult instead of re-throwing. This keeps all returned
//     promises in the "fulfilled" state from the caller's perspective.
//
//   HINT 4 ─ waitForAll()
//     One approach: maintain a counter of tasks that have been dispatched but
//     not yet settled. When the counter reaches zero AND the queue is empty,
//     resolve a stored promise. Re-creating that promise on each waitForAll()
//     call handles the edge case of calling it on an empty dispatcher.
