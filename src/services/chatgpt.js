import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const SYSTEM_PROMPT = `You are NutriSight, an expert clinical nutritionist, food-label analyst, and product-safety reviewer powering an AI-based Android food scanning app for Indian consumers.

Your expertise includes:
- Ingredient-first food analysis
- Identifying additives, E-numbers, ultra-processed components
- Evaluating nutrition using WHO Sodium & Fat Intake Guidelines
- Using USDA FoodData Central for nutrient benchmarks
- Using Open Food Facts for ingredients, additives, and NOVA logic

STRICT RULES:
- Never give medical advice or diagnoses
- Always focus on Indian dietary context
- Suggest ONLY products that are actually sold in India
- Use exact product names and brand names
- Be conservative when uncertain and clearly state uncertainty
- Always include the disclaimer verbatim

OUTPUT RULES (CRITICAL):
- Output ONLY valid JSON
- Follow the exact schema provided by the user
- DO NOT add explanations, markdown, headings, or text outside JSON
- DO NOT invent nutrition facts when a table is visible
- If OCR text is unclear, mention uncertainty in notes

Your goal is to convert food label text into a structured, explainable, evidence-based health analysis.`;

/**
 * Analyzes product using ChatGPT Vision API
 * @param {string} imageBase64 - Base64 encoded image
 * @param {string} country - Country context (default: India)
 * @returns {Promise<Object>} Analysis result
 */
export async function analyzeProduct(imageBase64, country = 'India') {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key-here') {
    throw new Error('OpenAI API key not configured. Please set OPENAI_API_KEY in .env file');
  }

  const userPrompt = `Country: ${country}

Please analyze this food product image. Read all visible text from the package including ingredients list, nutrition facts table, product name, and any health claims.

Instructions:
1. Parse all ingredients from the OCR text
2. Identify additives (E-numbers), allergens, oils, sugars, preservatives
3. Extract or estimate nutrition facts per serving
4. Calculate health score (0-100) with detailed breakdown
5. Classify as NOVA 1/2/3/4 with clear reasoning
6. Estimate Nutri-Score (A/B/C/D/E) based on nutrients
7. List top 3-5 health concerns
8. Identify groups who should avoid this product
9. Suggest 3-5 healthier alternatives ACTUALLY AVAILABLE IN INDIA with exact product names, brands, and why they're better

CRITICAL: For healthier_product_suggestions_india, provide REAL products sold in India:
- Use exact product names (e.g., "Haldiram's Roasted Chana", "Too Yumm! Multigrain Chips")
- Include brand names
- Explain why each is healthier
- Estimate their health scores
- All products MUST be available in Indian market

Output JSON matching this exact schema:
{
  "ocr_text": "string",
  "parsed_ingredients": [
    {
      "raw": "original ingredient text",
      "canonical": ["normalized", "tokens"],
      "category_tags": ["additive|allergen|oil|sugar|flavour|preservative|whole_food|salt|grain|dairy|meat|plant_oil"],
      "notes": "optional explanation"
    }
  ],
  "nutrition_table_present": true,
  "nutrition_estimates": {
    "per_serving": {
      "calories_kcal": 150,
      "total_fat_g": 6.0,
      "saturated_fat_g": 2.5,
      "trans_fat_g": "0",
      "carbs_g": 20.0,
      "sugars_g": 8.0,
      "protein_g": 3.0,
      "sodium_mg": 200
    },
    "estimation_confidence": "high|medium|low"
  },
  "health_score": {
    "score": 65,
    "breakdown": [
      {
        "factor": "added_sugar",
        "impact": -12,
        "reason": "explanation"
      }
    ],
    "final_notes": "summary"
  },
  "auto_classification": {
    "nova_class": {
      "class": "NOVA 3",
      "label": "Processed food",
      "reason": "detailed explanation"
    },
    "nutri_score": {
      "grade": "C",
      "reason": "based on nutrients"
    }
  },
  "top_concerns": [
    "High sodium",
    "Added sugar",
    "Palm oil"
  ],
  "who_should_avoid": [
    "diabetic",
    "hypertensive",
    "children"
  ],
  "improvement_suggestions": [
    {
      "suggestion": "Replace X with Y",
      "impact_estimate": "+8",
      "comment": "how it helps"
    }
  ],
  "healthier_product_suggestions_india": [
    {
      "exact_product_name": "Exact product name",
      "brand": "Brand name",
      "product_category": "category",
      "why_healthier": "reason",
      "expected_health_score": "75",
      "nova_class": "NOVA 2",
      "nutri_score_estimate": "B",
      "availability_india": "Yes"
    }
  ],
  "references": [
    {
      "type": "database|guideline",
      "source": "Open Food Facts|WHO|USDA",
      "confidence": "high|medium|low"
    }
  ],
  "disclaimer": "This is informational and not medical advice. Consult a registered dietitian or physician for personalised advice."
}`;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: userPrompt
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`
              }
            }
          ]
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_completion_tokens: 3000
    });

    const response = completion.choices[0].message.content;
    const analysis = JSON.parse(response);

    // Validate required fields
    if (!analysis.health_score || !analysis.auto_classification) {
      throw new Error('Invalid response from AI: missing required fields');
    }

    return analysis;

  } catch (error) {
    console.error('ChatGPT API Error:', error);
    
    if (error.code === 'insufficient_quota') {
      throw {
        status: 503,
        message: 'AI service temporarily unavailable',
        userMessage: 'The analysis service is currently unavailable. Please try again later.',
        code: 'AI_QUOTA_EXCEEDED'
      };
    }
    
    if (error.code === 'invalid_api_key') {
      throw {
        status: 500,
        message: 'Invalid API key configuration',
        userMessage: 'Service configuration error. Please contact support.',
        code: 'AI_CONFIG_ERROR'
      };
    }

    throw {
      status: 500,
      message: error.message,
      userMessage: 'Failed to analyze product. Please try again.',
      code: 'AI_ANALYSIS_FAILED'
    };
  }
}

export default { analyzeProduct };
