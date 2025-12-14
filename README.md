# 🚀 NutriSight Backend API

AI-powered food analysis backend server for the NutriSight Android app.

## Features

- ✅ **ChatGPT Integration** - GPT-4 powered ingredient and nutrition analysis
- ✅ **Open Food Facts** - Barcode lookup for existing products
- ✅ **Health Score Calculation** - 0-100 scoring with detailed breakdown
- ✅ **NOVA Classification** - Ultra-processed food identification
- ✅ **Nutri-Score** - European nutrition grading (A-E)
- ✅ **India-Specific Recommendations** - Healthier alternatives available in India
- ✅ **Caching** - In-memory cache for faster responses
- ✅ **Rate Limiting** - Prevents API abuse
- ✅ **CORS** - Configured for Android app access

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **AI:** OpenAI ChatGPT API (GPT-4/GPT-3.5-turbo)
- **Database:** Open Food Facts API
- **Cache:** node-cache (in-memory)
- **Security:** Helmet, CORS, Rate Limiting

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Create `.env` file from example:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
PORT=3000
NODE_ENV=development

# CRITICAL: Add your OpenAI API key here
OPENAI_API_KEY=sk-your-actual-openai-api-key-here
OPENAI_MODEL=gpt-4

# Optional: Adjust these as needed
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=10
CACHE_TTL_SECONDS=3600
ALLOWED_ORIGINS=*
```

### 3. Start Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server will start on `http://localhost:3000`

## API Endpoints

### POST /api/analyze

Analyzes product from OCR text.

**Request:**
```json
{
  "ocr_text": "INGREDIENTS: Wheat flour, sugar, palm oil...",
  "country": "India"
}
```

**Response:**
```json
{
  "ocr_text": "...",
  "parsed_ingredients": [...],
  "nutrition_estimates": {...},
  "health_score": {
    "score": 42,
    "breakdown": [...]
  },
  "auto_classification": {
    "nova_class": {...},
    "nutri_score": {...}
  },
  "healthier_product_suggestions_india": [...],
  "_cached": false
}
```

### GET /api/barcode?barcode={code}

Gets product by barcode from Open Food Facts.

**Example:**
```bash
curl "http://localhost:3000/api/barcode?barcode=8901063017610"
```

**Response:** Same structure as `/analyze`

### GET /api/health-check

Server health status.

**Response:**
```json
{
  "status": "ok",
  "version": "1.0.0",
  "timestamp": "2025-12-13T10:30:00Z",
  "services": {
    "chatgpt_api": "configured",
    "open_food_facts": "connected"
  },
  "cache": {
    "keys": 5,
    "hits": 12,
    "misses": 5
  }
}
```

## Testing

### Test with cURL

**Analyze endpoint:**
```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "ocr_text": "INGREDIENTS: Refined wheat flour, sugar, palm oil, salt, raising agents (500, 503), emulsifier (322)",
    "country": "India"
  }'
```

**Barcode endpoint:**
```bash
curl "http://localhost:3000/api/barcode?barcode=737628064502"
```

**Health check:**
```bash
curl http://localhost:3000/api/health-check
```

### Test with Postman

Import the Postman collection:

1. Open Postman
2. Import → Link
3. Use: `http://localhost:3000/` to explore endpoints

## Project Structure

```
backend/
├── src/
│   ├── server.js              # Main server file
│   ├── routes/
│   │   ├── analyze.js         # POST /api/analyze
│   │   ├── barcode.js         # GET /api/barcode
│   │   └── health.js          # GET /api/health-check
│   └── services/
│       ├── chatgpt.js         # ChatGPT API integration
│       ├── openfoodfacts.js   # Open Food Facts API
│       └── cache.js           # Caching service
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `OPENAI_API_KEY` | OpenAI API key | **Required** |
| `OPENAI_MODEL` | ChatGPT model | `gpt-4` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (ms) | `60000` |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `10` |
| `CACHE_TTL_SECONDS` | Cache TTL | `3600` |
| `ALLOWED_ORIGINS` | CORS origins | `*` |

### Rate Limiting

Default: 10 requests per minute per IP

Adjust in `.env`:
```env
RATE_LIMIT_WINDOW_MS=60000    # 1 minute
RATE_LIMIT_MAX_REQUESTS=20    # 20 requests
```

### Caching

Analysis results are cached by OCR text hash for 1 hour by default.

Adjust TTL in `.env`:
```env
CACHE_TTL_SECONDS=7200  # 2 hours
```

## ChatGPT Integration

### System Prompt

The server uses a carefully crafted system prompt that instructs ChatGPT to:
- Act as a nutrition expert for Indian consumers
- Analyze ingredients and identify additives
- Calculate health scores
- Provide NOVA and Nutri-Score classifications
- Recommend Indian products only
- Output strict JSON format

### Response Format

ChatGPT is configured with `response_format: { type: 'json_object' }` to ensure valid JSON output.

### Model Selection

**Recommended:**
- Production: `gpt-4` (more accurate, higher cost)
- Development: `gpt-3.5-turbo` (faster, lower cost)

Change in `.env`:
```env
OPENAI_MODEL=gpt-3.5-turbo
```

## Open Food Facts Integration

### Barcode Lookup

The server queries Open Food Facts database for product information by barcode.

**Supported formats:**
- EAN-13 (13 digits)
- UPC-A (12 digits)
- EAN-8 (8 digits)

### Data Conversion

OFF data is converted to OCR-like text format before sending to ChatGPT for consistent analysis.

## Error Handling

### Error Response Format

```json
{
  "error": "Error title",
  "message": "Detailed error message",
  "code": "ERROR_CODE"
}
```

### Common Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `MISSING_OCR_TEXT` | 400 | OCR text not provided |
| `INVALID_OCR_TEXT` | 400 | OCR text too short |
| `MISSING_BARCODE` | 400 | Barcode not provided |
| `INVALID_BARCODE` | 400 | Invalid barcode format |
| `PRODUCT_NOT_FOUND` | 404 | Barcode not in database |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `AI_QUOTA_EXCEEDED` | 503 | OpenAI quota exceeded |
| `AI_CONFIG_ERROR` | 500 | Invalid API key |
| `AI_ANALYSIS_FAILED` | 500 | ChatGPT error |

## Security

### Implemented Measures

- ✅ **Helmet** - Security headers
- ✅ **CORS** - Cross-origin protection
- ✅ **Rate Limiting** - DDoS prevention
- ✅ **Input Validation** - Request validation
- ✅ **Error Sanitization** - No stack traces in production

### Production Recommendations

1. **Use HTTPS** - Deploy behind reverse proxy (nginx/Apache)
2. **API Authentication** - Add API key header validation
3. **Environment Secrets** - Use secret management (AWS Secrets Manager, etc.)
4. **Logging** - Centralized logging (Winston, Datadog)
5. **Monitoring** - Uptime monitoring (Pingdom, UptimeRobot)

## Deployment

### Deploy to Heroku

```bash
# Install Heroku CLI
heroku login

# Create app
heroku create nutrisight-api

# Set environment variables
heroku config:set OPENAI_API_KEY=sk-your-key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Open app
heroku open
```

### Deploy to Railway

1. Connect GitHub repository
2. Add environment variables
3. Deploy automatically on push

### Deploy to AWS/GCP

Use Docker container:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY src ./src
EXPOSE 3000
CMD ["npm", "start"]
```

## Performance

### Caching Strategy

- Analysis results cached by OCR text hash
- Barcode lookups cached for 2 hours
- In-memory cache (lost on restart)
- For persistent cache, use Redis

### Response Times

- Cached response: ~10ms
- Uncached with ChatGPT: ~5-15 seconds
- Barcode lookup + analysis: ~8-20 seconds

### Optimization Tips

1. **Use gpt-3.5-turbo** for faster responses
2. **Increase cache TTL** for static products
3. **Add Redis** for persistent cache
4. **Use CDN** for static assets
5. **Enable compression** (already included)

## Troubleshooting

### Server won't start

**Check:**
- Node version >= 18
- All dependencies installed (`npm install`)
- `.env` file exists
- Port 3000 is available

### ChatGPT errors

**Check:**
- OpenAI API key is valid
- API key has sufficient quota
- Network can reach api.openai.com
- Model name is correct

### CORS errors

**Fix:**
Add your Android app origin to `.env`:
```env
ALLOWED_ORIGINS=http://10.0.2.2:3000,https://your-app.com
```

### Cache not working

**Debug:**
Check cache stats at `/api/health-check`

Clear cache:
```javascript
// Add to health route
router.delete('/health-check/cache', (req, res) => {
  clearCache();
  res.json({ message: 'Cache cleared' });
});
```

## Development

### Watch mode

```bash
npm run dev
```

Uses nodemon for auto-reload on file changes.

### Debug logs

Enable detailed logging:
```env
NODE_ENV=development
```

View request logs in console (Morgan middleware).

### Test ChatGPT prompts

Edit `src/services/chatgpt.js` to modify:
- System prompt
- User prompt template
- Response schema

## API Costs

### OpenAI Pricing (as of Dec 2024)

**GPT-4:**
- Input: $0.03 / 1K tokens
- Output: $0.06 / 1K tokens
- ~$0.10-0.30 per analysis

**GPT-3.5-turbo:**
- Input: $0.0015 / 1K tokens
- Output: $0.002 / 1K tokens
- ~$0.01-0.03 per analysis

### Cost Optimization

1. Use `gpt-3.5-turbo` for development
2. Enable caching (included)
3. Set appropriate rate limits
4. Monitor usage in OpenAI dashboard

## Support

### Documentation

- [Express.js Docs](https://expressjs.com/)
- [OpenAI API Docs](https://platform.openai.com/docs)
- [Open Food Facts API](https://world.openfoodfacts.org/data)

### Issues

Open an issue on GitHub with:
- Error message and logs
- Request/response examples
- Environment details

## License

MIT License - See LICENSE file

---

**Built with ❤️ for NutriSight**

**Version:** 1.0.0  
**Last Updated:** December 13, 2025
