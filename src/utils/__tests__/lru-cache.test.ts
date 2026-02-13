import { it, expect, describe, beforeEach } from 'vitest';

import { LRUCache } from '../lru-cache';

describe('LRUCache', () => {
  let cache: LRUCache<string, any>;

  beforeEach(() => {
    cache = new LRUCache<string, any>(3); // Small cache for testing
  });

  it('should store and retrieve values', () => {
    cache.set('key1', 'value1');
    expect(cache.get('key1')).toBe('value1');
  });

  it('should return undefined for non-existent keys', () => {
    expect(cache.get('nonexistent')).toBeUndefined();
  });

  it('should evict least recently used item when at capacity', () => {
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');
    cache.set('key3', 'value3');

    // Cache is now full (3/3)
    expect(cache.size()).toBe(3);

    // Adding 4th item should evict key1 (oldest)
    cache.set('key4', 'value4');

    expect(cache.size()).toBe(3);
    expect(cache.get('key1')).toBeUndefined(); // Evicted
    expect(cache.get('key2')).toBe('value2');
    expect(cache.get('key3')).toBe('value3');
    expect(cache.get('key4')).toBe('value4');
  });

  it('should move accessed items to end (most recently used)', () => {
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');
    cache.set('key3', 'value3');

    // Access key1 (moves it to end)
    cache.get('key1');

    // Add key4 (should evict key2, not key1)
    cache.set('key4', 'value4');

    expect(cache.get('key1')).toBe('value1'); // Still exists
    expect(cache.get('key2')).toBeUndefined(); // Evicted
    expect(cache.get('key3')).toBe('value3');
    expect(cache.get('key4')).toBe('value4');
  });

  it('should update existing keys without eviction', () => {
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');
    cache.set('key3', 'value3');

    // Update key2
    cache.set('key2', 'updated');

    expect(cache.size()).toBe(3);
    expect(cache.get('key2')).toBe('updated');
  });

  it('should clear all items', () => {
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');

    cache.clear();

    expect(cache.size()).toBe(0);
    expect(cache.get('key1')).toBeUndefined();
  });

  it('should check if key exists', () => {
    cache.set('key1', 'value1');

    expect(cache.has('key1')).toBe(true);
    expect(cache.has('key2')).toBe(false);
  });

  it('should delete specific keys', () => {
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');

    const deleted = cache.delete('key1');

    expect(deleted).toBe(true);
    expect(cache.size()).toBe(1);
    expect(cache.get('key1')).toBeUndefined();
    expect(cache.get('key2')).toBe('value2');
  });

  it('should handle large number of items', () => {
    const largeCache = new LRUCache<number, string>(50);

    // Add 100 items
    for (let i = 0; i < 100; i++) {
      largeCache.set(i, `value${i}`);
    }

    // Should only keep last 50
    expect(largeCache.size()).toBe(50);

    // First 50 should be evicted
    expect(largeCache.get(0)).toBeUndefined();
    expect(largeCache.get(49)).toBeUndefined();

    // Last 50 should exist
    expect(largeCache.get(50)).toBe('value50');
    expect(largeCache.get(99)).toBe('value99');
  });
});
