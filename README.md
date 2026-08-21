# Apireon

Natural-language API prototyping with schema generation, validated JSONB storage, generated documentation, and a universal REST router.

> Portfolio status: functional prototype. The application builds successfully and its deterministic core is covered by automated tests. It is not presented as a production SaaS service.

## Why this project exists

API prototypes often require the same setup work: model a schema, create routes, validate payloads, configure persistence, and write documentation. Apireon explores a different interface: describe the domain in plain language, turn that description into a constrained schema, and expose the resulting resources through one reusable API layer.

The interesting engineering problem is not the prompt box. It is the boundary between probabilistic schema generation and deterministic enforcement.

## System architecture

```mermaid
flowchart TD
    A["Natural-language specification"] --> B["Architect engine"]
    B --> C["Constrained schema"]
    C --> D["Project metadata in PostgreSQL"]
    E["REST request"] --> F["API key and rate checks"]
    F --> G["Schema validator"]
    G --> H["Universal JSONB router"]
    H --> I["Records and request log"]
    C --> J["Generated API documentation"]
```

The architect engine can use Anthropic's Messages API. If that call is unavailable, a deterministic pattern-based generator keeps the local flow testable.

## What is implemented

- Natural-language-to-schema generation with constrained field types
- Deterministic fallback schema generation
- Dynamic REST endpoints for `GET`, `POST`, `PUT`, and `DELETE`
- Runtime payload validation, including unknown-field rejection
- Supabase/PostgreSQL persistence using a shared JSONB record model
- API-key lookup, request logging, rate-limit checks, and usage accounting
- OTP authentication routes and dashboard views
- Generated public documentation and code snippets
- Reproducible production build and automated unit tests

## Engineering decisions

### Constrain AI output at the boundary

Model output is parsed into a small schema vocabulary: `string`, `number`, `boolean`, `uuid`, `email`, `url`, `date`, `array`, and `object`. Runtime writes are validated against that schema before persistence. The model proposes structure; deterministic code enforces it.

### Prefer one data plane during prototyping

Generated APIs share a `data_records` table with JSONB payloads rather than issuing dynamic DDL. This makes project creation fast and keeps the router generic. The trade-off is weaker database-level typing and fewer relational guarantees than dedicated tables would provide.

### Keep the fallback explicit

The fallback generator is not described as equivalent to an LLM. It exists so the workflow remains demonstrable and testable without a paid model call.

## Quality gates

```bash
npm ci
npm run check
npm audit --omit=dev
```

`npm run check` performs TypeScript checking, unit tests, and a production build. GitHub Actions runs the same checks for proposed changes.

## Local setup

Requirements:

- Node.js 20.9 or newer
- A Supabase project
- An Anthropic API key only if AI schema generation is required

```bash
git clone https://github.com/codestarnischal/Apireon.git
cd Apireon
npm ci
cp .env.example .env.local
npm run dev
```

Apply `supabase/schema.sql` in the Supabase SQL editor, then configure the values documented in `.env.example`. Never commit real credentials.

## API surface

| Method | Route | Behavior |
|---|---|---|
| `GET` | `/api/v1/{apiKey}/{resource}` | List records |
| `GET` | `/api/v1/{apiKey}/{resource}?id={uuid}` | Fetch one record |
| `POST` | `/api/v1/{apiKey}/{resource}` | Validate and create |
| `PUT` | `/api/v1/{apiKey}/{resource}?id={uuid}` | Validate and update |
| `DELETE` | `/api/v1/{apiKey}/{resource}?id={uuid}` | Delete one record |

## Repository map

```text
app/                  Next.js UI and route handlers
components/           Shared interface components
lib/services/         Schema generation and rate limiting
lib/validators/       Deterministic payload validation
lib/utils/            Code snippets and configuration
supabase/schema.sql   Database schema and row-level security
tests/                Unit tests for deterministic core behavior
types/                Shared TypeScript types
```

## Current limitations

- JSONB storage does not provide generated, per-project relational schemas.
- The fallback generator recognizes a finite set of domain patterns.
- Rate limiting is database-backed rather than optimized for high-throughput distributed traffic.
- End-to-end tests against an isolated Supabase project are still needed.
- Observability, abuse controls, and deployment hardening remain future work.

These constraints are part of the engineering record, not hidden behind a production-readiness claim.

## Author

Nischal Khanal — AI systems and automation engineer focused on reliable agents, evaluation, ML systems, and real-world control workflows.

## License

MIT — see [LICENSE](LICENSE).
