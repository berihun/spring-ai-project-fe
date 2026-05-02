# Call Advisor Frontend

A React + TypeScript + Vite front-end for the Call Advisor Assistant UI.

This app provides a search interface for asking questions about support manuals and displaying AI-generated answers streamed from a local backend.

## Key Features

- Search input with keyboard support (`Enter` to submit)
- Streaming AI answer display using SSE-style response chunks
- Document source badges from the backend `X-Sources` response header
- Tailwind CSS styling and responsive layout
- Error display when backend connectivity fails

## Tech Stack

- React 19
- TypeScript 6
- Vite
- Tailwind CSS
- ESLint
- `lucide-react` icons

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Run the dev server:

```bash
npm run dev
```

3. Open the URL shown in the terminal (usually `http://localhost:5173`).

## Available Scripts

- `npm run dev` — start the Vite development server
- `npm run build` — compile TypeScript and build the production bundle
- `npm run lint` — run ESLint across the project
- `npm run preview` — preview the production build locally

## Frontend / Backend Contract

The app expects a local backend service running at:

- `http://localhost:8080/api/search/stream`

Request:

- Method: `POST`
- Headers: `Content-Type: text/plain`
- Body: raw query text

Response:

- Streaming body with SSE-style chunks containing `data:` lines
- Optional `X-Sources` header with comma-separated source document references

The frontend reads the stream and appends text chunks to the answer state in real time.

## Application Behavior

- The search query is stored in React state.
- When the user clicks the button or presses `Enter`, the app sends the query to the backend.
- If the backend returns an `X-Sources` header, the app renders source badges under the answer.
- Streaming response chunks are decoded and cleaned before appending to the display.
- Errors show a red alert banner with a connection warning.

## Important Files

- `src/App.tsx` — main app component and search UI
- `src/main.tsx` — React application entry point
- `index.html` — Vite application HTML shell
- `vite.config.ts` — Vite configuration
- `tailwind.config.js` — Tailwind CSS configuration
- `eslint.config.js` — ESLint configuration

## Notes

- This repo is configured for a private application and does not include a backend implementation.
- Make sure the backend and any AI service (for example, Ollama or another local LLM runner) are running before using the search.

## Troubleshooting

- If the app fails to connect, verify the backend is reachable at `http://localhost:8080`.
- If you see no answer text, confirm the backend streams SSE-style `data:` entries.
- For linting issues, run `npm run lint` and fix reported problems.
