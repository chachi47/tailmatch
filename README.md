# TailMatch
Deploy on Vercel. Add environment variable COINGECKO_API_KEY (Project Settings > Environment Variables), then redeploy. No local setup needed.
Check it works: open YOUR-SITE/api/feed. You should see tokens. If you see an error message, it says what is missing.
Feed filters live in app/api/feed/route.js (object F). If the feed fails, the app shows demo tokens.
