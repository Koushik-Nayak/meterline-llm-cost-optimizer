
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


## Day 2 — 2026-12-16

**Hours worked:** Approximately 6

**Shipped today:**
- Added public report pages with anonymized workload details.
- Implemented dynamic Open Graph and Twitter preview images.
- Added lead capture and report delivery through email.
- Implemented database-backed API rate limiting and a $5 daily AI spending cap.
- Added protection against duplicate lead submissions.
- Deployed the application to Vercel and tested the main user flows.
- Set up GitHub Actions for linting, type checking and automated tests.
- Improved page performance using server components and lazy loading.
- Achieved a Lighthouse mobile score of 100 in all four categories during testing.
- Added consultation requests and price-drop signup.
- Updated application branding and favicon.
- Added architecture, testing and business documentation.
- Expanded the model catalogue to 19 models.
- Increased automated test coverage to 124 passing tests.
- Verified that the production build completes successfully.

**Learned:**
- How to protect public APIs using atomic database operations.
- Why spending limits should be enforced before calling an external AI service.
- How server components and lazy loading reduce initial page loading costs.
- Why caching and batch savings must be calculated on separate traffic.
- How to test concurrent requests and prevent duplicate database records.

**Stuck on:**
- Initially faced API configuration issues after deployment and resolved them.
- The first report email landed in spam. Subsequent delivery was tested successfully.
- Fixed an issue where unavailable models caused saved workloads to be discarded.
- Some provider pricing and task-specific quality classifications still need stronger evidence.
- Used Gmail SMTP for email delivery instead of the providers listed in the assignment.

**Tomorrow:**
- Continue verifying provider pricing and model quality evidence.
- Review remaining cost optimization limitations.
- Prepare the project README.
- Continue customer conversations and collect genuine feedback.
- Test additional edge cases and improve the application where needed.
