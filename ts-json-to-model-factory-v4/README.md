# ts-json-to-model-factory (TypeScript-only)

Generates TS **interfaces**, **faker factories**, **Zod schemas**, **Prisma** model scaffolds, **OpenAPI** docs, **Vitest** tests, and a **Playwright e2e** example.

## Quick Start

```bash
npm i
npm run generate
npm test
npm run e2e
```

## CLI

```bash
ts-node src/index.ts --in <json> --entity <Entity> --out out \
  --interface --factory --zod --prisma --openapi --tests
```

## Architecture

```mermaid
flowchart LR
  A[Sample JSON] --> B[CLI]
  B --> C{Generators}
  C --> T[types/<Entity>.ts]
  C --> F[factories/<entity>.factory.ts]
  C --> Z[schemas/<Entity>.schema.ts]
  C --> P[prisma/schema.prisma]
  C --> O[openapi/openapi.json]
  C --> V[tests/<entity>.factory.spec.ts]
  B --> OUT[(out/)]
```

## Workflow

```mermaid
sequenceDiagram
  participant Dev
  participant CLI
  participant Out as out/
  participant Tests as Vitest/Playwright
  Dev->>CLI: run with sample JSON + entity
  CLI->>Out: write codegen outputs
  Dev->>Tests: run unit/e2e tests using factories
```

## Playwright Example

See `e2e/factory-consumption.spec.ts`. It imports `make<Entity>()` from `out/factories` and fills a simple form rendered with `page.setContent()`.

---

## BDD Examples

### CucumberJS
```bash
npm run generate
npm run cucumber
```
Files:
- `features/signup.feature`
- `features/steps/signup.steps.ts`

### Playwright-BDD
```bash
npm run generate
npm run bdd
```
Files:
- `bdd/features/signup.feature`
- `bdd/steps/signup.steps.ts`
- `playwright.bdd.config.ts`


## Tech stack

This project intentionally keeps the stack small and focused on TypeScript-first code generation and modern testing tools:

- Node.js (ESM) and TypeScript
- ts-node for local dev scripts
- TypeScript compiler (tsc) for production builds
- Faker (@faker-js/faker) for factory data generation
- Zod for runtime schema validation
- Prisma scaffold output for DB modeling
- OpenAPI (JSON) for generated API docs
- Vitest for unit tests
- Playwright for end-to-end tests
- Cucumber/Playwright-BDD for BDD-style scenarios


## Generated output (example)

After running:

```bash
npm run generate   # builds and runs CLI using examples/user.json -> out/
```

You will see an `out/` directory with these artifacts (example for entity `User`):

out/
- types/
  - User.ts            # TypeScript interface
- factories/
  - user.factory.ts    # TS factory using @faker-js/faker
  - user.factory.js    # Lightweight JS ESM version for runtime imports
- schemas/
  - User.schema.ts     # Zod schema + inferred type
- prisma/
  - schema.prisma      # Minimal Prisma scaffold
- openapi/
  - openapi.json       # OpenAPI 3.1 document with the inferred schema
- tests/
  - user.factory.spec.ts  # Vitest spec that imports the generated JS factory

Representative snippets (generated from `examples/user.json`):

/types/User.ts

```ts
export interface User {
  id: number;
  username: string;
  email: string;
  password: string;
  isActive: boolean;
  roles: string[];
  profile: { [key: string]: any };
  age: number;
  createdAt: string;
  metadata: { [key: string]: any };
}
```

/factories/user.factory.ts

```ts
import { faker } from '@faker-js/faker';
import type { User } from '../types/User.js';

export function makeUser(overrides: Partial<User> = {}): User {
  const user: User = {
    id: faker.number.int({ min: 1, max: 1000 }),
    username: faker.person.fullName(),
    email: faker.internet.email(),
    password: faker.lorem.words(2),
    isActive: faker.datatype.boolean(),
    roles: [],
    profile: {} as any,
    age: faker.number.int({ min: 1, max: 1000 }),
    createdAt: faker.date.recent().toISOString(),
    metadata: {} as any,
    ...overrides,
  };
  return user;
}
```

/schemas/User.schema.ts

```ts
import { z } from 'zod';

export const UserSchema = z.object({
  id: z.number().int(),
  username: z.string(),
  email: z.string(),
  password: z.string(),
  isActive: z.boolean(),
  roles: z.array(z.string()),
  profile: z.record(z.any()),
  age: z.number().int(),
  createdAt: z.string(),
  metadata: z.record(z.any()),
});

export type User = z.infer<typeof UserSchema>;
```

/prisma/schema.prisma

```prisma
model User {
  id Int @id @default(autoincrement())
  username String
  email String
  password String
  isActive Boolean
  roles String[]
  profile Json
  age Int
  createdAt DateTime
  metadata Json
}
```


