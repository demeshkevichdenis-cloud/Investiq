# InvestIQ Terminal - Setup and Run Guide

This repository contains:

- `app.html` - the main InvestIQ Terminal application
- `index.html` - the landing page
- `server.js` - the backend API server
- `package.json` - Node.js dependencies and scripts
- `env.txt` - an environment file template

## Requirements

Before you start, make sure you have:

- Node.js 18 or newer
- npm
- an Anthropic API key

You can verify Node.js with:

```bash
node --version
```

## 1. Install dependencies

Open a terminal in the project root and run:

```bash
npm install
```

This installs the backend dependencies required by `server.js`.

## 2. Create the environment file

The server reads variables from a `.env` file.

Create a new file named `.env` in the project root and copy the contents of `env.txt` into it.

Example:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
MODEL=claude-haiku-4-5-20251001
PORT=3000
ALLOWED_ORIGINS=*
```

Notes:

- `ANTHROPIC_API_KEY` is required
- `MODEL` is optional; if omitted, the server defaults to `claude-haiku-4-5-20251001`
- `PORT` is optional; the default is `3000`

## 3. Start the backend server

Run:

```bash
npm start
```

If everything is configured correctly, you should see output similar to:

```text
InvestIQ Terminal v5.0 - port 3000
Model: claude-haiku-4-5-20251001
Anthropic key: loaded
PPTX: enabled
```

The backend exposes these endpoints:

- `GET /api/health`
- `POST /api/generate-profile`
- `POST /api/chat`
- `POST /api/export-pptx`

Health check URL:

```text
http://localhost:3000/api/health
```

Keep this terminal running while you use the app.

## 4. Open the frontend

You have two HTML entry points:

- Open `index.html` if you want the landing page
- Open `app.html` if you want to use the full terminal directly

For the main product workflow, open `app.html` in your browser.

## 5. Typical usage flow

1. Start the backend with `npm start`
2. Open `app.html`
3. Enter a company name
4. Optionally add a website URL and financial input
5. Generate the investment profile
6. Review the report sections, ask follow-up questions in chat, or export to PowerPoint

## Main features

The application currently supports:

- AI-generated M&A / investment company profiles
- valuation summary and Football Field analysis
- financial overview and management summary
- competitors, market, M&A activity, and potential acquirers
- follow-up chat based on the generated profile
- PowerPoint export via the backend
- print / PDF export from the browser

## Troubleshooting

### `npm` is not recognized

Install Node.js and restart the terminal.

Then verify again:

```bash
node --version
npm --version
```

### `ANTHROPIC_API_KEY` is missing or invalid

Check that:

- the `.env` file exists in the project root
- `ANTHROPIC_API_KEY` is present
- the key is valid and active

### Port 3000 is already in use

Change the port in `.env`:

```env
PORT=3001
```

Then restart the server.

If you change the port, update the frontend requests as well, because `app.html` currently calls `http://localhost:3000/...` directly.

### `Failed to fetch` in the browser

This usually means the backend is not running.

Check that:

- `npm start` is still running
- the server started without errors
- the server is listening on port `3000`

### `Cannot find module ...`

Try reinstalling dependencies:

```bash
npm install
```

If the issue persists, remove `node_modules` and install again.

### PowerPoint export does not work

The backend uses `pptxgenjs` for `.pptx` export. Reinstall dependencies if export fails:

```bash
npm install
```

## Stop the server

Press:

```text
Ctrl + C
```

in the terminal running `npm start`.

## Quick start

```bash
npm install
```

Create `.env`, then run:

```bash
npm start
```

Finally, open:

```text
app.html
```

If `http://localhost:3000/api/health` returns JSON with `status: "ok"`, the backend is running correctly.
