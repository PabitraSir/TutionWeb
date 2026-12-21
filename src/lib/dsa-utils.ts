/**
 * Data Structures & Algorithms utilities for fast, lag-free web & mobile/APK performance:
 * 1. O(1) Doubly-Linked Map LRU Cache with TTL (for hot settings & class queries)
 * 2. Prefix Trie for instant O(L) student/batchmate name & school search
 * 3. O(N + M) Set-deduplicated incremental message merge (for smooth class chat)
 */

interface CacheEntry<V> {
  value: V;
  expiresAt: number;
}

export class LRUCache<K, V> {
  private map = new Map<K, CacheEntry<V>>();
  private readonly maxSize: number;
  private readonly ttlMs: number;

  constructor(maxSize = 100, ttlMs = 30_000) {
    this.maxSize = maxSize;
    this.ttlMs = ttlMs;
  }

  get(key: K): V | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.map.delete(key);
      return undefined;
    }
    // Refresh recency in O(1) via Map insertion order
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.maxSize) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey !== undefined) {
        this.map.delete(oldestKey);
      }
    }
    this.map.set(key, { value, expiresAt: Date.now() + this.ttlMs });
  }

  invalidate(key: K): void {
    this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }
}

// Shared server-side LRU cache instance
export const serverCache = new LRUCache<string, unknown>(150, 20_000);

interface TrieNode {
  children: Map<string, TrieNode>;
  ids: Set<number>;
}

/**
 * Builds a Prefix Trie over tokenized names & school names so searching
 * 100s of batchmates or students runs in O(queryLength) time without lag.
 */
export class PrefixSearchIndex<T> {
  private root: TrieNode = { children: new Map(), ids: new Set() };
  private items: T[];

  constructor(items: T[], getSearchStrings: (item: T) => string[]) {
    this.items = items;
    items.forEach((item, index) => {
      const strings = getSearchStrings(item);
      for (const raw of strings) {
        const words = raw.toLowerCase().trim().split(/\s+/).filter(Boolean);
        for (const word of words) {
          this.insertWord(word, index);
        }
      }
    });
  }

  private insertWord(word: string, itemIndex: number) {
    let node = this.root;
    for (const ch of word) {
      let next = node.children.get(ch);
      if (!next) {
        next = { children: new Map(), ids: new Set() };
        node.children.set(ch, next);
      }
      next.ids.add(itemIndex);
      node = next;
    }
  }

  search(query: string): T[] {
    const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return this.items;

    let matchingIds: Set<number> | null = null;

    for (const token of tokens) {
      let node: TrieNode | undefined = this.root;
      for (const ch of token) {
        node = node.children.get(ch);
        if (!node) break;
      }

      if (!node) {
        return [];
      }

      if (matchingIds === null) {
        matchingIds = new Set(node.ids);
      } else {
        for (const id of matchingIds) {
          if (!node.ids.has(id)) {
            matchingIds.delete(id);
          }
        }
      }
    }

    if (!matchingIds || matchingIds.size === 0) return [];
    const results: T[] = [];
    for (const idx of matchingIds) {
      results.push(this.items[idx]);
    }
    return results;
  }
}

/**
 * Merges incoming incremental discussion messages in O(N + M) time using a HashSet
 * so polling never duplicates messages or causes UI re-layout stutter.
 */
export function mergeMessagesUnique<T extends { id: string }>(
  existing: T[],
  incoming: T[]
): T[] {
  if (incoming.length === 0) return existing;
  const seen = new Set<string>(existing.map((m) => m.id));
  let changed = false;
  const merged = [...existing];

  for (const msg of incoming) {
    if (!seen.has(msg.id)) {
      seen.add(msg.id);
      merged.push(msg);
      changed = true;
    }
  }

  return changed ? merged : existing;
}
