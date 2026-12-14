# ChatInLove Resume Bot

AI-powered CV/Resume assistant for ChatInLove. Supports Khmer and English.

## Stack
- Node.js 22+, Express 5
- Google Gemini API via the official `@google/genai` SDK
- ChatInLove Bot API
- Render Web Service

## Local setup
1. Install Node.js 22 or newer.
2. Create a local `.env` file with `CHATINLOVE_BOT_TOKEN`, `GEMINI_API_KEY`, and optional configuration values. Never commit this file.
3. Set `CHATINLOVE_BOT_TOKEN` to a newly rotated bot token.
4. Optionally set `GEMINI_MODEL`; the default is `gemini-3.5-flash-lite`.
5. Run `npm install`, then `npm run dev`.

Health check: `GET /health`
Webhook endpoint: `POST /webhook/chatinlove`

## ChatInLove API

Default API base URL: `https://api.in-love.workers.dev`.

Set `CHATINLOVE_API_BASE_URL` to this value in Render Environment if the service already has an override.

## Render deployment
1. Connect this repository to Render.
2. Create a Blueprint deployment and review `render.yaml`, or create a Node Web Service.
3. Set secrets in Render Environment: `CHATINLOVE_BOT_TOKEN`, `GEMINI_API_KEY`, and optionally `BOT_WEBHOOK_SECRET`.
4. Deploy and verify `https://YOUR-SERVICE.onrender.com/health`.
5. Configure ChatInLove webhook URL: `https://YOUR-SERVICE.onrender.com/webhook/chatinlove`.

## Commands
`/start`, `/help`, `/create`, `/summary`, `/experience`, `/skills`, `/coverletter`, `/cancel`.

## Production notes
- Rotate any bot token previously pasted into a chat or committed to a repository.
- Never commit `.env`, API keys, or bot tokens.
- Webhook processing is currently asynchronous in-process. For reliable multi-instance production, add a durable queue with retry/dead-letter handling and persistent update-ID deduplication.
- Confirm the exact ChatInLove webhook registration and secret-header contract against the backend.
- PDF export is not connected to ChatInLove file upload. The bot must not claim a PDF has been sent until the platform upload API is integrated.
- Run `npm test` and validate the integration before production rollout.
