
# TokenPilot Build Log

## Day 1 — 2026-12-15

**Hours worked:** 8

**Shipped today:**
- Set up the project using Next.js, TypeScript and Tailwind CSS.
- Added 18 models across six provider categories.
- Implemented the cost calculation and optimization engine.
- Built the landing page, workload form and results dashboard.
- Added local storage to retain workload inputs after refresh.
- Integrated Gemini for workload extraction with Zod validation.
- Set up Supabase and created the required database tables.
- Added an API to calculate and save reports.
- Tested report creation with valid and invalid inputs.
- Added initial pricing, model tier and prompt documentation.
- All 48 unit tests are passing.

**Learned:**
- How different providers handle token pricing, caching and batch requests.
- How to validate structured responses from an LLM.
- Why cost calculations should be handled separately from AI extraction.
- How to restrict database access to the backend.

**Stuck on:**
- Gemini rejected the initial JSON schema. Simplified it and kept strict Zod validation on the server.
- Faced a few API timeouts and dependency compatibility issues.
- Fixed a TypeScript error in the report creation API.
- Some pricing and model quality assumptions still need verification.

**Tomorrow:**
- Build shareable report pages.
- Add dynamic OG images.
- Implement lead capture and email delivery.
- Add API rate limiting and daily AI spending limits.
- Continue testing and pricing verification.
