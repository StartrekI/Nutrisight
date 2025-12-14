import express from 'express';
import { analyzeProduct } from '../services/chatgpt.js';
import { generateCacheKey, getCached, setCached } from '../services/cache.js';

const router = express.Router();

/**
 * POST /api/analyze
 * Analyzes product based on image
 */
router.post('/analyze', async (req, res, next) => {
  try {
    const { image, country } = req.body;

    // Validation
    if (!image || typeof image !== 'string') {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'image (base64) is required and must be a string',
        code: 'MISSING_IMAGE'
      });
    }

    if (image.length < 100) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'image is too small. Please provide a valid base64 image.',
        code: 'INVALID_IMAGE'
      });
    }

    // Check cache - use full image for accurate cache key
    const cacheKey = generateCacheKey(image);
    const imagePreview = image.substring(0, 100);
    console.log(`Image received - Size: ${image.length} bytes, Preview: ${imagePreview}..., Cache key: ${cacheKey}`);
    
    const cached = getCached(cacheKey);
    
    if (cached) {
      return res.json({
        ...cached,
        _cached: true,
        _cache_key: cacheKey
      });
    }

    // Analyze with ChatGPT Vision
    console.log(`Analyzing product image...`);
    const analysis = await analyzeProduct(image, country || 'India');

    // Cache the result
    setCached(cacheKey, analysis);

    // Return analysis
    res.json({
      ...analysis,
      _cached: false,
      _cache_key: cacheKey
    });

  } catch (error) {
    next(error);
  }
});

export default router;
