import { check } from "@utils";

// ─── K Nearest Drivers ────────────────────────────────────────────────────────
// Given a list of drivers with lat/lng coordinates, return the k nearest drivers
// to a customer location using squared Euclidean distance (no sqrt needed).
// Constraint: solve efficiently using a max-heap of size k — O(n log k).
// ─────────────────────────────────────────────────────────────────────────────

interface Driver {
  id: string;
  lat: number;
  lng: number;
}

// ─── Max-Heap keyed on distance ───────────────────────────────────────────────
class MaxHeap {
  private data: Array<{ dist: number; driver: Driver }> = [];

  get size() { return this.data.length; }
  peek() { return this.data[0]; }

  push(dist: number, driver: Driver): void {
    this.data.push({ dist, driver });
    this.bubbleUp(this.data.length - 1);
  }

  pop(): { dist: number; driver: Driver } | undefined {
    if (!this.size) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.size) { this.data[0] = last; this.siftDown(0); }
    return top;
  }

  toArray() { return [...this.data]; }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.data[parent].dist >= this.data[i].dist) break;
      [this.data[parent], this.data[i]] = [this.data[i], this.data[parent]];
      i = parent;
    }
  }

  private siftDown(i: number): void {
    while (true) {
      let max = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < this.size && this.data[l].dist > this.data[max].dist) max = l;
      if (r < this.size && this.data[r].dist > this.data[max].dist) max = r;
      if (max === i) break;
      [this.data[max], this.data[i]] = [this.data[i], this.data[max]];
      i = max;
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────

const sqDist = (lat1: number, lng1: number, lat2: number, lng2: number): number =>
  (lat1 - lat2) ** 2 + (lng1 - lng2) ** 2;

const findNearestDrivers = (
  drivers: Driver[],
  customerLat: number,
  customerLng: number,
  k: number
): Driver[] => {
  // TODO: implement using MaxHeap above — maintain a max-heap of size k
  return [];
};

// ─── Test cases ──────────────────────────────────────────────────────────────

// 1. Basic: 5 drivers, k=2 — closest are "d1" and "d2"
check("Test 1", (() => {
  const drivers: Driver[] = [
    { id: "d1", lat: 1,  lng: 1  },
    { id: "d2", lat: 2,  lng: 2  },
    { id: "d3", lat: 10, lng: 10 },
    { id: "d4", lat: 20, lng: 20 },
    { id: "d5", lat: 30, lng: 30 },
  ];
  const result = findNearestDrivers(drivers, 0, 0, 2);
  return result.length === 2 &&
    result.map(d => d.id).includes("d1") &&
    result.map(d => d.id).includes("d2");
})());

// 2. k=1 — return only the single closest driver
check("Test 2", (() => {
  const drivers: Driver[] = [
    { id: "far",   lat: 100, lng: 100 },
    { id: "close", lat: 1,   lng: 1   },
  ];
  const result = findNearestDrivers(drivers, 0, 0, 1);
  return result.length === 1 && result[0].id === "close";
})());

// 3. k=n — return all drivers sorted by distance ascending
check("Test 3", (() => {
  const drivers: Driver[] = [
    { id: "c", lat: 3, lng: 3 },
    { id: "a", lat: 1, lng: 1 },
    { id: "b", lat: 2, lng: 2 },
  ];
  const result = findNearestDrivers(drivers, 0, 0, 3);
  return result.length === 3 &&
    result[0].id === "a" &&
    result[1].id === "b" &&
    result[2].id === "c";
})());

// 4. k > n — return all n drivers (don't crash or return fewer)
check("Test 4", (() => {
  const drivers: Driver[] = [
    { id: "x", lat: 5, lng: 5 },
    { id: "y", lat: 1, lng: 1 },
  ];
  return findNearestDrivers(drivers, 0, 0, 10).length === 2;
})());

// 5. Multiple drivers at same distance — all should appear in result when k covers them
check("Test 5", (() => {
  const drivers: Driver[] = [
    { id: "a", lat:  1, lng: 0 },
    { id: "b", lat: -1, lng: 0 },
    { id: "c", lat: 0,  lng: 1 },
    { id: "d", lat: 0,  lng: -1 },
    { id: "far", lat: 100, lng: 100 },
  ];
  const result = findNearestDrivers(drivers, 0, 0, 4);
  const ids = result.map(d => d.id).sort();
  return result.length === 4 && JSON.stringify(ids) === JSON.stringify(["a", "b", "c", "d"]);
})());

// 6. Negative coordinates — customer at origin, drivers at negative coords
check("Test 6", (() => {
  const drivers: Driver[] = [
    { id: "neg", lat: -1, lng: -1 },
    { id: "pos", lat: 2,  lng: 2  },
  ];
  const result = findNearestDrivers(drivers, 0, 0, 1);
  return result.length === 1 && result[0].id === "neg";
})());

// 7. Customer is at the same position as a driver — distance = 0, must be first
check("Test 7", (() => {
  const drivers: Driver[] = [
    { id: "overlap", lat: 5, lng: 5 },
    { id: "other",   lat: 6, lng: 6 },
  ];
  const result = findNearestDrivers(drivers, 5, 5, 1);
  return result.length === 1 && result[0].id === "overlap";
})());

// 8. Large dataset: 2000 drivers, k=10 — verify 10 results all closer than rest
check("Test 8 (stress)", (() => {
  const drivers: Driver[] = Array.from({ length: 2000 }, (_, i) => ({
    id: `d${i}`,
    lat: (i * 31 + 7) % 1000 - 500,
    lng: (i * 17 + 3) % 1000 - 500,
  }));
  const result = findNearestDrivers(drivers, 0, 0, 10);
  if (result.length !== 10) return false;
  const maxResultDist = Math.max(
    ...result.map(d => sqDist(d.lat, d.lng, 0, 0))
  );
  // Every non-result driver must be at least as far as the farthest result driver
  const resultIds = new Set(result.map(d => d.id));
  return drivers
    .filter(d => !resultIds.has(d.id))
    .every(d => sqDist(d.lat, d.lng, 0, 0) >= maxResultDist);
})());

// 9. Very large n with small k: 5000 drivers, k=3
check("Test 9 (stress)", (() => {
  const drivers: Driver[] = Array.from({ length: 5000 }, (_, i) => ({
    id: `d${i}`,
    lat: (i * 53 + 11) % 2000 - 1000,
    lng: (i * 29 + 5)  % 2000 - 1000,
  }));
  return findNearestDrivers(drivers, 0, 0, 3).length === 3;
})());

// 10. Precision edge case: very close distances
check("Test 10", (() => {
  const drivers: Driver[] = [
    { id: "closer", lat: 0.0001, lng: 0.0001 },
    { id: "farther", lat: 0.0002, lng: 0.0002 },
  ];
  const result = findNearestDrivers(drivers, 0, 0, 1);
  return result.length === 1 && result[0].id === "closer";
})());
