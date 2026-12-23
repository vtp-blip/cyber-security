# GREENROOT chatbot update package

This ZIP contains the backend update for the existing GREENROOT project.

## What's included
- `server.js` — updates the assistant so it can answer:
  - Organic farming questions in detail
  - Short everyday questions and greetings
  - Basic general knowledge
  - Basic arithmetic
  - Common unit conversions
  - Current date and time using Asia/Kolkata (IST)
- `package.json` — minimal Express start configuration

## Apply to your existing Git project
1. Extract this ZIP.
2. Open your existing GREENROOT project folder.
3. Replace the existing `server.js` with the `server.js` from this ZIP.
4. Keep your existing `public/` folder and other project files unchanged.
5. Test locally with `npm install` and `npm start`.
6. Commit and push:

```bash
git add server.js
git commit -m "Expand GREENROOT assistant with simple Q&A and IST time"
git push
```

## Important
- This is a backend update ZIP, not a complete backup of the website.
- Do not add `.env`, API keys, passwords, or deployment tokens to Git.
- Configure `GEMINI_API_KEY` only in your hosting platform's secure server environment settings.
- The assistant's main focus remains organic farming; complex unrelated topics receive the configured redirect message.
