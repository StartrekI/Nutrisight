import OpenAI from 'openai';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// The base64 image from the attachment - this is a date/peanut bar nutrition label
const testImageBase64 = `iVBORw0KGgoAAAANSUhEUgAABLAAAASwCAIAAABRxo6GAAAACXBIWXMAAC4jAAAuIwF4pT92AAAgAElEQVR4nOy9WZAcx3nn+cvM6ur7Rvc9BgfBA...`; // Truncated for brevity

async function testAnalysis() {
  console.log('Testing ChatGPT Vision API...\n');
  
  try {
    const response = await fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image: testImageBase64,
        country: 'India'
      })
    });

    const data = await response.json();
    
    console.log('=== ANALYSIS RESULT ===\n');
    console.log('Health Score:', data.health_score?.score);
    console.log('NOVA Class:', data.auto_classification?.nova_class?.class);
    console.log('Nutri-Score:', data.auto_classification?.nutri_score?.grade);
    console.log('\nTop Concerns:');
    data.top_concerns?.forEach((concern, i) => console.log(`  ${i+1}. ${concern}`));
    console.log('\nHealthier Alternatives:');
    data.healthier_product_suggestions_india?.forEach((alt, i) => {
      console.log(`  ${i+1}. ${alt.brand} - ${alt.exact_product_name}`);
      console.log(`     Score: ${alt.expected_health_score}, Why: ${alt.why_healthier.substring(0, 80)}...`);
    });
    
    console.log('\n=== FULL RESPONSE ===');
    console.log(JSON.stringify(data, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testAnalysis();
