import express from 'express';
import { getProductByBarcode, convertToOCRText } from '../services/openfoodfacts.js';
import { analyzeProduct } from '../services/chatgpt.js';
import { generateCacheKey, getCached, setCached } from '../services/cache.js';

const router = express.Router();

/**
 * GET /api/barcode?barcode={code}
 * Gets product analysis by barcode from Open Food Facts
 */
router.get('/barcode', async (req, res, next) => {
  try {
    const { barcode } = req.query;

    // Validation
    if (!barcode) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'barcode parameter is required',
        code: 'MISSING_BARCODE'
      });
    }

    // Validate barcode format (basic check)
    if (!/^\d{8,13}$/.test(barcode)) {
      return res.status(400).json({
        error: 'Invalid barcode',
        message: 'Barcode must be 8-13 digits',
        code: 'INVALID_BARCODE'
      });
    }

    // Check cache
    const cacheKey = `barcode_${barcode}`;
    const cached = getCached(cacheKey);
    
    if (cached) {
      return res.json({
        ...cached,
        _cached: true,
        _source: 'cache'
      });
    }

    // Fetch from Open Food Facts
    console.log(`Fetching product for barcode: ${barcode}`);
    const productData = await getProductByBarcode(barcode);

    if (!productData) {
      return res.status(404).json({
        error: 'Product not found',
        message: `No product found for barcode: ${barcode}`,
        code: 'PRODUCT_NOT_FOUND'
      });
    }

    // Convert to OCR text format
    const ocrText = convertToOCRText(productData);

    // Analyze with ChatGPT
    console.log(`Analyzing product: ${productData.productName}`);
    const analysis = await analyzeProduct(ocrText, 'India');

    // Add product metadata
    const result = {
      ...analysis,
      _product_metadata: {
        barcode: productData.barcode,
        product_name: productData.productName,
        brands: productData.brands,
        image_url: productData.imageUrl,
        off_nova_group: productData.novaGroup,
        off_nutriscore: productData.nutriscoreGrade
      },
      _cached: false,
      _source: 'open_food_facts'
    };

    // Cache the result
    setCached(cacheKey, result, 7200); // Cache for 2 hours

    res.json(result);

  } catch (error) {
    next(error);
  }
});

export default router;
