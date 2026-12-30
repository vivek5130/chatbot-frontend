# Policy Chatbot Frontend

A small React + TypeScript client for the FastAPI policy chatbot. It keeps the interface deliberately simple: one active conversation, suggested questions, clear refusal behavior, and inspectable source citations.

## Run locally

1. Start the FastAPI backend on `http://127.0.0.1:8000`.
2. Copy `.env.example` to `.env.local` if the API uses another address.
3. Run `npm install`, then `npm run dev`.
4. Open the URL Vite prints (normally `http://localhost:5173`).

The backend CORS allowlist must include the frontend origin. Configure it with `POLICY_BOT_CORS_ORIGINS` in the backend environment.

## Structure

- `src/lib/chatApi.ts` owns the HTTP boundary and API error parsing.
- `src/types/chat.ts` mirrors the chat response contract.
- `src/components/` contains focused, presentation-only UI pieces.
- `src/App.tsx` owns conversation state and submission flow.

The client does not claim to provide persisted conversation history because the API currently exposes no conversation-list endpoint. Starting a new chat clears the current view and begins a new backend conversation.
