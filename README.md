# AlgoCraft Arena

Full-stack coding platform structured after `book-my-show` modular monolith architecture:
- **Backend (`backend/`, Java 21 + Spring Boot 4.1.1):**
  - `bootstrap/` (`Bootstrap`, `SecurityConfig`, `JwtConfig`, `CorsConfig`, `OpenApiConfig`)
  - `common/` (`ApiError`, `GlobalExceptionHandler`, `ListResponse`, `RequestId`)
  - `security/` (`JwtService`, `CurrentUser`, `Roles`)
  - `integrations/runner/` (`CodeRunnerService` — runs Java, JavaScript, Python with strict timeout)
  - `integrations/ai/` (`GeminiInterviewerClient` — Gemini AI code & Big-O interviewer)
  - `modules/` (`user`, `problem`, `submission`, `battle`, `interview`, `leaderboard`)
  - Flyway migrations (`V1__init_schema.sql`) + sample DSA problems (`R__seed_sample_data.sql`)
- **Frontend (`frontend/`, Next.js + TypeScript + Tailwind):**
  - `src/modules/` (`auth`, `problem`, `battle`, `leaderboard`)
  - Interactive problem workspace, 1v1 ELO battles, AI Mock Review, Leaderboard

## Quick Start (Double-Click)
Double-click **`Launch AlgoCraft.command`** in `/Users/anushka/Documents/AlgoCraft/`.
- Frontend: `http://localhost:3000`
- Backend API & Swagger UI: `http://localhost:8080/swagger-ui.html`
