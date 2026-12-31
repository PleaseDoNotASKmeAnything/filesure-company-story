# Chat 03

Act as a principal software architect.

Based on the assignment and the completed dataset investigation, design a maintainable but lightweight application.

Preferred technology stack:

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts
- Zod
- date-fns
- Vercel

The application does not need a backend or database because the provided dataset is static.

Design the following processing pipeline:

Raw JSON\
→ Schema validation\
→ Date normalisation\
→ Financial unit normalisation\
→ Duplicate detection\
→ Revised filing selection\
→ Financial analysis\
→ Timeline generation\
→ Anomaly detection\
→ Business insight generation\
→ UI rendering

Define:

1. Folder structure.
2. TypeScript interfaces.
3. Data flow between modules.
4. Responsibilities of each module.
5. Error-handling strategy.
6. Testing strategy.
7. Component architecture.
8. Responsive design strategy.

Important architectural requirements:

- Never mutate the original source data.
- Preserve filing IDs and source values.
- Keep calculations deterministic.
- Separate data processing from UI components.
- Keep anomaly rules independent from financial calculations.
- Every generated insight should reference its supporting filing IDs.
- Never use an LLM to calculate financial metrics.
- Never invent missing financial information.

Create `docs/architecture.md`.

Do not start implementation until you have presented the architecture and explained the important trade-offs.
