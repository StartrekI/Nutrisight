import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const OFF_API_URL = process.env.OFF_API_URL || 'https://world.openfoodfacts.org/api/v0';

/**
 * Fetches product data from Open Food Facts by barcode
 * @param {string} barcode - Product barcode
 * @returns {Promise<Object|null>} Product data or null if not found
 */
export async function getProductByBarcode(barcode) {
  try {
    const url = `${OFF_API_URL}/product/${barcode}.json`;
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'NutriSight/1.0 (https://nutrisight.app)'
      }
    });

    if (response.data.status === 1 && response.data.product) {
      const product = response.data.product;
      
      return {
        barcode: barcode,
        productName: product.product_name || 'Unknown Product',
        brands: product.brands || '',
        ingredients: product.ingredients_text || '',
        ingredientsList: product.ingredients || [],
        nutriments: product.nutriments || {},
        novaGroup: product.nova_group || null,
        nutriscoreGrade: product.nutriscore_grade || null,
        imageUrl: product.image_url || null,
        categories: product.categories || '',
        labels: product.labels || '',
        additives: product.additives_tags || []
      };
    }

    return null;
  } catch (error) {
    console.error('Open Food Facts API Error:', error.message);
    return null;
  }
}

/**
 * Searches for products in Open Food Facts
 * @param {string} query - Search query
 * @param {number} page - Page number (default: 1)
 * @returns {Promise<Object>} Search results
 */
export async function searchProducts(query, page = 1) {
  try {
    const url = `${OFF_API_URL}/search`;
    const response = await axios.get(url, {
      params: {
        search_terms: query,
        page: page,
        page_size: 20,
        json: 1
      },
      timeout: 10000,
      headers: {
        'User-Agent': 'NutriSight/1.0 (https://nutrisight.app)'
      }
    });

    return {
      count: response.data.count || 0,
      page: response.data.page || 1,
      products: response.data.products || []
    };
  } catch (error) {
    console.error('Open Food Facts Search Error:', error.message);
    return { count: 0, page: 1, products: [] };
  }
}

/**
 * Converts Open Food Facts data to OCR-like text for analysis
 * @param {Object} productData - Product data from OFF
 * @returns {string} Formatted text for analysis
 */
export function convertToOCRText(productData) {
  let ocrText = `PRODUCT: ${productData.productName}\n`;
  
  if (productData.brands) {
    ocrText += `BRAND: ${productData.brands}\n`;
  }
  
  if (productData.ingredients) {
    ocrText += `\nINGREDIENTS: ${productData.ingredients}\n`;
  }
  
  if (productData.nutriments && Object.keys(productData.nutriments).length > 0) {
    ocrText += `\nNUTRITION FACTS (per 100g):\n`;
    
    const nutrients = productData.nutriments;
    if (nutrients.energy_kcal_100g) {
      ocrText += `Energy: ${nutrients.energy_kcal_100g} kcal\n`;
    }
    if (nutrients.fat_100g !== undefined) {
      ocrText += `Total Fat: ${nutrients.fat_100g}g\n`;
    }
    if (nutrients['saturated-fat_100g'] !== undefined) {
      ocrText += `Saturated Fat: ${nutrients['saturated-fat_100g']}g\n`;
    }
    if (nutrients.carbohydrates_100g !== undefined) {
      ocrText += `Carbohydrates: ${nutrients.carbohydrates_100g}g\n`;
    }
    if (nutrients.sugars_100g !== undefined) {
      ocrText += `Sugars: ${nutrients.sugars_100g}g\n`;
    }
    if (nutrients.proteins_100g !== undefined) {
      ocrText += `Protein: ${nutrients.proteins_100g}g\n`;
    }
    if (nutrients.salt_100g !== undefined) {
      ocrText += `Salt: ${nutrients.salt_100g}g\n`;
    }
    if (nutrients.sodium_100g !== undefined) {
      ocrText += `Sodium: ${nutrients.sodium_100g * 1000}mg\n`;
    }
  }
  
  if (productData.additives && productData.additives.length > 0) {
    ocrText += `\nADDITIVES: ${productData.additives.join(', ')}\n`;
  }
  
  return ocrText;
}

export default {
  getProductByBarcode,
  searchProducts,
  convertToOCRText
};
