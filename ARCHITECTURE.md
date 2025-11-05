# Discussion Forum Microservice — Architecture Blueprint

## System Blueprint
- **Monorepo** `discussion-forum/` with `backend/`, `frontend/`, `docker/`, shared config, root scripts
- **Environment** configuration via `.env.example`, Vite dev server, Nodemon + ts-node-dev, Docker multi-stage for dev/prod
- **Developer workflow**: feature branches, lint/test in CI, Docker build, deploy to Fly.io/Render/Vercel

## Backend (`backend/`)
- **Stack**: Node.js 20, Express, TypeScript, Prisma ORM, PostgreSQL (SQLite fallback), Socket.io server
- **Domain models**: posts, replies, users (mock), post_votes, tags; repository/service/controller layering with Zod validation
- **Authentication** (optional): JWT or mock header `x-user-id`; rate limiting with `express-rate-limit`
- **Realtime**: socket namespace `forum`; events `post:new`, `post:updated`, `reply:new`, with room per post

### Core REST API
- `GET /posts?sort=...&q=...`
- `POST /posts`
- `GET /posts/:id`
- `POST /posts/:id/replies`
- `POST /posts/:id/upvote`
- `POST /posts/:id/mark-answered`
- WebSocket payloads mirror REST responses; optimistic UI supported

## Frontend (`frontend/`)
- **Stack**: Vite, React, TypeScript, Tailwind CSS, shadcn/ui, React Query, Zustand, React Router, Socket.io client
- **Pages**: Post list with search/filter, post detail with live replies, new post modal, layout with theme toggle
- **Components**: `PostCard`, `UpvoteButton`, `ReplyComposer`, `SearchBar`, `NotificationToast`
- **State management**: Query cache plus socket listeners for push updates; fallback polling

## Cross-Cutting Concerns
- **Shared packages**: `packages/types/` for DTOs, validators, enums
- **Logging & errors**: Pino (or Winston); centralized error handler returning `application/problem+json`
- **Testing**: Backend with Jest + Supertest; frontend with Vitest + React Testing Library; Prettier + ESLint + Husky hooks

## Docker & Deployment
- **Compose**: `db` (Postgres), `backend`, `frontend`
- **Images**: Backend multi-stage (builder + runtime); frontend built then served via Nginx
- **CI/CD**: GitHub Actions for lint/test/build, push images to GHCR; deploy backend to Fly.io/Render, frontend to Vercel (optional)

## Stretch Goals & Enhancements
- **Search**: Trigram index or external Meilisearch service
- **Analytics**: Event table plus lightweight dashboard
- **AI assistant**: Integrate OpenAI/local LLM for suggestions or summaries
- **Authentication**: Auth0/Clerk integration for real user accounts
- **Observability**: Prometheus/Grafana dashboards or Sentry for error tracking

## Suggested Next Steps
1. Initialize monorepo with preferred package manager (e.g., pnpm) and workspace setup
2. Scaffold backend with Prisma schema, migrations, and REST controllers
3. Bootstrap frontend with Vite + Tailwind, wire initial pages and shared components
4. Implement WebSocket notifications alongside REST endpoints
5. Create Dockerfiles and docker-compose, document workflows in README, add automated tests
