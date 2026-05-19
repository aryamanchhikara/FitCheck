# FitCheck

An AI shopping assistant that gives an honest stylist's read on whether you should buy a clothing item.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Add your OpenAI API key to `.env.local`:
   ```
   OPENAI_API_KEY=sk-...
   ```
   Get one at [platform.openai.com/api-keys](https://platform.openai.com/api-keys).

3. Run the dev server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000).

## How it works

1. Upload a photo of a clothing item or paste a product URL
2. Optionally describe your style / existing closet
3. GPT-4o vision analyzes the item and returns a structured verdict
4. Results page shows buy/maybe/skip verdict, a 2–3 sentence stylist take, and three scores (versatility, closet fit, value)

## Deploy to Vercel

Add `OPENAI_API_KEY` as an environment variable in your Vercel project settings, then deploy as a standard Next.js app.
