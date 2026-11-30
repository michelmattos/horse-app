# Assumptions, Technical Trade-Offs & AI Overrides

## Assumptions & Brief Gaps

- **Assumed units for height and weight:** The backend doesn't state units for `height` and `weight`, so the UI assumes centimetres and kilograms (values like `198.99` only make sense as cm). If the backend intends other units, labels will need to change once documented.
- **No type without a recorded weight:** A horse's type (`horse` at 400 kg or more, `pony` below) is derived from its weight, so an animal without a weight has no type and renders `-`. This avoids guessing a default type, at the cost of leaving it unknown until a weight is recorded.

## Technical Trade-Offs

- **Server-side pagination in the route loader:** Because `GET /horse` is unpaginated and cannot be modified, pagination (10 per page) runs in the React Router `loader`. The browser never receives the full payload, at the cost of the frontend server fetching the full list on every request with no caching.
- **Feature-based architecture with enforced boundaries:** `app/` is organized into isolated feature slices (`app/features/[feature]`) with linting that forbids cross-feature imports and keeps `app/shared/` for code shared across 2+ features or app-wide config. This adds light ceremony for a single-feature app now in exchange for clear scaling boundaries later.
- **Runtime schema validation with Zod:** API responses (`GET /horse`, `GET /horse/{id}`, `PUT /horse`) and URL `searchParams` are validated at runtime with `zod`, logging and returning `500` on contract breakage. This adds a runtime dependency and strict schema coupling in exchange for failing fast when the backend contract changes.
- **Shared Zod schema for client and server form validation:** Add and edit share `HorseForm` and a single Zod schema via Conform, giving immediate client-side feedback while still enforcing validation in the route actions. The schema is intentionally stricter than the backend (which only rejects an empty name), also requiring a non-blank name and positive measurements.
- **Backend errors shown inline on the form:** Plain-text `400` validation messages from the backend (e.g. `"Must provide a name"`) are shown as form errors; other failures (5xx, unreachable backend, unexpected `400` bodies) log the error and show a generic `"Could not save"` message so the user keeps their input. A `404` on save still renders the 404 page.
- **E2E for browser flows, route tests for failure modes:** Playwright tests run against the real API container using data-agnostic list assertions and per-test created horses so parallel runs don't collide (because the backend has no delete endpoint, test records accumulate locally until the container restarts). Route tests cover only what E2E can't trigger against the real container: backend errors shown on the form, and server-side rejection of invalid input the backend would otherwise accept.
- **Comparison picks kept only while on the list:** Selected horses live in list-page component state, surviving pagination but clearing when the user navigates away or reloads. This avoids stale selections (e.g. renamed horses) and noisy browser history, at the cost of re-picking after leaving. Only the comparison view (`/horses/compare/:firstId/:secondId`) is a shareable URL.
- **Comparison bars scaled across all horses:** Each stat's bar is scaled between the lowest and highest values across the full herd, showing where both horses sit overall. This requires fetching `getAllHorses()` on the compare route and makes small differences look larger than a zero-based scale would; exact values are always shown alongside the bars.

## Overrides & Corrections to AI-Generated Solutions

- **Untrusted API response & manual query parsing:** The AI typed `getAllHorses()` with an unchecked TypeScript interface and wrote a manual regex parser for `?page=`. I overrode both to use `zod` for runtime validation, logging and returning `500` when the backend breaks its contract.
- **Brittle E2E test assertions (two iterations):** The AI first hard-coded the 4 seeded horse names, then switched to querying the backend API from Playwright to assert exact names. I overrode both in favour of generic list-item assertions.
- **Premature sharing of `horse.server.ts`:** The AI moved the horse service into `app/shared/` because the starter `home` route also used it. I kept it inside `features/horses/` so `home` could later be removed cleanly without leaving single-feature code in `shared/`.
- **React Router testing docs & `createRoutesStub`:** The AI fabricated a 404 testing docs URL while ignoring the repo's bundled `react-router` skill, and later used `MemoryRouter` in component tests despite the installed docs recommending `createRoutesStub`. I supplied the right reference and overrode the test to use `createRoutesStub`.
- **App-root config with hard-coded fallback:** The AI placed `config.server.ts` at the app root with a hard-coded `localhost:3016` fallback. I pushed to move configuration to `.env` with a fail-fast reader in `app/shared/utils/env.server.ts`, trading a local `.env` setup step for explicit configuration.
- **Horse/pony rule placed in the view layer:** The AI computed `type` inside `HorseDetails` via a standalone `utils/animal-type.ts` helper. I pushed it into the data layer via a `.transform` on `HorseSchema` and rejected keeping a single-caller domain rule in `utils/`, making the 400 kg threshold private to `horse.server.ts` with boundary tests through `getHorse`. Because `Horse` now includes a derived `type`, `createHorse` and `updateHorse` build `PUT` payloads from form fields rather than sending a `Horse` back.
- **Hand-written props duplicating `Horse`:** The AI typed `HorseDetails` props by hand, repeating the `profile` shape and `"horse" | "pony"` union. I overrode this to derive props via `Pick<Horse, ...>` and applied the same pattern to `HorseList` and `HorseComparison`. This uses a type-only import from `.server.ts`, which is erased before bundling (verified via production build).

## Known Limitations

- **No caching or request timeouts:** Every list page and comparison triggers a fresh unpaginated `GET /horse` with no timeout or server-side cache.
- **No loading indicators for slow navigations:** Form submissions show a pending button state, but slow loader transitions have no global loading indicator or skeleton state.
