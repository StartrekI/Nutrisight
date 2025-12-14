import NodeCache from 'node-cache';
import crypto from 'crypto';

// Create cache instance with TTL from env or default 1 hour
const cache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL_SECONDS) || 3600,
  checkperiod: 120,
  useClones: false
});

/**
 * Generates cache key from OCR text
 * @param {string} text - OCR text
 * @returns {string} Hash key
 */
export function generateCacheKey(text) {
  return crypto
    .createHash('md5')
    .update(text.toLowerCase().trim())
    .digest('hex');
}

/**
 * Gets cached analysis result
 * @param {string} key - Cache key
 * @returns {Object|null} Cached data or null
 */
export function getCached(key) {
  try {
    const cached = cache.get(key);
    if (cached) {
      console.log(`Cache HIT for key: ${key}`);
      return cached;
    }
    console.log(`Cache MISS for key: ${key}`);
    return null;
  } catch (error) {
    console.error('Cache get error:', error);
    return null;
  }
}

/**
 * Sets cache value
 * @param {string} key - Cache key
 * @param {Object} value - Data to cache
 * @param {number} ttl - Time to live in seconds (optional)
 */
export function setCached(key, value, ttl) {
  try {
    cache.set(key, value, ttl);
    console.log(`Cached data for key: ${key}`);
  } catch (error) {
    console.error('Cache set error:', error);
  }
}

/**
 * Deletes cached value
 * @param {string} key - Cache key
 */
export function deleteCached(key) {
  try {
    cache.del(key);
    console.log(`Deleted cache for key: ${key}`);
  } catch (error) {
    console.error('Cache delete error:', error);
  }
}

/**
 * Clears all cache
 */
export function clearCache() {
  try {
    cache.flushAll();
    console.log('Cache cleared');
  } catch (error) {
    console.error('Cache clear error:', error);
  }
}

/**
 * Gets cache statistics
 * @returns {Object} Cache stats
 */
export function getCacheStats() {
  return {
    keys: cache.keys().length,
    hits: cache.getStats().hits,
    misses: cache.getStats().misses,
    ksize: cache.getStats().ksize,
    vsize: cache.getStats().vsize
  };
}

export default {
  generateCacheKey,
  getCached,
  setCached,
  deleteCached,
  clearCache,
  getCacheStats
};
