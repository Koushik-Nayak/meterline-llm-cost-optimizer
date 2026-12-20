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
- Corrected Mistral batch pricing and regression test expectations.
- Added Gemini implicit caching and additional boundary tests.
- Corrected committed-capacity discount calculations.
- Verified OpenAI long-context pricing against official documentation.
- Improved model context limits and quality evidence.
- Added Mistral prompt caching support.
- Increased automated test coverage to 165 passing tests.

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

## Day 3 — 2026-12-17

**Hours worked:** Approximately 5

**Shipped today:**
- Verified DeepSeek model pricing, context limits and optimization eligibility.
- Updated Together AI model coverage and verified pricing references.
- Improved model quality documentation.
- Increased automated test coverage to 189 passing tests.
- Fixed automatic scrolling to optimization results after analysis.
- Improved responsive dashboard, recommendation cards and report layouts.
- Verified manual workload persistence and AI extraction in production.
- Tested consultation requests, price-drop signup and email delivery.
- Verified public report access and social preview endpoints.
- Achieved mobile Lighthouse scores of 99 for performance and 100 for accessibility, best practices and SEO.
- Created the project README with installation instructions, engineering trade-offs and known limitations.
- Added and verified 10 application screenshots.

**Learned:**
- Why model availability must be verified separately from published pricing.
- How provider-specific caching rules affect realistic savings estimates.
- How React effects and element references improve scrolling behavior after rendering.
- Why responsive layouts need testing with real results and different screen sizes.
- How to organize project documentation for quick technical review.

**Stuck on:**
- Some provider caching requirements were not sufficiently documented, so uncertain savings were excluded.
- DeepSeek has only two verified distinct model entries in the current catalogue.
- AI extraction and public reports occasionally took longer to load.
- The initial results layout was difficult to navigate after analysis.
- Three screenshot filenames had WebP extensions despite containing PNG data. Corrected the extensions after verification.
- Identified outdated production security information in PROMPTS.md that needs updating.

**Tomorrow:**
- Complete the development retrospective.
- Update outdated prompt and security documentation.
- Continue genuine customer conversations.
- Prepare the demo video.
- Review remaining assignment requirements.


## Day 4 — 2026-12-18

**Hours worked:** Approximately 5–6

**Shipped today:**
- Completed the development retrospective in RETRO.md.
- Updated PROMPTS.md with AI intake security and validation details.
- Reviewed project documentation and recorded technical decisions and limitations.
- Continued preparing the project for final assignment review.

**Learned:**
- Why documenting actual debugging decisions matters.
- How to explain AI intake validation and security clearly.
- The importance of recording limitations rather than overstating project capabilities.

**Stuck on:**
- Needed to correct outdated security and validation information in the prompt documentation.
- Reviewed remaining assignment requirements to identify documentation gaps.

**Tomorrow:**
- Add the final project demo video link to README.md.
- Complete customer research documentation.
- Review the remaining submission requirements.

## Day 5 — 2026-12-19

**Hours worked:** Approximately 5–6

**Shipped today:**
- Added the Loom project demonstration link to README.md.
- Rewrote CUSTOMER_CONVERSATIONS.md from three conversations with people who pay for LLM APIs: two phone calls and one WhatsApp chat. Each entry has initials, role, company stage, approximate monthly spend, three direct quotes, the most surprising comment and the product takeaway.
- Corrected the test file count in TESTS.md to 13.
- Added the assignment-format price list with source URLs and check dates to PRICING_SOURCES.md.
- Reviewed the assignment's required files against the repository and fixed documentation gaps.
- Checked the commit history against the five-distinct-days rule and confirmed that the latest GitHub Actions run passes.

**Learned:**
- Customers cared more about seeing where their API spend goes and about keeping output quality than about the cheapest price.
- Git records commit times in UTC, so a late-night commit in India can fall on the previous calendar date.
- How to review project deliverables against an assignment checklist.

**Stuck on:**
- One of the three conversations (S.E.) was a WhatsApp chat rather than a call, so the answers were shorter than in the two phone calls.
- Git records commit times.


**Tomorrow:**
- Open the live site, a report link and the Loom link in an incognito window.
- Submit the Google Form.



## Day 6 — 2026-12-20

**Hours worked:** Approximately 3

**Shipped today:**
- Updated the RETRO.md self-assessment so it reflects the completed customer conversations.
- Updated the Day 5 build log entry to match the final repository state.
- Ran a final check of the required files, word counts and commit history against the assignment brief.
- Confirmed that the latest GitHub Actions run passes.
- Checked the live deployment, a public report link and the demo video in a private browser window.
- Submitted the assignment through the Google Form.

**Learned:**
- A final pass against the written requirements caught wording that no longer matched the work, such as notes that still described the customer research as pending.
- Documentation should be updated whenever the work changes, so the files never contradict each other.

**Stuck on:**
- Nothing blocking.

**Tomorrow:**
- Nothing planned. The assignment is submitted.