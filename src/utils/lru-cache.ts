/**
 * LRU (Least Recently Used) Cache Implementation
 *
 * Purpose: Limit memory usage by capping the number of cached items
 * Use case: Conversation caching (max 50 conversations)
 *
 * Features:
 * - Automatic eviction of least recently used items
 * - O(1) get and set operations
 * - Configurable maximum size
 */

export class LRUCache<K, V> {
  private cache: Map<K, V>;
  private maxSize: number;

  constructor(maxSize: number = 50) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }

  /**
   * Get value from cache
   * Moves accessed item to end (most recently used)
   */
  get(key: K): V | undefined {
    if (!this.cache.has(key)) {
      return undefined;
    }

    // Move to end (most recently used)
    const value = this.cache.get(key)!;
    this.cache.delete(key);
    this.cache.set(key, value);

    return value;
  }

  /**
   * Set value in cache
   * Evicts oldest item if at capacity
   */
  set(key: K, value: V): void {
    // Remove if exists (to re-add at end)
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    // Remove oldest if at capacity
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
        console.log(`🗑️ LRU Cache: Evicted oldest item (size: ${this.cache.size}/${this.maxSize})`);
      }
    }

    this.cache.set(key, value);
  }

  /**
   * Check if key exists in cache
   */
  has(key: K): boolean {
    return this.cache.has(key);
  }

  /**
   * Clear all items from cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get current cache size
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Get all keys in cache (ordered by access time)
   */
  keys(): K[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Get all values in cache
   */
  values(): V[] {
    return Array.from(this.cache.values());
  }

  /**
   * Delete specific key from cache
   */
  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  /**
   * Get all entries in cache
   */
  entries(): IterableIterator<[K, V]> {
    return this.cache.entries();
  }
}
