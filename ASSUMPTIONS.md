# Assumptions, Technical Trade-Offs & AI Overrides

## Technical Trade-Offs

- **Server-side pagination in the route loader:** Because the external backend (`GET /horse`) is unpaginated and cannot be modified, pagination (10 horses per page) runs in the React Router `loader`. The browser never receives the full payload, at the cost of the frontend server fetching the full list on every request with no caching.
- **Feature-based architecture with enforced boundaries:** Organized `app/` into isolated feature slices (`app/features/[feature]`) with co-located routes and tests, restricting `app/shared/` to code reused across 2+ features and forbidding cross-feature imports via linting.
- **Runtime schema validation with Zod:** Validated `GET /horse` responses (logging and returning `500` on contract breakage) and URL `searchParams` with `zod`. This adds a runtime dependency and strict coupling to the full `Horse` schema in exchange for failing fast if the backend contract changes.
- **Data-agnostic E2E assertions:** Because backend data is outside our control and will change once CRUD operations exist, `list-horses.e2e.ts` asserts that 1–10 list items render rather than matching specific horse names—trading exact content verification in E2E for test resilience until create/edit/delete flows are added.
- **Explicit `.env` configuration over hard-coded defaults:** Replaced an app-root `config.server.ts` with a hard-coded `localhost:3016` fallback with `.env` / `.env.example` and a fail-fast `app/shared/utils/env.server.ts` reader—requiring a local `.env` copy in exchange for explicit configuration.
- **Assumed units for height and weight:** The backend doesn't state units for `height` and `weight`, so the view-horse page assumes centimetres and kilograms, because values like `198.99` only make sense as cm. If the backend means other units, the labels will be wrong until the contract documents them.
- **No type without a recorded weight:** A horse's type (`horse` at 400 kg or more, `pony` below) is derived from its weight, so a horse created without one has no type and the view-horse page shows `-`. This avoids guessing a default type, at the cost of leaving the type unknown until a weight is recorded.

## Overrides & Corrections to AI-Generated Solutions

- **Untrusted API response & manual query parsing:** The AI typed `getAllHorses()` with an unchecked TypeScript interface and wrote a manual regex parser for `?page=`. I overrode both to use `zod` for runtime validation, logging and returning `500` when the backend breaks its contract.
- **Brittle E2E test assertions (two iterations):** The AI first hard-coded the 4 seeded horse names, then switched to querying the backend API from Playwright to assert exact names. I overrode both in favor of asserting generic list-item rendering.
- **Premature sharing of `horse.server.ts`:** The AI moved the horse service into `app/shared/` because the demo `home` route also used it. I overrode this to duplicate it inside `features/horses/` so `home` could later be removed cleanly (it since has been; `/` now redirects to `/horses`).
- **React Router testing docs & `createRoutesStub`:** The AI fabricated a 404 testing docs URL while ignoring the repo's bundled `react-router` skill, and later used `MemoryRouter` in component tests despite the installed docs recommending `createRoutesStub`. I supplied the right docs reference and overrode the test to use `createRoutesStub`.
- **App-root config with hard-coded fallback:** The AI placed `config.server.ts` at the app root with a hard-coded local URL default. I pushed to move configuration to `.env` with a fail-fast server reader in `app/shared/utils/env.server.ts`.
