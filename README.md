# FLSH — Content OS

Personal content tool. Build a video top to bottom, plan the week, track what hits, keep gear settings on hand.

## Run locally
```
npm install
npm run dev
```
Open the local URL it prints.

## Turn the AI on
Create a file named `.env.local` in this folder with:
```
VITE_ANTHROPIC_API_KEY=your_key_here
```
Restart `npm run dev`. The footer should show "● AI connected".

## Deploy on Vercel
1. Push this folder to a GitHub repo.
2. In Vercel: New Project → import the repo.
3. Framework preset: **Vite** (auto-detected).
4. Add an Environment Variable:
   - Name: `VITE_ANTHROPIC_API_KEY`
   - Value: your Anthropic key
5. Deploy.

Note: the API key ships in the browser bundle. Fine for private personal use; route through a serverless function before making it public.
