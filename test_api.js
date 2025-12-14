import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';

async function testImageAnalysis(imagePath) {
  try {
    console.log('Reading image file...');
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    
    console.log(`Image size: ${(base64Image.length / 1024).toFixed(2)} KB`);
    console.log('Sending to backend...\n');
    
    const response = await fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image: base64Image,
        country: 'India'
      })
    });

    const data = await response.json();
    
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║              NUTRISIGHT ANALYSIS RESULT                 ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');
    
    console.log('📊 HEALTH SCORE:', data.health_score?.score || 'N/A', '/100\n');
    
    console.log('🏷️  CLASSIFICATIONS:');
    console.log('   NOVA Class:', data.auto_classification?.nova_class?.class);
    console.log('   Nutri-Score:', data.auto_classification?.nutri_score?.grade);
    console.log('   Reason:', data.auto_classification?.nova_class?.reason?.substring(0, 80) + '...\n');
    
    console.log('⚠️  TOP CONCERNS:');
    data.top_concerns?.forEach((concern, i) => {
      console.log(`   ${i+1}. ${concern}`);
    });
    
    console.log('\n✅ HEALTHIER ALTERNATIVES (India):');
    data.healthier_product_suggestions_india?.slice(0, 3).forEach((alt, i) => {
      console.log(`   ${i+1}. ${alt.brand} - ${alt.exact_product_name}`);
      console.log(`      Score: ${alt.expected_health_score}/100`);
      console.log(`      Why: ${alt.why_healthier.substring(0, 100)}...\n`);
    });
    
    console.log('📋 NUTRITION (per 32g serving):');
    const nutrition = data.nutrition_estimates?.per_serving;
    if (nutrition) {
      console.log(`   Calories: ${nutrition.calories_kcal} kcal`);
      console.log(`   Fat: ${nutrition.total_fat_g}g (Saturated: ${nutrition.saturated_fat_g}g)`);
      console.log(`   Carbs: ${nutrition.carbs_g}g (Sugars: ${nutrition.sugars_g}g)`);
      console.log(`   Protein: ${nutrition.protein_g}g`);
      console.log(`   Sodium: ${nutrition.sodium_mg}mg`);
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('FULL JSON RESPONSE:');
    console.log('='.repeat(60));
    console.log(JSON.stringify(data, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.cause) console.error('Cause:', error.cause);
  }
}

// Get image path from command line argument
const imagePath = process.argv[2];
if (!imagePath) {
  console.log('Usage: node test_api.js <path-to-image>');
  console.log('Example: node test_api.js product.jpg');
  process.exit(1);
}

testImageAnalysis(imagePath);
