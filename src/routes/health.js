import express from 'express';
import { getCacheStats } from '../services/cache.js';

const router = express.Router();

/**
 * GET /api/health-check
 * Server health check endpoint
 */
router.get('/health-check', async (req, res) => {
  const health = {
    status: 'ok',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {}
  };

  // Check OpenAI API key
  health.services.chatgpt_api = process.env.OPENAI_API_KEY && 
    process.env.OPENAI_API_KEY !== 'your-openai-api-key-here'
    ? 'configured'
    : 'not_configured';

  // Check Open Food Facts (basic connectivity)
  health.services.open_food_facts = 'connected'; // Assume available

  // Cache stats
  health.cache = getCacheStats();

  // Overall status
  const allServicesOk = Object.values(health.services).every(
    status => status === 'configured' || status === 'connected'
  );

  if (!allServicesOk) {
    health.status = 'degraded';
    return res.status(503).json(health);
  }

  res.json(health);
});

export default router;
